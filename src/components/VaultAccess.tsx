"use client";

import { useEffect, useState } from "react";
import { useNsfwSession } from "@/hooks/useNsfwSession";
import AgeGateModal from "@/components/AgeGateModal";
import { FiLock } from "@/components/icons/wyz-icons";

type AccessData = {
  drop: { title: string; description: string; price_cents: number | null; delivery_url: string };
  status: string;
};

export default function VaultAccess({ token }: { token: string }) {
  const { loading, ageVerified, showModal, requestVerification, closeModal, onVerified } = useNsfwSession();
  const [data, setData] = useState<AccessData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [resolving, setResolving] = useState(false);

  useEffect(() => {
    if (!loading && !ageVerified) requestVerification();
  }, [loading, ageVerified, requestVerification]);

  useEffect(() => {
    if (!ageVerified) return;
    let cancelled = false;
    setResolving(true);
    (async () => {
      try {
        const res = await fetch(`/api/vault/access/${token}`);
        const json = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (!res.ok) { setError(json.error || "This access link is not available."); setData(null); return; }
        setData(json as AccessData);
        setError(null);
      } catch {
        if (!cancelled) setError("Could not open this access link. Please try again.");
      } finally {
        if (!cancelled) setResolving(false);
      }
    })();
    return () => { cancelled = true; };
  }, [ageVerified, token]);

  return (
    <main className="min-h-screen bg-white dark:bg-[#111] pt-28 lg:pt-36 pb-20 px-5 sm:px-6">
      <div className="max-w-xl mx-auto">
        <div className="text-center mb-8">
          <p className="text-[#DF3131] font-heading font-bold tracking-[0.25em] uppercase text-[11px] mb-2">Private Delivery</p>
          <h1 className="font-heading font-black uppercase tracking-[0.08em] text-[#333] dark:text-[#e0e0e0] text-[1.5rem] sm:text-[2rem]">
            The Vault
          </h1>
        </div>

        {!ageVerified ? (
          <div className="text-center border border-[#E2E2E2] dark:border-white/10 bg-[#F5F5F3] dark:bg-white/5 p-8 sm:p-12">
            <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-[#DF3131]/10 flex items-center justify-center text-[#DF3131]">
              <FiLock className="w-6 h-6" />
            </div>
            <p className="text-[#DF3131] text-[11px] font-bold tracking-[0.25em] uppercase mb-2">18+ Only</p>
            <p className="text-[14px] text-[#666] dark:text-white/60 leading-relaxed mb-6">
              Verify you are 18 or older to open your private delivery.
            </p>
            <button onClick={requestVerification} disabled={loading} className="bg-[#DF3131] text-white px-6 py-3 font-heading font-bold tracking-[0.12em] uppercase text-[12px] hover:bg-[#B82020] transition-colors disabled:opacity-50">
              {loading ? "Checking..." : "Verify age to continue"}
            </button>
          </div>
        ) : resolving ? (
          <p className="text-center text-[13px] text-[#666] dark:text-white/50 py-10">Checking your access...</p>
        ) : error ? (
          <div className="text-center border border-[#E2E2E2] dark:border-white/10 p-8">
            <p className="text-[14px] text-[#555] dark:text-white/70 leading-relaxed mb-4">{error}</p>
            <p className="text-[12px] text-[#777] dark:text-white/50">Need help? Email <a href="mailto:info@wyzdesign.com" className="text-[#DF3131] underline">info@wyzdesign.com</a> or text (213) 399-9610.</p>
          </div>
        ) : data ? (
          <div className="border border-[#E2E2E2] dark:border-white/10 bg-white dark:bg-[#1a1a1a] p-6 sm:p-8">
            <h2 className="font-heading font-bold uppercase tracking-[0.08em] text-[#333] dark:text-white text-[1.2rem] mb-2">{data.drop.title}</h2>
            {data.drop.description && <p className="text-[13px] text-[#666] dark:text-white/65 leading-relaxed whitespace-pre-wrap mb-5">{data.drop.description}</p>}
            <a
              href={data.drop.delivery_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block w-full text-center bg-[#DF3131] text-white px-6 py-3.5 font-heading font-bold tracking-[0.12em] uppercase text-[13px] hover:bg-[#B82020] transition-colors"
            >
              Open private delivery
            </a>
            <p className="text-[12px] text-[#777] dark:text-white/50 mt-4 leading-relaxed">
              Your files open at your private delivery link (for example a shared Google Drive folder). Please don&apos;t share this link.
            </p>
          </div>
        ) : null}
      </div>
      <AgeGateModal open={showModal} onClose={closeModal} onVerified={onVerified} categoryLabel="The Vault" />
    </main>
  );
}
