import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { sendEmail } from "@/lib/email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const OFFER_BY_AMOUNT: Record<number, { name: string; subject: string; body: string }> = {
  5000: {
    name: "Paid Diagnostic",
    subject: "Diagnostic booked. Reply with 2 times that work.",
    body: "Your $50 Paid Diagnostic is confirmed. Reply with 2-3 times that work this week and what you want to fix first (site, photos, leads, or all of it). You will walk away with a clear plan. If you book a project within 30 days, the $50 is credited.",
  },
  65000: {
    name: "Brand & Portrait Package",
    subject: "Your Brand & Portrait Package is booked",
    body: "Your $650 Brand & Portrait Package is confirmed. Reply with 2-3 preferred shoot dates/times and whether you want FD Photo Studio or on-location. We will lock the look and shot list, then deliver your edited selects and social assets after the shoot.",
  },
  120000: {
    name: "Event Coverage + Promo Engine",
    subject: "Event coverage locked in",
    body: "Your $1,200 Event Coverage + Promo Engine is confirmed. Reply with event date, venue, run-of-show, must-have shots, and the best day-of contact. We will send a prep checklist and do a quick sync before the event.",
  },
  150000: {
    name: "Web + Brand Launch",
    subject: "Your Web + Brand Launch is in motion",
    body: "Your $1,500 Web + Brand Launch is confirmed. Reply with your business name, current site/IG, logo/photos (if any), and the main goal for the new site. I’ll send the quick intake and get the build moving.",
  },
  50000: {
    name: "Monthly Retainer",
    subject: "Your monthly retainer is active",
    body: "Your $500/mo retainer is active. Reply with your top priority for this month and the best time for a quick calibration call. We’ll lock the plan and start.",
  },
  250000: {
    name: "Private AI / Knowledge Base Setup",
    subject: "Your Private AI / Knowledge Base Setup is confirmed",
    body: "Your $2,500 Private AI / Knowledge Base Setup is confirmed. Reply with what files/systems you want included first (docs, emails, scripts, SOPs, creative work). I’ll send the secure intake steps and timeline.",
  },
};

function escapeHtml(str: string): string {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function pickOffer(amountTotal: number | null, description?: string | null) {
  if (amountTotal && OFFER_BY_AMOUNT[amountTotal]) return OFFER_BY_AMOUNT[amountTotal];
  const d = (description || "").toLowerCase();
  if (d.includes("diagnostic")) return OFFER_BY_AMOUNT[5000];
  if (d.includes("portrait")) return OFFER_BY_AMOUNT[65000];
  if (d.includes("event")) return OFFER_BY_AMOUNT[120000];
  if (d.includes("web")) return OFFER_BY_AMOUNT[150000];
  if (d.includes("retainer")) return OFFER_BY_AMOUNT[50000];
  if (d.includes("knowledge") || d.includes("ai")) return OFFER_BY_AMOUNT[250000];
  return {
    name: "WYZ Design purchase",
    subject: "Payment received. Next steps inside.",
    body: "Your payment is confirmed. Reply with what you bought and your best contact info, and I’ll send the next steps right away.",
  };
}

async function sendOnboarding(session: Stripe.Checkout.Session) {
  const email = session.customer_details?.email || session.customer_email;
  if (!email) return { sent: false, reason: "no-email" };

  const amount = session.amount_total ?? null;
  const offer = pickOffer(amount, session.metadata?.name || session.metadata?.type || null);
  const name = escapeHtml(session.customer_details?.name || "there");
  const safeBody = escapeHtml(offer.body).replace(/\n/g, "<br>");
  const html = `<!DOCTYPE html><html><body style="margin:0;padding:0;background:#f5f5f5;font-family:Georgia,serif">
  <div style="max-width:600px;margin:40px auto;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.08)">
    <div style="background:#111;padding:32px 40px;text-align:center">
      <p style="color:#DF3131;font-size:11px;font-weight:700;letter-spacing:0.3em;text-transform:uppercase;margin:0 0 8px">WYZ Design</p>
      <h1 style="color:#fff;font-size:24px;font-weight:900;margin:0;letter-spacing:0.05em;text-transform:uppercase">Payment Confirmed</h1>
    </div>
    <div style="padding:40px">
      <p style="font-size:16px;color:#333;line-height:1.6;margin:0 0 24px">Hey ${name},</p>
      <p style="font-size:16px;color:#333;line-height:1.6;margin:0 0 24px"><strong>${escapeHtml(offer.name)}</strong> is confirmed.</p>
      <div style="background:#f9f9f9;border-left:4px solid #DF3131;padding:16px 20px;margin:24px 0;border-radius:0 4px 4px 0">
        <p style="font-size:14px;color:#333;margin:0;line-height:1.6"><strong>Next step</strong><br>${safeBody}</p>
      </div>
      <p style="font-size:14px;color:#666;line-height:1.6;margin:0">Torree<br>WYZ Design<br><a href="https://www.wyzdesign.com" style="color:#DF3131">wyzdesign.com</a></p>
    </div>
  </div></body></html>`;
  const sent = await sendEmail(email, offer.subject, html);
  return { sent, email, offer: offer.name };
}

export async function POST(req: NextRequest) {
  // Accept comma-separated signing secrets so events from multiple Stripe accounts verify.
  const secrets = (process.env.STRIPE_WEBHOOK_SECRET || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const stripe = getStripe();
  const raw = Buffer.from(await req.arrayBuffer());
  const sig = req.headers.get("stripe-signature");

  let event: Stripe.Event | null = null;
  try {
    if (secrets.length > 0) {
      if (!sig) return NextResponse.json({ error: "Missing stripe-signature" }, { status: 400 });
      for (const secret of secrets) {
        try {
          event = stripe.webhooks.constructEvent(raw, sig, secret);
          break;
        } catch {
          // try the next configured signing secret
        }
      }
      if (!event) return NextResponse.json({ error: "Invalid webhook" }, { status: 400 });
    } else {
      event = JSON.parse(raw.toString("utf8")) as Stripe.Event;
    }
  } catch {
    return NextResponse.json({ error: "Invalid webhook" }, { status: 400 });
  }
  if (!event) return NextResponse.json({ error: "Invalid webhook" }, { status: 400 });

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const result = await sendOnboarding(session);
    return NextResponse.json({ received: true, ...result });
  }

  return NextResponse.json({ received: true, ignored: event.type });
}
