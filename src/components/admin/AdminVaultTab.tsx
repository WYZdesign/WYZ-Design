"use client";

import { useCallback, useEffect, useState } from "react";
import { SectionTitle, Empty, Loader } from "@/components/admin/AdminShared";
import { VAULT_PAYMENT_RAILS, formatVaultPrice, vaultPaymentLabel, type VaultDrop, type VaultRequest } from "@/lib/vault";

const inputCls = "w-full bg-white/5 border border-white/10 px-3 py-2 text-[13px] text-white placeholder-white/30 focus:border-[#DF3131] outline-none";
const labelCls = "block text-[10px] text-white/50 font-bold tracking-[0.1em] uppercase mb-1";
const btn = "px-3 py-1.5 text-[11px] font-bold tracking-[0.08em] uppercase border border-white/20 hover:border-[#DF3131] hover:text-[#DF3131] transition-colors disabled:opacity-50";

function DropCard({ drop, onSave, busy }: { drop: VaultDrop; onSave: (id: string, patch: Record<string, unknown>) => Promise<void>; busy: boolean }) {
  const [status, setStatus] = useState(drop.status);
  const [deliveryUrl, setDeliveryUrl] = useState(drop.delivery_url || "");
  const dirty = status !== drop.status || deliveryUrl !== (drop.delivery_url || "");
  return (
    <div className="border border-white/10 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <span className="text-[14px] font-bold">{drop.title}</span>
        <span className="text-[10px] uppercase tracking-[0.12em] text-[#DF3131]">{formatVaultPrice(drop.price_cents)}</span>
      </div>
      {drop.description && <p className="text-[12px] text-white/55 whitespace-pre-wrap mb-3">{drop.description}</p>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-2">
        <div>
          <label className={labelCls}>Status</label>
          <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value as VaultDrop["status"])}>
            <option value="draft">draft</option>
            <option value="active">active</option>
            <option value="archived">archived</option>
          </select>
        </div>
        <div>
          <label className={labelCls}>Delivery URL (Google Drive folder link or private link)</label>
          <input className={inputCls} placeholder="https://drive.google.com/..." value={deliveryUrl} onChange={(e) => setDeliveryUrl(e.target.value)} />
        </div>
      </div>
      {drop.payment_note && <p className="text-[11px] text-white/45 whitespace-pre-wrap mb-2">Payment note: {drop.payment_note}</p>}
      {dirty && (
        <button disabled={busy} className={btn} onClick={() => onSave(drop.id, { status, delivery_url: deliveryUrl.trim() || null })}>
          Save changes
        </button>
      )}
    </div>
  );
}

