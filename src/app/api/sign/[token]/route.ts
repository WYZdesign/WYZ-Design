import { NextRequest, NextResponse } from "next/server";
import { getServiceClient } from "@/lib/supabase";
import { logger } from "@/lib/logger";
import {
  isValidSignToken,
  isSignableStatus,
  isCompletedStatus,
  isSignableDocType,
  parseClientIp,
  validateSignSubmission,
  type SignDocType,
} from "@/lib/signing";
import { buildSignedDocumentPdf } from "@/lib/sign-pdf";
import { sendSignedCopy, sendSignedAdminAlert } from "@/lib/email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Public: client-facing signing endpoint for /sign/<token> (and /release/<token>).
 *
 * GET  → returns the sanitized document + minimal project context while the
 *        document is out for signature (or completed).
 * POST → records the signature (typed legal name, email, DOB for model releases,
 *        IP, user agent, timestamp), moves the document to 'signed', builds a
 *        signed PDF, emails a copy to the client, and alerts admins.
 *
 * Access is by unguessable 32-hex token only. Draft / not-yet-approved /
 * void documents are never exposed.
 */

type DocRow = {
  id: string;
  project_id: string | null;
  doc_type: SignDocType;
  title: string;
  body: string;
  amount_cents: number | null;
  due_date: string | null;
  status: string;
  payment_method: string | null;
  approved_at: string | null;
  sent_at: string | null;
  signed_at: string | null;
  signer_name: string | null;
  signer_email: string | null;
  signer_ip: string | null;
  sign_token: string | null;
  created_at: string;
};

function sanitizeDoc(row: DocRow) {
  return {
    doc_type: row.doc_type,
    title: row.title,
    body: row.body,
    status: row.status,
    amount_cents: row.amount_cents,
    due_date: row.due_date,
    payment_method: row.payment_method,
    approved_at: row.approved_at,
    signed_at: row.signed_at,
    signer_name: row.signer_name,
  };
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!isValidSignToken(token)) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }
  try {
    const supabase = getServiceClient();
    const { data: row, error } = await supabase
      .from("project_documents")
      .select("*")
      .eq("sign_token", token)
      .single();
    if (error || !row) return NextResponse.json({ error: "Document not found" }, { status: 404 });
    const doc = row as DocRow;
    if (!isSignableDocType(doc.doc_type)) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }
    if (!isSignableStatus(doc.status) && !isCompletedStatus(doc.status)) {
      return NextResponse.json({ error: "This document is not available to sign." }, { status: 404 });
    }
    let project: { client_name?: string | null; shoot_date?: string | null; location?: string | null; scope?: string | null } | null = null;
    if (doc.project_id) {
      const { data } = await supabase
        .from("projects")
        .select("client_name, shoot_date, location, scope")
        .eq("id", doc.project_id)
        .single();
      project = data || null;
    }
    return NextResponse.json({
      document: sanitizeDoc(doc),
      project,
      signable: isSignableStatus(doc.status),
    });
  } catch (e) {
    logger.error("sign:get", e);
    return NextResponse.json({ error: "Document unavailable" }, { status: 500 });
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!isValidSignToken(token)) {
    return NextResponse.json({ error: "Document not found" }, { status: 404 });
  }
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const supabase = getServiceClient();
    const { data: row, error } = await supabase
      .from("project_documents")
      .select("*")
      .eq("sign_token", token)
      .single();
    if (error || !row) return NextResponse.json({ error: "Document not found" }, { status: 404 });
    const doc = row as DocRow;

    if (!isSignableDocType(doc.doc_type)) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }
    if (isCompletedStatus(doc.status)) {
      return NextResponse.json({ error: "This document has already been signed." }, { status: 409 });
    }
    if (!isSignableStatus(doc.status)) {
      return NextResponse.json({ error: "This document is not available to sign." }, { status: 404 });
    }

    const check = validateSignSubmission(doc.doc_type, body);
    if (!check.ok) {
      return NextResponse.json({ error: check.errors[0], errors: check.errors }, { status: 400 });
    }

    const ip = parseClientIp(req.headers.get("x-forwarded-for"), req.headers.get("x-real-ip"));
    const ua = (req.headers.get("user-agent") || "").slice(0, 400);
    const signedAt = new Date().toISOString();

    const { data: updated, error: upErr } = await supabase
      .from("project_documents")
      .update({
        status: "signed",
        signed_at: signedAt,
        signer_name: check.value.signer_name,
        signer_email: check.value.signer_email,
        signer_dob: check.value.signer_dob,
        signer_ip: ip,
        signer_user_agent: ua,
        updated_at: signedAt,
      })
      .eq("id", doc.id)
      .eq("status", "sent")
      .select("*")
      .single();
    if (upErr || !updated) {
      return NextResponse.json({ error: "This document could not be signed. It may have already been completed." }, { status: 409 });
    }

    let project: { client_name?: string | null } | null = null;
    if (doc.project_id) {
      const { data } = await supabase.from("projects").select("client_name").eq("id", doc.project_id).single();
      project = data || null;
    }

    const pdf = buildSignedDocumentPdf({
      docTitle: doc.title,
      docType: doc.doc_type,
      body: doc.body,
      signerName: check.value.signer_name,
      signerEmail: check.value.signer_email,
      signerIp: ip,
      signedAt,
      signerDob: check.value.signer_dob,
      approvedAt: doc.approved_at,
    });

    const [clientCopy, adminAlert] = await Promise.all([
      sendSignedCopy({
        to: check.value.signer_email,
        clientName: project?.client_name || check.value.signer_name,
        docTitle: doc.title,
        docType: doc.doc_type,
        pdf,
      }),
      (() => {
        const admin = (process.env.ADMIN_EMAILS || "").split(",").map((e) => e.trim()).filter(Boolean)[0] || "info@wyzdesign.com";
        return sendSignedAdminAlert({
          to: admin,
          clientName: project?.client_name || null,
          signerName: check.value.signer_name,
          signerEmail: check.value.signer_email,
          docTitle: doc.title,
          docType: doc.doc_type,
          projectId: doc.project_id,
        });
      })(),
    ]);

    return NextResponse.json({
      ok: true,
      document: {
        title: doc.title,
        doc_type: doc.doc_type,
        status: "signed",
        signed_at: signedAt,
        signer_name: check.value.signer_name,
      },
      copy_emailed: clientCopy,
      admin_notified: adminAlert,
    });
  } catch (e) {
    logger.error("sign:post", e);
    return NextResponse.json({ error: "Could not record the signature. Please try again." }, { status: 500 });
  }
}
