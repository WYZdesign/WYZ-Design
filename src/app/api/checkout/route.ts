import { NextRequest, NextResponse } from "next/server";
import { createCheckoutSession, createGiftCardCheckout, createServiceCheckout, createMerchCheckout, isValidPlan, getMissingPriceIds, CREDIT_PACKS } from "@/lib/stripe";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import { validateCsrf } from "@/lib/csrf";
import { rateLimit } from "@/lib/rate-limit";
import { errorResponse } from "@/lib/http";
import { logger } from "@/lib/logger";
import { getServiceClient } from "@/lib/supabase";
import { getVariantInfo } from "@/lib/printful";
import { bundleDiscountCents } from "@/lib/bundles";
import { sanitizeCartLine, cartSubtotalCents, shippingCentsFor, SHIPPING_OPTIONS, MAX_CART_LINES, MAX_LINE_QUANTITY, type CartLine } from "@/lib/merch";
import { hashGiftCardCode } from "@/lib/gift-cards";
import { getActivePromo } from "@/lib/promo-codes";
import { randomUUID } from "crypto";
import {
  getService,
  getServiceOption,
  getServiceAddons,
  formatPriceCents,
} from "@/lib/service-catalog";

// Legacy fixed-price package services that are not in the public service
// catalog (packages page "Private Second Brain" buttons).
const LEGACY_SERVICE_PRICES: Record<string, number> = {
  ai_brain_starter: 1200,
  ai_brain_full: 7500,
};
const LEGACY_SERVICE_NAMES: Record<string, string> = {
  ai_brain_starter: "Private Second Brain — Starter",
  ai_brain_full: "Private Second Brain — Full",
};

function getIp(req: NextRequest): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
}

/**
 * Atomically reserves up to `totalCents` from a gift card for this checkout.
 * The reservation (a single conditional UPDATE inside reserve_gift_card) is what
 * prevents two concurrent checkouts from spending the same balance; an abandoned
 * or expired session is released by the webhook. Returns null when the code is
 * missing, unknown, expired, inactive, or has no usable balance.
 */
async function reserveGiftCard(code: unknown, totalCents: number, ref: string): Promise<{ id: number; appliedCents: number; ref: string } | null> {
  if (!code || typeof code !== "string" || !code.trim()) return null;
  const sb = getServiceClient();
  const { data: card } = await sb
    .from("gift_cards")
    .select("id")
    .eq("code_hash", hashGiftCardCode(code))
    .maybeSingle();
  if (!card) return null;
  const { data: applied, error } = await sb.rpc("reserve_gift_card", {
    p_id: card.id,
    p_max: Math.max(0, totalCents),
    p_ref: ref,
  });
  if (error) {
    logger.error("checkout:gift-card-reserve", error.message);
    return null;
  }
  const cents = typeof applied === "number" ? applied : Number(applied);
  if (!Number.isFinite(cents) || cents <= 0) return null;
  return { id: card.id, appliedCents: cents, ref };
}

/**
 * Creates a Stripe checkout session for subscriptions, gift cards, or services.
 * @method POST
 * @request Body `{ type: "subscription"|"giftcard"|"service", plan?: string, amount?: number, email?: string, serviceName?: string, servicePrice?: number, ref?: string }`
 * @response JSON with Stripe checkout session URL
 * @auth Optional - NextAuth session supplies the userId; client-sent values ignored
 */
