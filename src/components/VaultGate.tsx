"use client";

import { useEffect, useState } from "react";
import { useNsfwSession } from "@/hooks/useNsfwSession";
import AgeGateModal from "@/components/AgeGateModal";
import { FiLock } from "@/components/icons/wyz-icons";
import { VAULT_PAYMENT_RAILS, formatVaultPrice, type VaultDrop } from "@/lib/vault";

function VaultLocked({ loading, onVerify, checking }: { loading: boolean; onVerify: () => void; checking?: boolean }) {
  return (
    <div className="max-w-xl mx-auto text-center border border-[#E2E2E2] dark:border-white/10 bg-[#F5F5F3] dark:bg-white/5 p-8 sm:p-12">
      <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-[#DF3131]/10 flex items-center justify-center text-[#DF3131]">
        <FiLock className="w-6 h-6" />
      </div>
      <p className="text-[#DF3131] text-[11px] font-bold tracking-[0.25em] uppercase mb-2">18+ Only</p>
      <h2 className="font-heading font-black text-[#333] dark:text-white text-[1.4rem] sm:text-[1.75rem] tracking-[0.06em] uppercase mb-3">
        The Vault
      </h2>
      <p className="text-[14px] text-[#666] dark:text-white/60 leading-relaxed mb-6">
        Private collections for verified adults. Confirm you are 18 or older to continue.
      </p>
      <button
        onClick={onVerify}
        disabled={loading || checking}
        className="inline-block bg-[#DF3131] text-white px-6 py-3 font-heading font-bold tracking-[0.12em] uppercase text-[12px] hover:bg-[#B82020] transition-colors disabled:opacity-50"
      >
        {checking ? "Checking..." : loading ? "Loading..." : "Verify age to enter"}
      </button>
    </div>
  );
}

export default function VaultGate() {
  const { loading, ageVerified, showModal, requestVerification, closeModal, onVerified } = useNsfwSession();
  const [drops, setDrops] = useState<VaultDrop[] | null>(null);
  const [dropsError, setDropsError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !ageVerified) requestVerification();
  }, [loading, ageVerified, requestVerification]);

  useEffect(() => {
    if (!ageVerified) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/vault/drops");
        const data = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (!res.ok) { setDropsError(data.error || "Could not load collections."); setDrops([]); return; }
        setDrops(data.drops || []);
        setDropsError(null);
      } catch {
        if (!cancelled) { setDropsError("Could not load collections."); setDrops([]); }
      }
    })();
    return () => { cancelled = true; };
  }, [ageVerified]);

  if (!ageVerified) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#111] pt-28 lg:pt-36 pb-20 px-5 sm:px-6">
        <VaultLocked loading={loading} onVerify={requestVerification} />
        <AgeGateModal open={showModal} onClose={closeModal} onVerified={onVerified} categoryLabel="The Vault" />
      </div>
    );
  }

  const selected = drops?.find((d) => d.id === selectedId) || null;

  return (
    <div className="min-h-screen bg-white dark:bg-[#111] pt-28 lg:pt-36 pb-20 px-5 sm:px-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <p className="text-[#DF3131] font-heading font-bold tracking-[0.25em] uppercase text-[11px] mb-2">18+ Verified</p>
          <h1 className="font-heading font-black uppercase tracking-[0.08em] text-[#333] dark:text-[#e0e0e0] text-[1.6rem] sm:text-[2.1rem] mb-3">
            The Vault
          </h1>
          <p className="text-[14px] text-[#666] dark:text-white/60 max-w-xl mx-auto leading-relaxed">
            Private collections. Pick a drop, send a request with the payment method you want to use, and once payment is confirmed you&apos;ll get a private access link by email.
          </p>
        </div>

        {dropsError && (
          <p className="text-center text-[13px] text-[#B82020] dark:text-[#ff8a8a] mb-6">{dropsError}</p>
        )}
        {drops === null ? (
          <p className="text-center text-[13px] text-[#666] dark:text-white/50 py-10">Loading collections...</p>
        ) : drops.length === 0 ? (
          <div className="text-center border border-[#E2E2E2] dark:border-white/10 p-8">
            <p className="text-[14px] text-[#666] dark:text-white/60">No drops are live right now. Check back soon.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {drops.map((d) => (
              <div key={d.id} className="border border-[#E2E2E2] dark:border-white/10 bg-white dark:bg-[#1a1a1a] p-5 flex flex-col">
                <h2 className="font-heading font-bold uppercase tracking-[0.08em] text-[#333] dark:text-white text-[1.05rem] mb-2">{d.title}</h2>
                <p className="text-[13px] text-[#666] dark:text-white/65 leading-relaxed whitespace-pre-wrap mb-3 flex-1">{d.description}</p>
                <p className="text-[#DF3131] font-heading font-black text-[1.1rem] mb-1">{formatVaultPrice(d.price_cents)}</p>
                {d.payment_note && <p className="text-[12px] text-[#777] dark:text-white/50 mb-3 whitespace-pre-wrap">{d.payment_note}</p>}
                <button
                  onClick={() => setSelectedId(d.id)}
                  className="mt-2 bg-[#DF3131] text-white px-4 py-2.5 font-heading font-bold tracking-[0.12em] uppercase text-[12px] hover:bg-[#B82020] transition-colors"
                >
                  Request access
                </button>
              </div>
            ))}
          </div>
        )}

        {selected && (
          <VaultRequestForm drop={selected} onClose={() => setSelectedId(null)} />
        )}
      </div>
      <AgeGateModal open={showModal} onClose={closeModal} onVerified={onVerified} categoryLabel="The Vault" />
    </div>
  );
}

