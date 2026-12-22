import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { getServiceClient } from "@/lib/supabase";
import { logger } from "@/lib/logger";
import { rateLimit } from "@/lib/rate-limit";
import { validateVaultRequest } from "@/lib/vault";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Public: submit an access request for a vault drop (name, email, payment
 * rail, optional note). Creates a pending request; an admin confirms payment
 * in /admin -> Vault, which emails the private /vault/access/<token> link.
 * Payment rails are flexible/manual-confirm (no single processor hard-wired).
 */
export async function POST(req: NextRequest) {
  const ip = (req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "unknown").split(",")[0].trim();
  const rl = await rateLimit(`vaultreq:${ip}`, 10, 60_000);
  if (!rl.ok) return NextResponse.json({ error: "Too many requests. Please try again in a minute." }, { status: 429 });

  try {
    const body = await req.json().catch(() => null);
    const check = validateVaultRequest(body || {});
    if (!check.ok) return NextResponse.json({ error: check.errors[0], errors: check.errors }, { status: 400 });

    const supabase = getServiceClient();
    const { data: drop, error: dropErr } = await supabase
      .from("vault_drops")
      .select("id,status")
      .eq("id", check.value.drop_id)
      .single();
    if (dropErr || !drop || drop.status !== "active") {
      return NextResponse.json({ error: "That collection is not available." }, { status: 404 });
    }

    const row = {
      id: `vrq_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`,
      drop_id: check.value.drop_id,
      client_name: check.value.client_name,
      client_email: check.value.client_email,
      payment_method: check.value.payment_method,
      note: check.value.note,
      status: "pending",
      access_token: randomBytes(16).toString("hex"),
    };
    const { data, error } = await supabase.from("vault_requests").insert(row).select("id,status").single();
    if (error) {
      const hint = error.code === "PGRST205" || /Could not find the table/i.test(error.message || "")
        ? "Vault tables are not set up yet. Run supabase/migrations/0006_vault_gate.sql."
        : null;
      logger.error("vault:request", error.message);
      return NextResponse.json({ error: hint || "Could not save your request. Please try again." }, { status: 500 });
    }
    return NextResponse.json({ ok: true, request_id: data.id, status: data.status }, { status: 201 });
  } catch (e) {
    logger.error("vault:request", e);
    return NextResponse.json({ error: "Could not save your request. Please try again." }, { status: 500 });
  }
}
