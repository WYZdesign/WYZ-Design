import { NextRequest, NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { logger } from "@/lib/logger";
import { rateLimit } from "@/lib/rate-limit";

const SESSION_RE = /^cs_[A-Za-z0-9_]{10,255}$/;

/** Public read-only confirmation lookup by Stripe Checkout session id. */
export async function GET(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rl = await rateLimit(`checkout-session:${ip}`, 240, 60_000);
  if (!rl.ok) return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  const id = req.nextUrl.searchParams.get("session_id") || "";
  if (!SESSION_RE.test(id)) return NextResponse.json({ error: "Invalid session" }, { status: 400 });
  try {
    const session = await getStripe().checkout.sessions.retrieve(id);
    const md = session.metadata || {};
    const name =
      md.serviceName ||
      md.name ||
      (md.plan ? `Plan: ${md.plan}` : "") ||
      (md.type === "giftcard" ? "Gift Card" : "");
    const optionName =
      md.optionName ||
      (md.addons ? `Add-ons: ${md.addons}` : "") ||
      "";
    return NextResponse.json(
      {
        status: session.status,
        paymentStatus: session.payment_status,
        serviceName: name || undefined,
        optionName: optionName || undefined,
        amountTotal: session.amount_total,
        currency: session.currency || "usd",
        mode: session.mode,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (e) {
    logger.error("checkout-session:GET", e instanceof Error ? e.message : String(e));
    return NextResponse.json({ error: "Unable to load session" }, { status: 404 });
  }
}
