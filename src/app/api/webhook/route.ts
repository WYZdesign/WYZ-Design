import { NextRequest, NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { getServiceClient } from "@/lib/supabase";
import { addLoyaltyPoints } from "@/lib/wyzmind";
import { earnZeal } from "@/lib/zeal";
import { sendDiscordAlert } from "@/lib/discord";
import { recordReferralConversion } from "@/lib/referral";
import { giftCardExpiry, generateGiftCardCode, hashGiftCardCode, last4 } from "@/lib/gift-cards";
import { sendGiftCardEmail, sendEmail } from "@/lib/email";
import { createPrintfulOrder } from "@/lib/printful";
import { sendBookingConfirmation } from "@/lib/email";
import Stripe from "stripe";
import { logger } from "@/lib/logger";

// webhook secret rotation 2026-12-26
export async function POST(req: NextRequest) {
  // Accept comma-separated signing secrets so events from multiple Stripe accounts
  // (WYZ Design + Muse) delivered to this project all verify.
  const endpointSecrets = (process.env.STRIPE_WEBHOOK_SECRET || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (endpointSecrets.length === 0) {
    logger.error("webhook", "STRIPE_WEBHOOK_SECRET not set - refusing unverified request");
    return NextResponse.json({ error: "Webhook not configured" }, { status: 500 });
  }
  if (!process.env.STRIPE_SECRET_KEY) {
    return NextResponse.json({ error: "Stripe not configured" }, { status: 503 });
  }

  const stripe = getStripe();
  const body = await req.text();
  const sig = req.headers.get("stripe-signature");
  if (!sig) {
    logger.warn("webhook", "Missing stripe-signature header");
    return NextResponse.json({ error: "No signature" }, { status: 400 });
  }

  let event: Stripe.Event | null = null;
  for (const sec of endpointSecrets) {
    try {
      event = stripe.webhooks.constructEvent(body, sig, sec, 300);
      break;
    } catch {
      // try the next configured signing secret
    }
  }
  if (!event) {
    logger.error("webhook", "Invalid signature");
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const sb = getServiceClient();

  // IDEMPOTENCY: skip events we've already processed successfully
  try {
    const { data: existing } = await sb.from("stripe_events")
      .select("id")
      .eq("stripe_event_id", event.id)
      .maybeSingle();
    if (existing) {
      return NextResponse.json({ received: true });
    }
  } catch { /* table may not exist yet - continue */ }

  // Process first, record after. Recording before processing made Stripe
  // retries see a recorded ID and skip, permanently dropping failed events.
  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded": {
        const session = event.data.object as Stripe.Checkout.Session;
        const md = session.metadata || {};
        const plan = md.plan;
        const userId = md.userId || session.client_reference_id;
        const email = session.customer_details?.email?.toLowerCase() || md.email?.toLowerCase();
        const customerName = md.customerName || session.customer_details?.name || undefined;
        const amountTotal = session.amount_total || 0;

        if (plan) {
          try {
            if (userId) {
              const { error } = await sb.from("muse_profiles").update({ tier: plan }).eq("auth_id", userId);
              if (error) logger.error("webhook:museTier", error.message);
            }
            if (email) {
              await sb.from("muse_profiles").update({ tier: plan }).eq("email", email);
            }
          } catch (e) {
            logger.error("webhook:museTier", (e as Error).message);
          }
        }

        // Auto-earn loyalty points on purchase (1 point per dollar spent)
        try {
          const pointsEarned = Math.floor(amountTotal / 100); // 1 point per dollar
          if (email && pointsEarned > 0) {
            await addLoyaltyPoints(email, pointsEarned, `Purchase: ${plan || "subscription"}`);
          }
        } catch (e) { logger.error("webhook:loyalty-earn", (e as Error).message); }

        // Gift cards: insert DB record + alert staff + award post-payment Zeal milestone
        if (session.metadata?.type === "giftcard") {
          try {
            const gcAmount = Number(session.metadata.amount) || Math.round(amountTotal / 100);
            const gcCode = generateGiftCardCode();
            const gcExpiry = giftCardExpiry();
            const { error: gcErr } = await sb.from("gift_cards").insert({
              stripe_session_id: session.id,
              buyer_email: email || "unknown",
              recipient_email: session.metadata.recipientEmail || null,
              amount: gcAmount,
              balance_cents: Math.round(gcAmount * 100),
              currency: "usd",
              code_last4: last4(gcCode),
              code_hash: hashGiftCardCode(gcCode),
              status: "active",
              // 24-month policy (Torré 2026-10-06) - single source: lib/gift-cards.ts
              expires_at: gcExpiry.toISOString(),
            });
            if (gcErr) {
              // Never email a code that failed to persist to the database.
              logger.error("webhook:giftcard-insert", gcErr.message);
              throw new Error(`gift card insert failed: ${gcErr.message}`);
            }

            if (email) {
              try {
                await sendGiftCardEmail({ email, code: gcCode, amount: gcAmount, expiresAt: gcExpiry.toISOString() });
              } catch (e) { logger.error("webhook:giftcard-email", (e as Error).message); }
            }
            const recipientEmail = (session.metadata.recipientEmail || "").trim().toLowerCase();
            if (recipientEmail && recipientEmail !== (email || "")) {
              try {
                await sendGiftCardEmail({ email: recipientEmail, code: gcCode, amount: gcAmount, expiresAt: gcExpiry.toISOString() });
              } catch (e) { logger.error("webhook:giftcard-recipient-email", (e as Error).message); }
            }

            // Only the last 4 digits go to staff alerts; the full code is
            // delivered to the buyer by email and never stored in plaintext.
            await sendDiscordAlert("Gift Card Purchase", {
              "Buyer Email": email || "Unknown",
              Amount: `$${gcAmount}`,
              Code: `••••${last4(gcCode)}`,
              "Session ID": session.id,
            });
          } catch (e) { logger.error("webhook:giftcard", (e as Error).message); }

          // One-time 75-Zeal "Purchased a gift card" milestone - only now that
          // Stripe has confirmed payment. earnZeal enforces the once-per-user
          // claim itself and is rate-limited + locked, so Stripe redeliveries
          // cannot double-award.
          if (email && session.customer_details?.email?.toLowerCase() === email) {
            try {
              const result = await earnZeal(email, "buy-gift-card");
              if (result.success && (result.zeal ?? 0) > 0) {
                logger.info("webhook:giftcard-zeal", `Awarded ${result.zeal} Zeal to ${email} (buy-gift-card)`);
              }
            } catch (e) { logger.error("webhook:giftcard-zeal", (e as Error).message); }
          }
        }

        // Merch: finalize the pending order and place the Printful fulfillment order
        if (session.metadata?.type === "merch") {
          try {
            const orderId = session.metadata.orderId;
            if (orderId) {
              const ci = (session as unknown as { collected_information?: { shipping_details?: { name?: string | null; address?: Stripe.Address | null } } }).collected_information;
              const legacy = (session as unknown as { shipping_details?: { name?: string | null; address?: Stripe.Address | null } }).shipping_details;
              const ship = ci?.shipping_details || legacy;
              const addr = ship?.address;
              await sb.from("orders").update({
                status: "paid",
                email: email || null,
                stripe_payment_intent: typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id || null,
                total_cents: amountTotal,
                shipping_name: ship?.name || null,
                shipping_address: addr ? { line1: addr.line1, line2: addr.line2, city: addr.city, state: addr.state, postal_code: addr.postal_code, country: addr.country } : null,
                updated_at: new Date().toISOString(),
              }).eq("id", orderId);

              const { data: items } = await sb
                .from("order_items")
                .select("printful_variant_id, name, quantity, unit_price_cents")
                .eq("order_id", orderId);

              if (items?.length && ship && addr?.line1 && addr.city) {
                try {
                  const po = await createPrintfulOrder({
                    recipient: {
                      name: ship.name || email || "WYZ Customer",
                      address1: addr.line1 || "",
                      address2: addr.line2 || null,
                      city: addr.city || "",
                      state_code: addr.state || null,
                      country_code: addr.country || "US",
                      zip: addr.postal_code || "",
                      email: email || null,
                    },
                    items: items.map((it) => ({
                      syncVariantId: it.printful_variant_id,
                      quantity: it.quantity,
                      name: it.name || undefined,
                      retailPrice: it.unit_price_cents / 100,
                    })),
                    externalId: orderId,
                    shipping: session.metadata?.shipping === "express" ? "EXPRESS" : "STANDARD",
                  });
                  await sb.from("orders").update({ printful_order_id: String(po.id), printful_status: po.status }).eq("id", orderId);
                  logger.info("webhook:merch-printful", `Printful order ${po.id} created for ${orderId}`);
                } catch (e) {
                  await sb.from("orders").update({ printful_status: `error: ${(e as Error).message}`.slice(0, 200) }).eq("id", orderId);
                  logger.error("webhook:merch-printful", (e as Error).message);
                }
              } else {
                logger.error("webhook:merch", `Order ${orderId} paid but shipping details incomplete; needs manual fulfillment`);
              }

              await sendDiscordAlert("Merch Order Paid", {
                Email: email || "Unknown",
                Total: `$${(amountTotal / 100).toFixed(2)}`,
                Order: orderId,
                Session: session.id,
              });
            }
          } catch (e) { logger.error("webhook:merch", (e as Error).message); }
        }

        // Gift-card redemption: the balance was reserved atomically at checkout
        // (reserve_gift_card), so payment only marks that reservation committed.
        const gcId = session.metadata?.giftCardId;
        const gcRef = session.metadata?.giftCardRef;
        if (gcId && gcRef) {
          try {
            await sb.rpc("commit_gift_card", { p_id: Number(gcId), p_ref: gcRef });
            logger.info("webhook:giftcard-commit", `Committed reservation ${gcRef}`);
          } catch (e) { logger.error("webhook:giftcard-commit", (e as Error).message); }
        }

        // Record referral conversion server-to-server (no client round trip)
        const referralCode = session.metadata?.referralCode;
        if (referralCode && email) {
          try {
            const result = await recordReferralConversion({
              code: referralCode,
              email,
              eventType: "purchase",
              amount: Math.floor(amountTotal / 100),
              stripeEventId: event.id,
            });
            if (!result.ok) {
              logger.warn("webhook:referral", `${result.error} (code: ${referralCode}, session: ${session.id})`);
            }
          } catch (e) { logger.error("webhook:referral", (e as Error).message); }
        }

        const isServicePayment = md.type === "service" || Boolean(plan);
        const baseServiceName = md.serviceName || md.name || (plan ? `Monthly Plan: ${plan}` : md.type === "giftcard" ? "Gift Card" : "Your Order");
        const detailBits: string[] = [];
        if (md.optionName) detailBits.push(md.optionName);
        if (md.addons) detailBits.push(`Add-ons: ${md.addons}`);
        if (md.booking_date) detailBits.push(`Date: ${md.booking_date}${md.booking_time ? ` ${md.booking_time}` : ""}`);
        if (md.booking_location) detailBits.push(`Location: ${md.booking_location}`);
        const serviceDisplayName = detailBits.length ? `${baseServiceName} (${detailBits.join(" · ")})` : baseServiceName;

        if (email) {
          try {
            await sendBookingConfirmation({
              email,
              customerName,
              serviceType: plan || md.type || "service",
              serviceName: serviceDisplayName,
              amount: amountTotal / 100,
              orderId: session.id.slice(-8).toUpperCase(),
            });
          } catch (e) {
            logger.error("webhook:booking-email", (e as Error).message);
          }
        }

        if (isServicePayment) {
          try {
            await sendDiscordAlert("Payment Received", {
              Customer: customerName || "Unknown",
              Email: email || "Unknown",
              Service: serviceDisplayName,
              Total: `$${(amountTotal / 100).toFixed(2)}`,
              Session: session.id,
              ...(md.booking_notes ? { Notes: String(md.booking_notes).slice(0, 300) } : {}),
            });
          } catch (e) { logger.error("webhook:discord-service", (e as Error).message); }
          try {
            const admin = process.env.ADMIN_EMAIL || "info@wyzdesign.com";
            const rows = [
              ["Customer", customerName || "—"],
              ["Email", email || "—"],
              ["Service", serviceDisplayName],
              ["Total", `$${(amountTotal / 100).toFixed(2)}`],
              ["Phone", md.booking_phone || "—"],
              ["Date", md.booking_date || "—"],
              ["Time", md.booking_time || "—"],
              ["Location", md.booking_location || "—"],
              ["Notes", md.booking_notes || "—"],
              ["Stripe session", session.id],
            ];
            const body = rows.map(([k, v]) => `<tr><td style="padding:6px 12px;color:#666;vertical-align:top">${k}</td><td style="padding:6px 12px;color:#111"><strong>${String(v).replace(/[<>&]/g, "")}</strong></td></tr>`).join("");
            await sendEmail(admin, `New paid booking: ${baseServiceName} — $${(amountTotal / 100).toFixed(2)}`, `<table style="font-family:Arial,sans-serif;font-size:14px">${body}</table>`);
          } catch (e) { logger.error("webhook:admin-notify", (e as Error).message); }
        }

        const n8nUrl = process.env.N8N_WEBHOOK_URL;
        if (n8nUrl) {
          await fetch(n8nUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ event: "checkout.session.completed", customer: session.customer, email: session.customer_details?.email, plan }),
          }).catch((e) => logger.error("webhook:n8n-notify", (e as Error).message));
        }
        break;
      }
      case "checkout.session.expired":
      case "checkout.session.async_payment_failed": {
        // Release any gift-card reservation held by a session that never paid.
        const session = event.data.object as Stripe.Checkout.Session;
        const gcId = session.metadata?.giftCardId;
        const gcRef = session.metadata?.giftCardRef;
        if (gcId && gcRef) {
          try {
            await sb.rpc("release_gift_card", { p_id: Number(gcId), p_ref: gcRef });
            logger.info("webhook:giftcard-release", `Released reservation ${gcRef}`);
          } catch (e) { logger.error("webhook:giftcard-release", (e as Error).message); }
        }
        break;
      }
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        try {
          const customerId = sub.customer as string;
          const customer = await stripe.customers.retrieve(customerId);
          const email = "email" in customer ? customer.email : null;
          const tier = event.type === "customer.subscription.deleted" ? "free" : (sub.metadata?.plan || "free");
          if (email) {
            await sb.from("muse_profiles").update({ tier }).eq("email", email.toLowerCase());
          }
        } catch (e) { logger.error("webhook:subscriptionUpdate", (e as Error).message); }

        const n8nUrl = process.env.N8N_WEBHOOK_URL;
        if (n8nUrl) {
          await fetch(n8nUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ event: event.type, customer: sub.customer, subscription_id: sub.id }),
          }).catch((e) => logger.error("webhook:n8n-notify", (e as Error).message));
        }
        break;
      }
      case "invoice.payment_failed": {
        const inv = event.data.object as Stripe.Invoice;
        logger.warn("webhook:invoice-payment-failed", `invoice ${inv.id} customer ${String(inv.customer || "")}`);
        await sendDiscordAlert("Subscription Payment Failed", {
          Invoice: inv.id,
          Customer: String(inv.customer || ""),
          Amount: inv.amount_due ? `$${(inv.amount_due / 100).toFixed(2)}` : "—",
        }).catch(() => {});
        break;
      }
    }

    // Record the event only after successful processing so failures retry
    try {
      await sb.from("stripe_events").insert({
        stripe_event_id: event.id,
        type: event.type,
        processed_at: new Date().toISOString(),
      });
    } catch { /* best-effort */ }

    return NextResponse.json({ received: true });
  } catch (e) {
    logger.error("webhook:handler", (e as Error).message);
    // No idempotency row was written, so the next Stripe delivery retries cleanly
    return NextResponse.json({ error: "Processing failed" }, { status: 500 });
  }
}