function VaultRequestForm({ drop, onClose }: { drop: VaultDrop; onClose: () => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [method, setMethod] = useState<string>("venmo");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ request_id: string } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 2) { setError("Enter your name."); return; }
    setBusy(true);
    try {
      const res = await fetch("/api/vault/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ drop_id: drop.id, client_name: name, client_email: email, payment_method: method, note }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || "Could not send request."); return; }
      setDone({ request_id: data.request_id });
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[250] bg-black/80 flex items-center justify-center px-4 py-8 overflow-y-auto" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="bg-white dark:bg-[#1a1a1a] border border-[#E2E2E2] dark:border-white/10 max-w-md w-full p-6 sm:p-8 relative">
        <button onClick={onClose} className="absolute top-3 right-4 text-[#666] dark:text-white/50 hover:text-[#DF3131] text-xl" aria-label="Close">x</button>
        <p className="text-[#DF3131] text-[11px] font-bold tracking-[0.2em] uppercase mb-1">Access request</p>
        <h3 className="font-heading font-black uppercase tracking-[0.06em] text-[#333] dark:text-white text-[1.15rem] mb-4">{drop.title}</h3>

        {done ? (
          <div className="text-[14px] text-[#555] dark:text-white/70 leading-relaxed">
            <p className="font-bold text-[#333] dark:text-white mb-2">Request received.</p>
            <p>We&apos;ll email you payment details, then send your private access link once payment is confirmed. Reference: <span className="font-mono text-[12px]">{done.request_id}</span></p>
            <button onClick={onClose} className="mt-5 bg-[#333] dark:bg-white text-white dark:text-[#111] px-4 py-2.5 font-heading font-bold tracking-[0.1em] uppercase text-[12px]">Close</button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            {drop.payment_note && <p className="text-[12px] text-[#666] dark:text-white/60 whitespace-pre-wrap border border-[#E2E2E2] dark:border-white/10 p-3">{drop.payment_note}</p>}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#555] dark:text-white/70 mb-1">Name</label>
              <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full border border-[#ccc] dark:border-white/20 bg-white dark:bg-[#111] px-3 py-2.5 text-[14px] text-[#222] dark:text-white focus:border-[#DF3131] outline-none" />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#555] dark:text-white/70 mb-1">Email</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border border-[#ccc] dark:border-white/20 bg-white dark:bg-[#111] px-3 py-2.5 text-[14px] text-[#222] dark:text-white focus:border-[#DF3131] outline-none" />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#555] dark:text-white/70 mb-1">Payment method</label>
              <select value={method} onChange={(e) => setMethod(e.target.value)} className="w-full border border-[#ccc] dark:border-white/20 bg-white dark:bg-[#111] px-3 py-2.5 text-[14px] text-[#222] dark:text-white focus:border-[#DF3131] outline-none">
                {VAULT_PAYMENT_RAILS.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#555] dark:text-white/70 mb-1">Note (optional)</label>
              <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} className="w-full border border-[#ccc] dark:border-white/20 bg-white dark:bg-[#111] px-3 py-2.5 text-[14px] text-[#222] dark:text-white focus:border-[#DF3131] outline-none" />
            </div>
            {error && <p role="alert" className="text-[13px] text-[#B82020] dark:text-[#ff8a8a]">{error}</p>}
            <button type="submit" disabled={busy} className="w-full bg-[#DF3131] text-white px-5 py-3 font-heading font-bold tracking-[0.12em] uppercase text-[12px] hover:bg-[#B82020] transition-colors disabled:opacity-50">
              {busy ? "Sending..." : "Send request"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
