import { NextRequest, NextResponse } from "next/server";
import { getServiceClient } from "@/lib/supabase";
import { requireAdmin } from "@/lib/admin-auth";
import { logger } from "@/lib/logger";

/**
 * Admin: projects (deals) + their documents (contracts / model releases / invoices).
 *
 * GET  /api/admin/projects            → { projects: [...] }
 * GET  /api/admin/projects?id=<id>    → { project, documents: [...] }
 * POST /api/admin/projects            → create project  { client_name, client_email?, package_type?, ... }
 * PATCH /api/admin/projects           → update status / deposit_status / fields  { id, ... }
 *
 * Approval rule (ruleset 13b/13c/g): documents are created as 'draft'; the admin must
 * explicitly move them to 'approved' before any send. No auto-send from here.
 */

function newId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

function migrationHint(err: { code?: string; message?: string } | null | undefined): string | null {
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
  if (!a.ok) return a;
  return null;
}

export async function GET(req: NextRequest) {
  const g = await guard();
  if (g) return g.response;

  try {
    const supabase = getServiceClient();
    const id = req.nextUrl.searchParams.get("id");

    if (id) {
      const { data: project, error } = await supabase.from("projects").select("*").eq("id", id).single();
      if (error || !project) return NextResponse.json({ error: "Project not found" }, { status: 404 });
      const { data: documents } = await supabase
        .from("project_documents")
        .select("*")
        .eq("project_id", id)
        .order("created_at", { ascending: false });
      return NextResponse.json({ project, documents: documents || [] });
    }

    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) {
      logger.error("admin:projects:list", error.message);
      return NextResponse.json({ projects: [], error: migrationHint(error) || error.message }, { status: 500 });
    }
    return NextResponse.json({ projects: data || [] });
  } catch (e) {
    logger.error("admin:projects:exception", e);
    return NextResponse.json({ error: "Projects unavailable", projects: [] }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const g = await guard();
  if (g) return g.response;

  try {
    const body = await req.json();
    const client_name = String(body.client_name || "").trim();
    if (!client_name) return NextResponse.json({ error: "client_name required" }, { status: 400 });

    const row = {
      id: newId("prj"),
      client_name,
      client_email: body.client_email ? String(body.client_email).trim() : null,
      client_phone: body.client_phone ? String(body.client_phone).trim() : null,
      package_type: body.package_type === "retainer" ? "retainer" : "one_off",
      scope: body.scope ? String(body.scope) : null,
      shoot_date: body.shoot_date || null,
      location: body.location ? String(body.location) : null,
      agreed_price_cents: Number.isFinite(Number(body.agreed_price_cents)) ? Math.round(Number(body.agreed_price_cents)) : null,
      deposit_status: ["none", "requested", "received"].includes(body.deposit_status) ? body.deposit_status : "none",
      status: ["lead", "quoted", "confirmed", "shot", "delivered", "closed", "lost"].includes(body.status) ? body.status : "lead",
      source: body.source ? String(body.source) : null,
      notes: body.notes ? String(body.notes) : null,
    };

    const supabase = getServiceClient();
    const { data, error } = await supabase.from("projects").insert(row).select("*").single();
    if (error) {
      logger.error("admin:projects:create", error.message);
      return NextResponse.json({ error: migrationHint(error) || error.message }, { status: 500 });
    }
    return NextResponse.json({ project: data }, { status: 201 });
  } catch (e) {
    logger.error("admin:projects:create:exception", e);
    return NextResponse.json({ error: "Failed to create project" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const g = await guard();
  if (g) return g.response;

  try {
    const body = await req.json();
    const id = String(body.id || "");
    if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    const fields = [
      "client_name", "client_email", "client_phone", "package_type", "scope", "shoot_date",
      "location", "agreed_price_cents", "deposit_status", "status", "source", "notes",
    ];
    for (const f of fields) if (f in body) patch[f] = body[f];

    const supabase = getServiceClient();
    const { data, error } = await supabase.from("projects").update(patch).eq("id", id).select("*").single();
    if (error) {
      logger.error("admin:projects:patch", error.message);
      return NextResponse.json({ error: migrationHint(error) || error.message }, { status: 500 });
    }
    return NextResponse.json({ project: data });
  } catch (e) {
    logger.error("admin:projects:patch:exception", e);
    return NextResponse.json({ error: "Failed to update project" }, { status: 500 });
  }
}