export async function POST(req: NextRequest) {
  if (!validateCsrf(req)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  if (!process.env.STRIPE_SECRET_KEY) {
    return NextResponse.json({ error: "Stripe not configured" }, { status: 503 });
  }

  try {
    const { ok } = await rateLimit(`checkout:${getIp(req)}`, 240, 60_000);
    if (!ok) {
      return errorResponse("Too many requests. Please try again shortly.", 429, { code: "RATE_LIMITED" });
    }
    const { type, plan, amount, email, serviceName, servicePrice, serviceId, optionId, addonIds, quantity, booking, ref, items, shipping, giftCardCode, recipientEmail, promoCode } = await req.json();

    // Server-derived identity only. Client-sent userId is ignored so a
    // forged body cannot write a muse tier to someone else's account.
    // Email is the app-wide identity key (loyalty, zeal, profiles).
    let serverUserId: string | undefined;
    try {
      const authSession = await auth();
      serverUserId = authSession?.user?.email?.toLowerCase() || undefined;
    } catch {
      serverUserId = undefined;
    }

    // Referral attribution: optional code captured from ?ref= share links
    let referralCode: string | undefined;
    if (typeof ref === "string" && ref.trim()) {
      referralCode = ref.trim().toUpperCase().slice(0, 40);
    }

    if (type === "subscription") {
      if (!plan) return NextResponse.json({ error: "Plan required" }, { status: 400 });
      if (!isValidPlan(plan)) {
        const missing = getMissingPriceIds();
        logger.warn("Checkout: invalid or unconfigured plan", { plan, missingPriceIds: missing });
        return NextResponse.json({
          error: missing.length > 0
            ? `Payment processing is not configured yet. Missing Price IDs for: ${missing.join(", ")}. Please contact support.`
            : `Unknown plan: "${plan}".`,
        }, { status: 400 });
      }
      const checkoutSession = await createCheckoutSession(plan, email, serverUserId, referralCode);
      return NextResponse.json({ url: checkoutSession.url });
    }

    if (type === "giftcard") {
      if (typeof amount !== "number" || !Number.isInteger(amount)) {
        return NextResponse.json({ error: "Gift card amount must be $5-$500" }, { status: 400 });
      }
      if (amount < 5 || amount > 500) {
        return NextResponse.json({ error: "Gift card amount must be $5-$500" }, { status: 400 });
      }
      const session = await createGiftCardCheckout(amount, email, referralCode, typeof recipientEmail === "string" ? recipientEmail.slice(0, 160) : undefined);
      return NextResponse.json({ url: session.url });
    }

    if (type === "credits") {
      const pack = typeof amount === "number" ? CREDIT_PACKS[amount] : undefined;
      if (!pack) {
        return NextResponse.json({ error: `Invalid credit pack. Choose one of: $${Object.keys(CREDIT_PACKS).join(", $")}` }, { status: 400 });
      }
      const session = await createGiftCardCheckout(amount, email, referralCode, undefined, pack.credited, `WYZ Design ${pack.label}`);
      return NextResponse.json({ url: session.url });
    }

    if (type === "service") {
      const catalogService = getService(serviceId) || getService(serviceName);
      const bk = booking && typeof booking === "object" && !Array.isArray(booking) ? (booking as Record<string, unknown>) : {};
      const bookingMeta: Record<string, string> = {};
      for (const k of ["name", "phone", "date", "time", "location", "notes"]) {
        const v = bk[k];
        if (typeof v === "string" && v.trim()) bookingMeta[k === "name" ? "customerName" : `booking_${k}`] = v.trim().slice(0, 400);
      }

      if (catalogService) {
        const opt = getServiceOption(catalogService, typeof optionId === "string" ? optionId : undefined);
        const addons = getServiceAddons(catalogService, Array.isArray(addonIds) ? addonIds.filter((x): x is string => typeof x === "string") : []);
        const qty = catalogService.allowQuantity ? Math.max(1, Math.min(100, Math.floor(Number(quantity) || 1))) : 1;
        const promo = getActivePromo(typeof promoCode === "string" ? promoCode : null);
        const promoApplies = !!promo && promo.service === catalogService.name && opt.id === "1hr";
        const baseCents = promoApplies ? promo.price * 100 : opt.priceCents;
        const addonCents = addons.reduce((n, a) => n + a.priceCents, 0);
        const expectedCents = (baseCents + addonCents) * qty;
        if (expectedCents <= 0) {
          return NextResponse.json({ error: "No payment is required for this service. Please submit the booking request instead." }, { status: 400 });
        }
        const sentCents = typeof servicePrice === "number" ? Math.round(servicePrice * 100) : expectedCents;
        if (sentCents !== expectedCents) {
          return NextResponse.json({ error: "Invalid service price" }, { status: 400 });
        }
        let giftCard: { id: number; appliedCents: number; ref: string } | null = null;
        if (giftCardCode) {
          giftCard = await reserveGiftCard(giftCardCode, expectedCents, `service:${randomUUID()}`);
          if (!giftCard) return NextResponse.json({ error: "That gift card could not be applied. Check the code or its balance." }, { status: 409 });
        }
        const productName = `${catalogService.name}: ${opt.name}${addons.length ? ` + ${addons.map((a) => a.name).join(", ")}` : ""}${qty > 1 ? ` × ${qty}` : ""}`;
        const session = await createServiceCheckout(
          catalogService.name,
          expectedCents / 100,
          typeof email === "string" ? email : undefined,
          referralCode,
          giftCard || undefined,
          {
            productName: productName.slice(0, 120),
            description: `${catalogService.name} - ${opt.name}${addons.length ? ` (+ ${addons.map((a) => a.name).join(", ")})` : ""}${promoApplies ? ` [${promo!.label}]` : ""}`,
            metadata: {
              serviceId: catalogService.slug,
              optionId: opt.id,
              optionName: opt.name,
              addons: addons.map((a) => a.name).join(", "),
              quantity: String(qty),
              promoCode: promoApplies ? String(promoCode || "").trim().toUpperCase() : "",
              ...bookingMeta,
            },
          }
        );
        return NextResponse.json({ url: session.url });
      }

      // Legacy packages (AI brain starter/full) keep their exact fixed prices.
      if (!serviceName || typeof servicePrice !== "number") {
        return NextResponse.json({ error: "Unknown service" }, { status: 400 });
      }
      const standingPrice = LEGACY_SERVICE_PRICES[serviceName];
      if (standingPrice === undefined) {
        return NextResponse.json({ error: "Unknown service" }, { status: 400 });
      }
      if (servicePrice !== standingPrice) {
        return NextResponse.json({ error: "Invalid service price" }, { status: 400 });
      }
      const expectedCents = standingPrice * 100;
      let giftCard: { id: number; appliedCents: number; ref: string } | null = null;
      if (giftCardCode) {
        giftCard = await reserveGiftCard(giftCardCode, expectedCents, `service:${randomUUID()}`);
        if (!giftCard) return NextResponse.json({ error: "That gift card could not be applied. Check the code or its balance." }, { status: 409 });
      }
      const session = await createServiceCheckout(
        serviceName,
        standingPrice,
        email,
        referralCode,
        giftCard || undefined,
        {
          productName: LEGACY_SERVICE_NAMES[serviceName] || serviceName,
          description: `WYZ Design - ${LEGACY_SERVICE_NAMES[serviceName] || serviceName} (${formatPriceCents(expectedCents)})`,
          metadata: { serviceId: serviceName, ...bookingMeta },
        }
      );
      return NextResponse.json({ url: session.url });
    }

    if (type === "merch") {
      if (!Array.isArray(items) || items.length === 0) {
        return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
      }
      if (items.length > MAX_CART_LINES) {
        return NextResponse.json({ error: "Too many items in cart." }, { status: 400 });
      }
      const shippingId = SHIPPING_OPTIONS.some((o) => o.id === shipping) ? shipping : "standard";

      // Resolve every line against Printful: the variant must exist, belong to
      // the claimed product, and have a real price. Client prices are ignored.
      const resolved: CartLine[] = [];
      for (const raw of items) {
        const candidate = sanitizeCartLine({ ...(raw as object), unitPriceCents: 0 });
        if (!candidate) return NextResponse.json({ error: "Invalid cart item." }, { status: 400 });
        const info = await getVariantInfo(candidate.variantId);
        if (!info || info.productId !== candidate.productId || info.price <= 0) {
          return NextResponse.json({ error: `One item is no longer available in that option. Please refresh your cart.` }, { status: 409 });
        }
        resolved.push({
          variantId: info.id,
          productId: info.productId,
          title: candidate.title,
          variantName: info.name,
          size: info.size,
          color: info.color,
          image: info.image || candidate.image,
          unitPriceCents: Math.round(info.price * 100),
          quantity: candidate.quantity,
        });
      }

      // Merge duplicate variants (same variant picked twice).
      const merged = new Map<number, CartLine>();
      for (const l of resolved) {
        const existing = merged.get(l.variantId);
        if (existing) existing.quantity = Math.min(existing.quantity + l.quantity, MAX_LINE_QUANTITY);
        else merged.set(l.variantId, l);
      }
      const lines = [...merged.values()];
      const subtotal = cartSubtotalCents(lines);
      const bundleDiscount = bundleDiscountCents(lines);
      const shipCents = shippingCentsFor(subtotal, shippingId);

      // Reserve only the amount the gift card can actually reduce (merch
      // subtotal after any bundle discount; shipping is never gift-card
      // eligible). This prevents over-reserving shipping/discount dollars.
      let giftCard: { id: number; appliedCents: number; ref: string } | null = null;
      if (giftCardCode) {
        const maxGiftCents = Math.max(0, subtotal - bundleDiscount);
        giftCard = await reserveGiftCard(giftCardCode, maxGiftCents, `merch:${randomUUID()}`);
        if (!giftCard) return NextResponse.json({ error: "That gift card could not be applied. Check the code or its balance." }, { status: 409 });
      }

      const sb = getServiceClient();
      const { data: order, error: orderErr } = await sb
        .from("orders")
        .insert({
          email: email || serverUserId || null,
          status: "pending",
          subtotal_cents: subtotal,
          shipping_cents: shipCents,
          total_cents: subtotal + shipCents,
          currency: "usd",
        })
        .select("id")
        .single();
      if (orderErr || !order) {
        logger.error("Checkout: merch order insert failed", orderErr?.message);
        return NextResponse.json({ error: "Unable to start checkout. Please try again." }, { status: 500 });
      }

      const { error: itemsErr } = await sb.from("order_items").insert(
        lines.map((l) => ({
          order_id: order.id,
          printful_product_id: l.productId,
          printful_variant_id: l.variantId,
          name: l.title,
          variant_name: l.variantName,
          quantity: l.quantity,
          unit_price_cents: l.unitPriceCents,
          image: l.image,
        }))
      );
      if (itemsErr) {
        logger.error("Checkout: merch order items insert failed", itemsErr.message);
        return NextResponse.json({ error: "Unable to start checkout. Please try again." }, { status: 500 });
      }

      const session = await createMerchCheckout(lines, shippingId, order.id, email, referralCode, giftCard || undefined, bundleDiscount);
      await sb.from("orders").update({ stripe_session_id: session.id }).eq("id", order.id);
      return NextResponse.json({ url: session.url });
    }

    return NextResponse.json({ error: "Invalid checkout type" }, { status: 400 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown checkout error";
    const stack = error instanceof Error ? error.stack : undefined;
    logger.error("Checkout session creation failed", { error: message, stack });
    if (message.includes("Price ID not configured")) {
      return NextResponse.json({ error: "Payment processing is not configured yet. Please contact support." }, { status: 503 });
    }
    return NextResponse.json({ error: "Unable to create checkout session. Please try again." }, { status: 500 });
  }
}
