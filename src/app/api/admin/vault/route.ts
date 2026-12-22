import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { getServiceClient } from "@/lib/supabase";
import { requireAdmin } from "@/lib/admin-auth";
import { logger } from "@/lib/logger";
import { getSiteUrl } from "@/lib/site-url";
import { sendVaultAccessEmail } from "@/lib/email";
import { buildVaultAccessUrl, validateVaultDropInput } from "@/lib/vault";

/**
 * Admin: adult-content vault drops + manual access requests.
 *
 * GET   /api/admin/vault                    → { drops, requests }
 * POST  /api/admin/vault                    → create drop (draft/active)
 * PATCH /api/admin/vault { type:"drop", id, ...fields }
 * PATCH /api/admin/vault { type:"request", id, status } → confirm / decline / fulfill
 *        Confirming payment emails the private /vault/access/<token> link.
 *
 * The gate stays on wyzdesign.com; delivery_url points off-domain to separate
 * storage. Nothing explicit is hosted on the site.
 */

const REQUEST_STATUSES = ["pending", "confirmed", "declined", "fulfilled"];
const ALLOWED_REQUEST_MOVES: Record<string, string[]> = {
  pending: ["confirmed", "declined"],
  confirmed: ["fulfilled", "declined"],
  declined: ["pending"],
  fulfilled: ["confirmed"],
};

function newId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

function migrationHint(err: { code?: string; message?: string } | null | undefined): string | null {
  const code = err?.code || "";
  const msg = err?.message || "";
  if (code === "PGRST205" || code === "42P01" || /Could not find the table|does not exist/i.test(msg)) {
    return "Vault tables are missing. Run supabase/migrations/0006_vault_gate.sql in Supabase.";
  }
  return null;
}

export async function GET() {
  const a = await requireAdmin();
  if (!a.ok) return a.response;
  try {
    const supabase = getServiceClient();
    const [dropsRes, reqsRes] = await Promise.all([
      supabase.from("vault_drops").select("*").order("created_at", { ascending: false }).limit(200),
      supabase.from("vault_requests").select("*").order("created_at", { ascending: false }).limit(400),
    ]);
    const err = dropsRes.error || reqsRes.error;
    if (err) {
      const hint = migrationHint(err);
      return NextResponse.json({ drops: [], requests: [], error: hint || err.message }, { status: 500 });
    }
    return NextResponse.json({ drops: dropsRes.data || [], requests: reqsRes.data || [] });
  } catch (e) {
    logger.error("admin:vault:list", e);
    return NextResponse.json({ drops: [], requests: [] }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const a = await requireAdmin();
  if (!a.ok) return a.response;
  try {
    const body = await req.json();
    const check = validateVaultDropInput(body);
    if (!check.ok) return NextResponse.json({ error: check.errors[0], errors: check.errors }, { status: 400 });
    const row = { id: newId("vdrop"), ...check.value };
    const supabase = getServiceClient();
    const { data, error } = await supabase.from("vault_drops").insert(row).select("*").single();
    if (error) return NextResponse.json({ error: migrationHint(error) || error.message }, { status: 500 });
    return NextResponse.json({ drop: data }, { status: 201 });
  } catch (e) {
    logger.error("admin:vault:create", e);
    return NextResponse.json({ error: "Failed to create drop" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const a = await requireAdmin();
  if (!a.ok) return a.response;
  try {
    const body = await req.json();
    const id = String(body.id || "");
    const type = String(body.type || "");
    if (!id || !type) return NextResponse.json({ error: "id and type required" }, { status: 400 });
    const supabase = getServiceClient();

    if (type === "drop") {
      const { data: cur, error: e1 } = await supabase.from("vault_drops").select("*").eq("id", id).single();
      if (e1 || !cur) return NextResponse.json({ error: "Drop not found" }, { status: 404 });
      const merged = {
        title: "title" in body ? body.title : cur.title,
        description: "description" in body ? body.description : cur.description,
        price_cents: "price_cents" in body ? body.price_cents : cur.price_cents,
        payment_note: "payment_note" in body ? body.payment_note : cur.payment_note,
        delivery_url: "delivery_url" in body ? body.delivery_url : cur.delivery_url,
        status: "status" in body ? body.status : cur.status,
      };
      const check = validateVaultDropInput(merged);
      if (!check.ok) return NextResponse.json({ error: check.errors[0] }, { status: 400 });
      const { data, error } = await supabase
        .from("vault_drops")
        .update({ ...check.value, updated_at: new Date().toISOString() })
        .eq("id", id)
        .select("*")
        .single();
      if (error) return NextResponse.json({ error: migrationHint(error) || error.message }, { status: 500 });
      return NextResponse.json({ drop: data });
    }

    if (type === "request") {
      const next = String(body.status || "");
      if (!REQUEST_STATUSES.includes(next)) return NextResponse.json({ error: "invalid status" }, { status: 400 });
      const { data: cur, error: e1 } = await supabase.from("vault_requests").select("*").eq("id", id).single();
      if (e1 || !cur) return NextResponse.json({ error: "Request not found" }, { status: 404 });
      const allowed = ALLOWED_REQUEST_MOVES[cur.status] || [];
      if (!allowed.includes(next)) {
        return NextResponse.json({ error: `cannot move ${cur.status} to ${next}` }, { status: 400 });
      }
      const patch: Record<string, unknown> = { status: next, updated_at: new Date().toISOString() };
      let token = cur.access_token as string | null;
      if ((next === "confirmed" || next === "fulfilled") && !token) {
        token = randomBytes(16).toString("hex");
        patch.access_token = token;
      }
      if (next === "confirmed" && !cur.confirmed_at) patch.confirmed_at = new Date().toISOString();
      if (next === "pending") {
        patch.confirmed_at = null;
      }
      const { data: updated, error } = await supabase.from("vault_requests").update(patch).eq("id", id).select("*").single();
      if (error) return NextResponse.json({ error: migrationHint(error) || error.message }, { status: 500 });

      let accessUrl: string | null = null;
      let emailSent = false;
      if (next === "confirmed" || (body.send_email === true && (next === "fulfilled"))) {
        if (token) accessUrl = buildVaultAccessUrl(getSiteUrl(), token);
        const { data: drop } = await supabase
          .from("vault_drops")
          .select("title,payment_note")
          .eq("id", updated.drop_id)
          .single();
        if (accessUrl) {
          emailSent = await sendVaultAccessEmail({
            to: updated.client_email,
            clientName: updated.client_name,
            dropTitle: drop?.title || "Your collection",
            accessUrl,
            paymentNote: drop?.payment_note || null,
          });
        }
      }
      return NextResponse.json({ request: updated, access_url: accessUrl, email_sent: emailSent });
    }

    return NextResponse.json({ error: "unknown type" }, { status: 400 });
  } catch (e) {
    logger.error("admin:vault:patch", e);
    return NextResponse.json({ error: "Failed to update vault" }, { status: 500 });
  }
}