export function VaultTab() {
  const [drops, setDrops] = useState<VaultDrop[] | null>(null);
  const [requests, setRequests] = useState<VaultRequest[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({
    title: "", description: "", price: "", payment_note: "", delivery_url: "", status: "draft",
  });

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/admin/vault");
      const d = await r.json();
      if (!r.ok) { setError(d.error || "Failed to load vault"); setDrops([]); setRequests([]); return; }
      setDrops(d.drops || []);
      setRequests(d.requests || []);
      setError(null);
    } catch {
      setError("Network error loading vault");
      setDrops([]);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function createDrop(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) return;
    setBusy(true); setError(null); setNotice(null);
    const cents = form.price ? Math.round(parseFloat(form.price) * 100) : null;
    const r = await fetch("/api/admin/vault", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.title, description: form.description, price_cents: Number.isFinite(cents as number) ? cents : null,
        payment_note: form.payment_note, delivery_url: form.delivery_url, status: form.status,
      }),
    });
    const d = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) { setError(d.error || "Create failed"); return; }
    setShowNew(false);
    setForm({ title: "", description: "", price: "", payment_note: "", delivery_url: "", status: "draft" });
    setNotice("Drop created.");
    await load();
  }

  async function patchDrop(id: string, patch: Record<string, unknown>) {
    setBusy(true); setError(null);
    const r = await fetch("/api/admin/vault", {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "drop", id, ...patch }),
    });
    const d = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) setError(d.error || "Save failed");
    else setNotice("Drop saved.");
    await load();
  }

  async function patchRequest(id: string, status: string) {
    setBusy(true); setError(null); setNotice(null);
    const r = await fetch("/api/admin/vault", {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "request", id, status }),
    });
    const d = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) { setError(d.error || "Update failed"); await load(); return; }
    if (status === "confirmed") {
      setNotice(d.email_sent ? "Payment confirmed and private access link emailed to the client." : "Payment confirmed. Email did not send; copy the access link from the request card.");
    }
    await load();
  }

  async function copyText(text: string) {
    try { await navigator.clipboard.writeText(text); setNotice("Copied."); } catch { setError(`Copy failed: ${text}`); }
  }

  if (drops === null) return <Loader />;
  const dropName = (id: string) => drops.find((d) => d.id === id)?.title || id;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <SectionTitle>Vault (18+ double-gated delivery)</SectionTitle>
        <button className={btn} onClick={() => setShowNew(!showNew)}>{showNew ? "Cancel" : "+ New Drop"}</button>
      </div>
      <p className="text-[12px] text-white/50 leading-relaxed">
        The age gate and payment gate live here on wyzdesign.com. Delivery URLs can point to a partitioned Google Drive folder or another private link, so nothing explicit is hosted on the site. Confirming a request emails the client their private age-gated access link.
      </p>
      {error && <p className="text-[12px] text-red-400">{error}</p>}
      {notice && <p className="text-[12px] text-[#6fcf73] border border-[#2e7d32]/40 bg-[#2e7d32]/10 px-3 py-2">{notice}</p>}

      {showNew && (
        <form onSubmit={createDrop} className="bg-white/5 border border-white/10 p-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div><label className={labelCls}>Title *</label><input required className={inputCls} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
          <div><label className={labelCls}>Price ($)</label><input className={inputCls} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></div>
          <div><label className={labelCls}>Status</label>
            <select className={inputCls} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="draft">draft</option><option value="active">active</option><option value="archived">archived</option>
            </select>
          </div>
          <div><label className={labelCls}>Delivery URL (Google Drive folder link or private link, optional until ready)</label><input className={inputCls} placeholder="https://drive.google.com/..." value={form.delivery_url} onChange={(e) => setForm({ ...form, delivery_url: e.target.value })} /></div>
          <div className="sm:col-span-2"><label className={labelCls}>Description</label><textarea rows={2} className={inputCls} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div className="sm:col-span-2"><label className={labelCls}>Payment note (shown on the request form, optional)</label><textarea rows={2} className={inputCls} value={form.payment_note} onChange={(e) => setForm({ ...form, payment_note: e.target.value })} /></div>
          <div className="sm:col-span-2"><button disabled={busy} className="px-4 py-2 bg-[#DF3131] text-white text-[11px] font-bold tracking-[0.1em] uppercase disabled:opacity-50">{busy ? "Saving..." : "Create Drop"}</button></div>
        </form>
      )}

      <div>
        <SectionTitle>Drops</SectionTitle>
        {drops.length === 0 ? <Empty>No vault drops yet. Create one once the storage link is ready.</Empty> : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mt-2">
            {drops.map((d) => <DropCard key={d.id} drop={d} onSave={patchDrop} busy={busy} />)}
          </div>
        )}
      </div>

      <div>
        <SectionTitle>Access requests</SectionTitle>
        {requests.length === 0 ? <Empty>No access requests yet.</Empty> : (
          <div className="space-y-2 mt-2">
            {requests.map((r) => (
              <div key={r.id} className="border border-white/10 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[13px] font-bold">{r.client_name} <span className="font-normal text-white/50">&lt;{r.client_email}&gt;</span></span>
                  <span className="text-[10px] uppercase tracking-[0.12em] text-[#DF3131]">{r.status}</span>
                </div>
                <p className="text-[11px] text-white/50 mt-1">
                  Drop: {dropName(r.drop_id)} · Payment: {vaultPaymentLabel(r.payment_method)} · Request: {r.id}
                </p>
                {r.note && <p className="text-[11px] text-white/55 mt-1 whitespace-pre-wrap">Note: {r.note}</p>}
                <div className="flex flex-wrap gap-2 mt-2">
                  {r.status === "pending" && <button disabled={busy} className={btn} onClick={() => patchRequest(r.id, "confirmed")}>Confirm payment + email link</button>}
                  {r.status === "pending" && <button disabled={busy} className={btn} onClick={() => patchRequest(r.id, "declined")}>Decline</button>}
                  {r.status === "confirmed" && <button disabled={busy} className={btn} onClick={() => patchRequest(r.id, "fulfilled")}>Mark fulfilled</button>}
                  {r.status === "confirmed" && r.access_token && (
                    <button className={btn} onClick={() => copyText(`${window.location.origin}/vault/access/${r.access_token}`)}>Copy access link</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
        <p className="text-[10px] text-white/40 mt-3">
          Payment rails: {VAULT_PAYMENT_RAILS.map((x) => x.label).join(", ")}. Confirm only after payment clears.
        </p>
      </div>
    </div>
  );
}
