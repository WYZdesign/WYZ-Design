import { NextRequest, NextResponse } from "next/server";
import { getServiceClient } from "@/lib/supabase";
import { requireAdmin } from "@/lib/admin-auth";
import { logger } from "@/lib/logger";

/**
 * Admin: documents on a project (contract / model_release / invoice).
 *
 * GET   /api/admin/projects/documents?project_id=<id>   → { documents: [...] }
 * POST  /api/admin/projects/documents                   → create draft (status 'draft')
 * PATCH /api/admin/projects/documents                   → move status:
 *          draft → pending_approval → approved → sent → signed → paid ; or → void
 *        The approval step is mandatory: nothing moves to 'sent' without first being 'approved'
 *        by a human admin in the panel (Torree approves, no auto-fire on money/contract sends).
 *
 * Payment methods allowed on invoices: venmo, cashapp, paypal, invoice, stripe, card.
 * NEVER Zelle (ruleset 13b — Torree does not use it).
 */

const DOC_TYPES = ["contract", "model_release", "invoice"];
const PAY_METHODS = ["venmo", "cashapp", "paypal", "invoice", "stripe", "card"];
const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  draft: ["pending_approval", "void"],
  pending_approval: ["approved", "draft", "void"],
  approved: ["sent", "void"],
  sent: ["signed", "paid", "void"],
  signed: ["paid", "void"],
  paid: ["void"],
  void: [],
};

function newId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

async function guard() {
  const a = await requireAdmin();
  if (a.ok) return null;
  return a;
}

export async function GET(req: NextRequest) {
  const g = await guard();
  if (g) return g.response;
  try {
    const projectId = req.nextUrl.searchParams.get("project_id");
    const supabase = getServiceClient();
    let q = supabase.from("project_documents").select("*").order("created_at", { ascending: false }).limit(400);
    if (projectId) q = q.eq("project_id", projectId);
    const { data, error } = await q;
    if (error) return NextResponse.json({ documents: [], error: error.message }, { status: 500 });
    return NextResponse.json({ documents: data || [] });
  } catch (e) {
    logger.error("admin:docs:list", e);
    return NextResponse.json({ documents: [] }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const g = await guard();
  if (g) return g.response;
  try {
    const body = await req.json();
    const docType = String(body.doc_type || "");
    if (!DOC_TYPES.includes(docType)) return NextResponse.json({ error: "invalid doc_type" }, { status: 400 });
    const title = String(body.title || "").trim();
    if (!title) return NextResponse.json({ error: "title required" }, { status: 400 });

    const paymentMethod = body.payment_method ? String(body.payment_method).toLowerCase() : null;
    if (paymentMethod && !PAY_METHODS.includes(paymentMethod)) {
      return NextResponse.json({ error: "invalid payment_method (allowed: venmo, cashapp, paypal, invoice, stripe, card)" }, { status: 400 });
    }

    const row = {
      id: newId("doc"),
      project_id: body.project_id || null,
      doc_type: docType,
      title,
      body: String(body.body || ""),
      amount_cents: Number.isFinite(Number(body.amount_cents)) ? Math.round(Number(body.amount_cents)) : null,
      due_date: body.due_date || null,
      status: "draft",
      payment_method: paymentMethod,
    };

    const supabase = getServiceClient();
    const { data, error } = await supabase.from("project_documents").insert(row).select("*").single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ document: data }, { status: 201 });
  } catch (e) {
    logger.error("admin:docs:create", e);
    return NextResponse.json({ error: "Failed to create document" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const g = await guard();
  if (g) return g.response;
  try {
    const body = await req.json();
    const id = String(body.id || "");
    const next = String(body.status || "");
    if (!id || !next) return NextResponse.json({ error: "id and status required" }, { status: 400 });

    const supabase = getServiceClient();
    const { data: cur, error: e1 } = await supabase.from("project_documents").select("*").eq("id", id).single();
    if (e1 || !cur) return NextResponse.json({ error: "document not found" }, { status: 404 });

    const allowed = ALLOWED_TRANSITIONS[cur.status] || [];
    if (!allowed.includes(next)) {
      return NextResponse.json({ error: `cannot move ${cur.status} → ${next}` }, { status: 400 });
    }

    const patch: Record<string, unknown> = { status: next, updated_at: new Date().toISOString() };
    if (next === "approved") patch.approved_at = new Date().toISOString();
    if (next === "sent") patch.sent_at = new Date().toISOString();
    if (next === "signed") {
      patch.signed_at = new Date().toISOString();
      patch.signer_name = body.signer_name || null;
      patch.signer_email = body.signer_email || null;
      patch.signer_ip = body.signer_ip || null;
    }
    if (next === "paid") patch.paid_at = new Date().toISOString();
    if (body.approval_note) patch.approval_note = String(body.approval_note);

    const { data, error } = await supabase.from("project_documents").update(patch).eq("id", id).select("*").single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ document: data });
  } catch (e) {
    logger.error("admin:docs:patch", e);
    return NextResponse.json({ error: "Failed to update document" }, { status: 500 });
  }
}
