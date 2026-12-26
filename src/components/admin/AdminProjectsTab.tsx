"use client";

import { useCallback, useEffect, useState } from "react";
import { SectionTitle, Empty, Loader } from "@/components/admin/AdminShared";
import { buildDocumentTemplate, type SignDocType } from "@/lib/signing";

type Project = {
  id: string; client_name: string; client_email?: string | null; client_phone?: string | null;
  package_type: "one_off" | "retainer"; scope?: string | null; shoot_date?: string | null;
  location?: string | null; agreed_price_cents?: number | null;
  deposit_status: "none" | "requested" | "received"; status: string; source?: string | null;
  notes?: string | null; created_at: string;
};

type Doc = {
  id: string; project_id?: string | null; doc_type: "contract" | "model_release" | "invoice" | "event_waiver" | "client_intake";
  title: string; body: string; amount_cents?: number | null; due_date?: string | null;
  status: string; approval_note?: string | null; payment_method?: string | null;
  sign_token?: string | null; signer_name?: string | null; signer_email?: string | null;
  signed_at?: string | null; emailed_at?: string | null;
  created_at: string; updated_at?: string;
};

const STATUSES = ["lead", "quoted", "confirmed", "shot", "delivered", "closed", "lost"];
const DOC_TYPES = [
  ["contract", "Contract"],
  ["model_release", "Model Release"],
  ["invoice", "Invoice"],
  ["event_waiver", "Event Waiver"],
  ["client_intake", "Client Intake (internal)"],
] as const;
const PAY_METHODS = ["venmo", "cashapp", "paypal", "invoice", "stripe", "card"];

