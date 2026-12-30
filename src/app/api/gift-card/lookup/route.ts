import { NextRequest, NextResponse } from "next/server";
import { getServiceClient } from "@/lib/supabase";
import { logger } from "@/lib/logger";
import { rateLimit } from "@/lib/rate-limit";

const NO_STORE = { "Cache-Control": "no-store" };
const SESSION_RE = /^cs_[A-Za-z0-9_]{10,200}$/;

/**
 * Post-purchase display: returns the gift-card code for a Stripe checkout
 * session so the buyer sees it immediately on /gift-card?success=true. The
 * session id is the secret. Codes are also emailed to the buyer.
 */
export async function GET(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rl = await rateLimit(`gift-card-lookup:${ip}`, 240, 60_000);
  if (!rl.ok) return NextResponse.json({ error: "Too many requests" }, { status: 429, headers: NO_STORE });
  const sessionId = new URL(req.url).searchParams.get("session_id");
  if (!sessionId || !SESSION_RE.test(sessionId)) {
    return NextResponse.json({ error: "Invalid session" }, { status: 400, headers: NO_STORE });
  }
  try {
    const sb = getServiceClient();
    const { data, error } = await sb
      .from("gift_cards")
      .select("code_last4, amount, expires_at, balance_cents, currency")
      .eq("stripe_session_id", sessionId)
      .maybeSingle();
    if (error) throw error;
    if (!data) return NextResponse.json({ pending: true }, { status: 202, headers: NO_STORE });
    return NextResponse.json(data, { headers: NO_STORE });
  } catch (e) {
    logger.error("gift-card:lookup", e instanceof Error ? e.message : String(e));
    return NextResponse.json({ error: "Unable to load gift card" }, { status: 500, headers: NO_STORE });
  }
}
