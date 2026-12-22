import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import { getServiceClient } from "@/lib/supabase";
import { logger } from "@/lib/logger";

/**
 * Inbound leads feed — for the outreach side (WYZ_Command_Center) to poll.
 *
 * Returns recent site form_submissions that are lead-shaped (contact / booking /
 * photoshoot-booking / consultation-booking / web-design-quote / model-application),
 * newest first, with a `source: "site_contact_form"` tag so they can drop straight
 * into warm_queue.json / outreach tracking.
 *
 * Auth: either an admin session (NextAuth) OR an `x-wyz-inbound-token` header that
 * matches process.env.INBOUND_LEADS_TOKEN (server-to-server poll from WYZMIND).
 *
 * Query: ?since=ISO_DATE (only submissions at/after), ?limit=N (default 50, max 200).
 */

const LEAD_FORM_TYPES = [
  "contact",
  "booking",
  "photoshoot-booking",
  "consultation-booking",
  "web-design-quote",
  "model-application",
  "custom-plan",
  "printing-quote",
];

function isTokenAuthorized(req: NextRequest): boolean {
  const expected = process.env.INBOUND_LEADS_TOKEN;
  if (!expected) return false;
  const got = req.headers.get("x-wyz-inbound-token") || "";
  return got.length > 0 && got === expected;
}

export async function GET(req: NextRequest) {
  try {
    let authorized = false;
    if (isTokenAuthorized(req)) {
      authorized = true;
    } else {
      try {
        const session = await auth();
        const email = session?.user?.email?.toLowerCase();
        const admins = (process.env.ADMIN_EMAILS || process.env.ADMIN_EMAIL || "")
          .split(",")
          .map((e) => e.trim().toLowerCase())
          .filter(Boolean);
        if (email && admins.includes(email)) authorized = true;
      } catch {
        /* auth unavailable — fall through to 403 */
      }
    }
    if (!authorized) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const since = req.nextUrl.searchParams.get("since");
    const limitRaw = parseInt(req.nextUrl.searchParams.get("limit") || "50", 10);
    const limit = Math.max(1, Math.min(Number.isFinite(limitRaw) ? limitRaw : 50, 200));

    const supabase = getServiceClient();
    let query = supabase
      .from("form_submissions")
      .select("id, form_type, data, submitted_at")
      .in("form_type", LEAD_FORM_TYPES)
      .order("submitted_at", { ascending: false })
      .limit(limit);

    if (since) {
      const t = Date.parse(since);
      if (Number.isFinite(t)) query = query.gte("submitted_at", new Date(t).toISOString());
    }

    const { data, error } = await query;
    if (error) {
      logger.error("inbound:leads", error.message);
      return NextResponse.json({ error: "Failed to load leads", leads: [] }, { status: 500 });
    }

    const leads = (data || []).map((row: Record<string, unknown>) => ({
      id: row.id,
      formType: row.form_type,
      data: row.data,
      submittedAt: row.submitted_at,
      source: "site_contact_form",
    }));

    return NextResponse.json({ count: leads.length, leads }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    logger.error("inbound:leads:exception", e);
    return NextResponse.json({ error: "Inbound leads unavailable", leads: [] }, { status: 500 });
  }
}
