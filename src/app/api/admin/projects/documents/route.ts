import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { getServiceClient } from "@/lib/supabase";
import { requireAdmin } from "@/lib/admin-auth";
import { logger } from "@/lib/logger";
import { buildSignUrl, SIGN_DOC_TYPES, isSignableDocType, type SignDocType } from "@/lib/signing";
import { getSiteUrl } from "@/lib/site-url";
import { sendDocumentForSignature } from "@/lib/email";

/**
 * Admin: documents on a project (contract / model_release / invoice).
 *
 * GET   /api/admin/projects/documents?project_id=<id>   → { documents: [...] }
 * POST  /api/admin/projects/documents                   → create draft (status 'draft') + signing token
 * PATCH /api/admin/projects/documents                   → move status:
 *          draft → pending_approval → approved → sent → signed → paid ; or → void
 *        The approval step is mandatory: nothing moves to 'sent' without first being 'approved'
 *        by a human admin in the panel (Torree approves, no auto-fire on money/contract sends).
 *
 * When moved to 'sent', the client gets an email with the public /sign/<token> link
 * (unless send_email: false). The public page records the typed signature, IP, and
 * timestamp and emails a signed PDF copy to the client plus an alert to admins.
 *
 * Payment methods allowed on invoices: venmo, cashapp, paypal, invoice, stripe, card.
 * NEVER Zelle (ruleset 13b — Torree does not use it).
 */

const DOC_TYPES = SIGN_DOC_TYPES;
const PAY_METHODS = ["venmo", "cashapp", "paypal", "invoice", "stripe", "card"];
const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  draft: ["pending_approval", "void"],
  pending_approval: ["approved", "draft", "void"],
  approved: ["sent", "signed", "void"],
  sent: ["signed", "paid", "void"],
  signed: ["paid", "void"],
  paid: ["void"],
  void: [],
};

function newId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

function newSignToken(): string {
  return randomBytes(16).toString("hex");
}

function migrationError(err: { code?: string; message?: string } | null | undefined): string | null {
  const code = err?.code || "";
  const msg = err?.message || "";
  if (code === "PGRST205" || code === "42P01" || /Could not find the table|does not exist/i.test(msg)) {
    return "Database tables are missing. Run supabase/migrations/0003_projects_documents_invoices.sql and 0004_project_documents_signing.sql in Supabase.";
  }
  if (code === "PGRST204" || code === "42703" || /Could not find the '.*' column/i.test(msg)) {
    return "Database column is missing. Run supabase/migrations/0004_project_documents_signing.sql in Supabase.";
  }
  return null;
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
    if (error) {
      const hint = migrationError(error);
      return NextResponse.json({ documents: [], error: hint || error.message }, { status: 500 });
    }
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
    if (!DOC_TYPES.includes(docType as SignDocType)) return NextResponse.json({ error: "invalid doc_type" }, { status: 400 });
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
      sign_token: newSignToken(),
    };

    const supabase = getServiceClient();
    const { data, error } = await supabase.from("project_documents").insert(row).select("*").single();
    if (error) {
      const hint = migrationError(error);
      return NextResponse.json({ error: hint || error.message }, { status: 500 });
    }
    return NextResponse.json({ document: data, sign_url: buildSignUrl(getSiteUrl(), data.sign_token) }, { status: 201 });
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

    if (next === "sent" && !isSignableDocType(cur.doc_type as SignDocType)) {
      return NextResponse.json({ error: "Internal checklists cannot be sent to a client for signature." }, { status: 400 });
    }
    const allowed = cur.doc_type === "client_intake"
      ? cur.status === "draft"
        ? ["approved", "void"]
        : cur.status === "approved"
          ? ["void"]
          : []
      : ALLOWED_TRANSITIONS[cur.status] || [];
    if (!allowed.includes(next)) {
      return NextResponse.json({ error: `cannot move ${cur.status} → ${next}` }, { status: 400 });
    }

    const patch: Record<string, unknown> = { status: next, updated_at: new Date().toISOString() };
    if (next === "approved") patch.approved_at = new Date().toISOString();
    if (next === "sent") {
      patch.sent_at = new Date().toISOString();
      if (!cur.sign_token) patch.sign_token = newSignToken();
    }
    if (next === "signed") {
      patch.signed_at = new Date().toISOString();
      patch.signer_name = body.signer_name || null;
      patch.signer_email = body.signer_email || null;
      patch.signer_ip = body.signer_ip || null;
    }
    if (next === "paid") patch.paid_at = new Date().toISOString();
    if (body.approval_note) patch.approval_note = String(body.approval_note);

    const { data, error } = await supabase.from("project_documents").update(patch).eq("id", id).select("*").single();
    if (error) {
      const hint = migrationError(error);
      return NextResponse.json({ error: hint || error.message }, { status: 500 });
    }

    const token = data.sign_token as string | null;
    const signUrl = token ? buildSignUrl(getSiteUrl(), token) : null;
    let emailSent = false;
    let emailError: string | null = null;
    let clientEmail: string | null = null;

    if (next === "sent" && body.send_email !== false && data.project_id) {
      const { data: project } = await supabase
        .from("projects")
        .select("client_name, client_email")
        .eq("id", data.project_id)
        .single();
      clientEmail = project?.client_email || null;
      if (!clientEmail) {
        emailError = "Project has no client email. Copy the signing link and send it manually.";
      } else if (signUrl) {
        emailSent = await sendDocumentForSignature({
          to: clientEmail,
          clientName: project?.client_name || null,
          docTitle: data.title,
          docType: data.doc_type,
          signUrl,
        });
        if (emailSent) {
          const { data: updated } = await supabase
            .from("project_documents")
            .update({ emailed_at: new Date().toISOString() })
            .eq("id", id)
            .select("*")
            .single();
          if (updated) return NextResponse.json({ document: updated, sign_url: signUrl, email_sent: true, email_error: null });
        } else {
          emailError = "Email did not send (RESEND_API_KEY missing or rejected). Copy the signing link and send it manually.";
        }
      }
    }

    return NextResponse.json({ document: data, sign_url: signUrl, email_sent: emailSent, email_error: emailError });
  } catch (e) {
    logger.error("admin:docs:patch", e);
    return NextResponse.json({ error: "Failed to update document" }, { status: 500 });
  }
}