function money(cents?: number | null): string {
  if (cents == null) return "-";
  return "$" + (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

const inputCls = "w-full bg-white/5 border border-white/10 px-3 py-2 text-[13px] text-white placeholder-white/30 focus:border-[#DF3131] outline-none";
const labelCls = "block text-[10px] text-white/50 font-bold tracking-[0.1em] uppercase mb-1";
const btn = "px-3 py-1.5 text-[11px] font-bold tracking-[0.08em] uppercase border border-white/20 hover:border-[#DF3131] hover:text-[#DF3131] transition-colors";

export function ProjectsTab() {
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [docs, setDocs] = useState<Doc[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [newDoc, setNewDoc] = useState({ doc_type: "contract", title: "", amount: "", due: "", body: "" });
  const [notice, setNotice] = useState<string | null>(null);
  const [linkCopied, setLinkCopied] = useState<string | null>(null);
  const [form, setForm] = useState({
    client_name: "", client_email: "", client_phone: "", package_type: "one_off",
    scope: "", shoot_date: "", location: "", price: "", source: "", notes: "",
  });

  const load = useCallback(async (pid?: string | null) => {
    try {
      const r = await fetch("/api/admin/projects");
      const d = await r.json();
      if (!r.ok) { setError(d.error || "Failed to load projects"); setProjects([]); return; }
      setProjects(d.projects || []);
      setError(null);
      if (pid) {
        const rd = await fetch(`/api/admin/projects?id=${encodeURIComponent(pid)}`);
        const dd = await rd.json();
        setDocs(dd.documents || []);
      }
    } catch {
      setError("Network error loading projects");
      setProjects([]);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function select(id: string) {
    setSelected(id);
    const rd = await fetch(`/api/admin/projects?id=${encodeURIComponent(id)}`);
    const dd = await rd.json();
    setDocs(dd.documents || []);
  }

  async function createProject(e: React.FormEvent) {
    e.preventDefault();
    if (!form.client_name.trim()) return;
    setBusy(true);
    const cents = form.price ? Math.round(parseFloat(form.price) * 100) : null;
    const r = await fetch("/api/admin/projects", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form, agreed_price_cents: Number.isFinite(cents as number) ? cents : null,
        shoot_date: form.shoot_date || null,
      }),
    });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) { setError(d.error || "Create failed"); return; }
    setShowNew(false);
    setForm({ client_name: "", client_email: "", client_phone: "", package_type: "one_off", scope: "", shoot_date: "", location: "", price: "", source: "", notes: "" });
    await load(d.project?.id);
    if (d.project?.id) setSelected(d.project.id);
  }

  async function patchProject(id: string, patch: Record<string, unknown>) {
    setBusy(true);
    const r = await fetch("/api/admin/projects", {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    setBusy(false);
    if (r.ok) await load(selected);
  }

  async function createDoc(e: React.FormEvent) {
    e.preventDefault();
    if (!selected || !newDoc.title.trim()) return;
    setBusy(true);
    const r = await fetch("/api/admin/projects/documents", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        project_id: selected, doc_type: newDoc.doc_type, title: newDoc.title,
        body: newDoc.body, due_date: newDoc.due || null,
        amount_cents: newDoc.amount ? Math.round(parseFloat(newDoc.amount) * 100) : null,
      }),
    });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) { setError(d.error || "Doc create failed"); return; }
    setNewDoc({ doc_type: "contract", title: "", amount: "", due: "", body: "" });
    await load(selected);
  }

  async function moveDoc(id: string, status: string) {
    setBusy(true);
    setError(null);
    setNotice(null);
    const r = await fetch("/api/admin/projects/documents", {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    const d = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) { setError(d.error || "Move failed"); }
    else if (status === "sent") {
      if (d.email_sent) setNotice("Emailed the signing link to the client.");
      else if (d.email_error) setNotice(d.email_error);
      else if (d.sign_url) setNotice("Marked sent. Copy the signing link below and send it to the client.");
    }
    await load(selected);
  }

  function fillTemplate() {
    if (!sel) return;
    const tpl = buildDocumentTemplate(newDoc.doc_type as SignDocType, sel);
    setNewDoc((cur) => ({
      ...cur,
      title: cur.title.trim() ? cur.title : tpl.title,
      body: tpl.body,
      amount: cur.amount || (sel.agreed_price_cents ? String(sel.agreed_price_cents / 100) : ""),
    }));
    setNotice("Template filled from the project. Edit anything you want before adding the draft.");
  }

  async function copyLink(token: string) {
    const url = `${window.location.origin}/sign/${token}`;
    try {
      await navigator.clipboard.writeText(url);
      setLinkCopied(token);
      setTimeout(() => setLinkCopied((cur) => (cur === token ? null : cur)), 2000);
    } catch {
      setError(`Copy failed. Here is the link: ${url}`);
    }
  }

  if (projects === null) return <Loader />;
  const sel = projects.find((p) => p.id === selected) || null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <SectionTitle>Projects</SectionTitle>
        <button className={btn} onClick={() => setShowNew(!showNew)}>
          {showNew ? "Cancel" : "+ New Project"}
        </button>
      </div>
      {error && <p className="text-[12px] text-red-400">{error}</p>}
      {notice && <p className="text-[12px] text-[#6fcf73] border border-[#2e7d32]/40 bg-[#2e7d32]/10 px-3 py-2">{notice}</p>}

      {showNew && (
        <form onSubmit={createProject} className="bg-white/5 border border-white/10 p-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div><label className={labelCls}>Client name *</label><input required className={inputCls} value={form.client_name} onChange={(e) => setForm({ ...form, client_name: e.target.value })} /></div>
          <div><label className={labelCls}>Email</label><input type="email" className={inputCls} value={form.client_email} onChange={(e) => setForm({ ...form, client_email: e.target.value })} /></div>
          <div><label className={labelCls}>Phone</label><input className={inputCls} value={form.client_phone} onChange={(e) => setForm({ ...form, client_phone: e.target.value })} /></div>
          <div><label className={labelCls}>Package</label>
            <select className={inputCls} value={form.package_type} onChange={(e) => setForm({ ...form, package_type: e.target.value })}>
              <option value="one_off">One-off</option><option value="retainer">Retainer</option>
            </select></div>
          <div className="sm:col-span-2"><label className={labelCls}>Scope</label><input className={inputCls} value={form.scope} onChange={(e) => setForm({ ...form, scope: e.target.value })} /></div>
          <div><label className={labelCls}>Shoot date</label><input type="date" className={inputCls} value={form.shoot_date} onChange={(e) => setForm({ ...form, shoot_date: e.target.value })} /></div>
          <div><label className={labelCls}>Location</label><input className={inputCls} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></div>
          <div><label className={labelCls}>Price ($)</label><input className={inputCls} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></div>
          <div className="sm:col-span-2"><label className={labelCls}>Source</label><input className={inputCls} placeholder="instagram, site_contact_form, referral..." value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} /></div>
          <div className="sm:col-span-3"><label className={labelCls}>Notes</label><textarea className={inputCls} rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
          <div className="sm:col-span-3"><button disabled={busy} className="px-4 py-2 bg-[#DF3131] text-white text-[11px] font-bold tracking-[0.1em] uppercase disabled:opacity-50">{busy ? "Saving..." : "Create Project"}</button></div>
        </form>
      )}

      {projects.length === 0 ? <Empty>No projects yet. Create one to start tracking a deal.</Empty> : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white/5 border border-white/10 divide-y divide-white/10 max-h-[520px] overflow-auto">
            {projects.map((p) => (
              <button key={p.id} onClick={() => select(p.id)}
                className={`w-full text-left p-4 transition-colors ${selected === p.id ? "bg-[#DF3131]/15" : "hover:bg-white/5"}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[14px] font-bold">{p.client_name}</span>
                  <span className="text-[10px] uppercase tracking-[0.12em] text-white/50">{p.status}</span>
                </div>
                <div className="text-[11px] text-white/50 mt-1">
                  {p.package_type} · {money(p.agreed_price_cents)} · deposit: {p.deposit_status}
                  {p.shoot_date ? ` · ${p.shoot_date}` : ""}
                </div>
              </button>
            ))}
          </div>

          <div className="bg-white/5 border border-white/10 p-5">
            {!sel ? <Empty>Select a project</Empty> : (
              <div className="space-y-5">
                <div>
                  <h3 className="text-[18px] font-heading font-bold">{sel.client_name}</h3>
                  <p className="text-[12px] text-white/50">{sel.client_email || "no email"} · {sel.client_phone || "no phone"} · source: {sel.source || "-"}</p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div><label className={labelCls}>Status</label>
                    <select className={inputCls} value={sel.status} onChange={(e) => patchProject(sel.id, { status: e.target.value })}>
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select></div>
                  <div><label className={labelCls}>Package</label>
                    <select className={inputCls} value={sel.package_type} onChange={(e) => patchProject(sel.id, { package_type: e.target.value })}>
                      <option value="one_off">One-off</option><option value="retainer">Retainer</option>
                    </select></div>
                  <div><label className={labelCls}>Deposit</label>
                    <select className={inputCls} value={sel.deposit_status} onChange={(e) => patchProject(sel.id, { deposit_status: e.target.value })}>
                      <option value="none">none</option><option value="requested">requested</option><option value="received">received</option>
                    </select></div>
                  <div><label className={labelCls}>Price</label><p className="text-[15px] font-bold">{money(sel.agreed_price_cents)}</p></div>
                </div>
                {(sel.scope || sel.location || sel.notes) && (
                  <p className="text-[12px] text-white/60">
                    {sel.scope && <>Scope: {sel.scope}. </>}
                    {sel.location && <>Location: {sel.location}. </>}
                    {sel.notes && <>{sel.notes}</>}
                  </p>
                )}

                <div>
                  <SectionTitle>Documents</SectionTitle>
                  <div className="space-y-2 mt-2">
                    {docs.length === 0 && <Empty>No documents yet</Empty>}
                    {docs.map((d) => (
                      <div key={d.id} className="border border-white/10 p-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[13px] font-bold">{d.title}</span>
                          <span className="text-[10px] uppercase tracking-[0.12em] text-[#DF3131]">{d.doc_type} · {d.status}</span>
                        </div>
                        <p className="text-[11px] text-white/50 mt-1">
                          {money(d.amount_cents)}{d.due_date ? ` · due ${d.due_date}` : ""}
                        </p>
                        {d.doc_type === "client_intake" ? (
                          <div className="flex flex-wrap items-center gap-2 mt-2">
                            <span className="text-[10px] uppercase tracking-[0.1em] text-white/40">Internal checklist, not sent to client</span>
                            {d.status === "draft" && <button className={btn} onClick={() => moveDoc(d.id, "approved")}>Mark complete</button>}
                            {d.status !== "void" && <button className={btn} onClick={() => moveDoc(d.id, "void")}>Void</button>}
                          </div>
                        ) : (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {d.status === "draft" && <button className={btn} onClick={() => moveDoc(d.id, "pending_approval")}>Submit for approval</button>}
                          {d.status === "pending_approval" && <button className={btn} onClick={() => moveDoc(d.id, "approved")}>Approve</button>}
                          {d.status === "approved" && <button disabled={busy} className={btn} onClick={() => moveDoc(d.id, "sent")}>Send to client</button>}
                          {(d.status === "sent" || d.status === "approved") && <button className={btn} onClick={() => moveDoc(d.id, "signed")}>Mark signed manually</button>}
                          {(d.status === "sent" || d.status === "signed") && <button className={btn} onClick={() => moveDoc(d.id, "paid")}>Mark paid</button>}
                          {d.status !== "void" && d.status !== "paid" && <button className={btn} onClick={() => moveDoc(d.id, "void")}>Void</button>}
                        </div>
                        )}
                        {d.sign_token && (d.status === "sent" || d.status === "signed" || d.status === "paid") && (
                          <div className="mt-2 flex flex-wrap items-center gap-2 bg-black/20 border border-white/10 px-2.5 py-1.5">
                            <code className="text-[10px] text-white/60 break-all">/sign/{d.sign_token}</code>
                            <button className={btn} onClick={() => copyLink(d.sign_token as string)}>
                              {linkCopied === d.sign_token ? "Copied" : "Copy link"}
                            </button>
                          </div>
                        )}
                        {d.status === "signed" && (
                          <p className="text-[11px] text-white/60 mt-2">
                            Signed{ d.signer_name ? ` by ${d.signer_name}` : "" }{ d.signed_at ? ` on ${new Date(d.signed_at).toLocaleString()}` : "" }.
                          </p>
                        )}
                        {d.emailed_at && (
                          <p className="text-[10px] text-white/40 mt-1">Link emailed {new Date(d.emailed_at).toLocaleString()}</p>
                        )}
                      </div>
                    ))}
                  </div>

                  <form onSubmit={createDoc} className="mt-4 border border-white/10 p-4 space-y-3">
                    <p className="text-[12px] font-bold tracking-[0.1em] uppercase text-white/70">Add document (draft)</p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <select className={inputCls} value={newDoc.doc_type} onChange={(e) => setNewDoc({ ...newDoc, doc_type: e.target.value })}>
                        {DOC_TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                      </select>
                      <input required placeholder="Title" className={`${inputCls} sm:col-span-2`} value={newDoc.title} onChange={(e) => setNewDoc({ ...newDoc, title: e.target.value })} />
                      <input placeholder="Amount ($)" className={inputCls} value={newDoc.amount} onChange={(e) => setNewDoc({ ...newDoc, amount: e.target.value })} />
                      <input type="date" className={inputCls} value={newDoc.due} onChange={(e) => setNewDoc({ ...newDoc, due: e.target.value })} />
                    </div>
                    <textarea placeholder="Body / terms (optional). Use Fill template for a contract, model release, event waiver, invoice, or internal client intake checklist prefilled from this project." rows={7} className={inputCls} value={newDoc.body} onChange={(e) => setNewDoc({ ...newDoc, body: e.target.value })} />
                    <p className="text-[10px] text-white/40">Payment methods on invoices: {PAY_METHODS.join(", ")} (no Zelle). Approval is required before any send.</p>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" className={btn} onClick={fillTemplate}>Fill template</button>
                      <button disabled={busy} className="px-4 py-2 bg-[#DF3131] text-white text-[11px] font-bold tracking-[0.1em] uppercase disabled:opacity-50">{busy ? "Saving..." : "Add Document"}</button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
