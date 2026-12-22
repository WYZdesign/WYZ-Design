"use client";

import { useState } from "react";
import type { SignDocType } from "@/lib/signing";

type Props = {
  token: string;
  docType: SignDocType;
  title: string;
  defaultEmail?: string;
};

export default function SignForm({ token, docType, title, defaultEmail }: Props) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState(defaultEmail || "");
  const [dob, setDob] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [confirm18, setConfirm18] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ signed_at: string; signer_name: string } | null>(null);

  const isRelease = docType === "model_release";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 2) { setError("Type your full legal name to sign."); return; }
    if (!agreed) { setError("Check the box to agree to sign electronically."); return; }
    if (isRelease && !confirm18) { setError("Confirm you are 18 or older to sign a model release."); return; }
    if (isRelease && !dob) { setError("Enter your date of birth."); return; }
    setBusy(true);
    try {
      const res = await fetch(`/api/sign/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          signer_name: name,
          signer_email: email,
          signer_dob: isRelease ? dob : undefined,
          agreed,
          confirm_18: isRelease ? confirm18 : undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not record the signature. Please try again.");
        return;
      }
      setDone({ signed_at: data.document?.signed_at || new Date().toISOString(), signer_name: data.document?.signer_name || name });
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    const when = new Date(done.signed_at).toLocaleString("en-US", { dateStyle: "long", timeStyle: "short" });
    return (
      <div className="bg-white dark:bg-[#1a1a1a] border border-[#E2E2E2] dark:border-white/10 p-6 sm:p-8 text-center">
        <p className="text-[#DF3131] font-heading font-bold tracking-[0.2em] uppercase text-[11px] mb-3">Signed</p>
        <h2 className="font-heading font-black uppercase tracking-[0.06em] text-[#333] dark:text-white text-[1.25rem] sm:text-[1.5rem] mb-3">
          Thank you
        </h2>
        <p className="text-[14px] text-[#555] dark:text-white/70 leading-relaxed max-w-md mx-auto">
          {done.signer_name} signed <strong>{title}</strong> on {when}. A signed PDF copy is on its way to your email.
          If you don&apos;t see it in a few minutes, check spam or reply to the email we sent you.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="bg-white dark:bg-[#1a1a1a] border border-[#E2E2E2] dark:border-white/10 p-6 sm:p-8 space-y-5">
      <div>
        <h2 className="font-heading font-black uppercase tracking-[0.08em] text-[#333] dark:text-white text-[1.1rem] sm:text-[1.25rem] mb-1">
          Sign this document
        </h2>
        <p className="text-[13px] text-[#666] dark:text-white/60 leading-relaxed">
          Type your full legal name below. That typed name, the time, and your IP address are recorded as your electronic signature under the E-SIGN Act.
        </p>
      </div>

      <div>
        <label htmlFor="sign-name" className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#555] dark:text-white/70 mb-1">
          Full legal name
        </label>
        <input
          id="sign-name"
          required
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full border border-[#ccc] dark:border-white/20 bg-white dark:bg-[#111] px-3 py-3 text-[15px] text-[#222] dark:text-white focus:border-[#DF3131] focus:outline-none"
          placeholder="Your full legal name"
        />
      </div>

      <div>
        <label htmlFor="sign-email" className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#555] dark:text-white/70 mb-1">
          Email address
        </label>
        <input
          id="sign-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border border-[#ccc] dark:border-white/20 bg-white dark:bg-[#111] px-3 py-3 text-[15px] text-[#222] dark:text-white focus:border-[#DF3131] focus:outline-none"
          placeholder="you@example.com"
        />
        <p className="text-[12px] text-[#777] dark:text-white/50 mt-1">Your signed PDF copy goes here.</p>
      </div>

      {isRelease && (
        <div>
          <label htmlFor="sign-dob" className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#555] dark:text-white/70 mb-1">
            Date of birth
          </label>
          <input
            id="sign-dob"
            type="date"
            required
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            className="w-full border border-[#ccc] dark:border-white/20 bg-white dark:bg-[#111] px-3 py-3 text-[15px] text-[#222] dark:text-white focus:border-[#DF3131] focus:outline-none"
          />
        </div>
      )}

      <div className="space-y-3 border-t border-[#E2E2E2] dark:border-white/10 pt-4">
        <label className="flex items-start gap-3 text-[13px] text-[#444] dark:text-white/75 leading-relaxed cursor-pointer">
          <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-1 h-4 w-4 accent-[#DF3131]" />
          <span>I agree to sign this document electronically and confirm the information above is accurate.</span>
        </label>
        {isRelease && (
          <label className="flex items-start gap-3 text-[13px] text-[#444] dark:text-white/75 leading-relaxed cursor-pointer">
            <input type="checkbox" checked={confirm18} onChange={(e) => setConfirm18(e.target.checked)} className="mt-1 h-4 w-4 accent-[#DF3131]" />
            <span>I confirm I am 18 years of age or older.</span>
          </label>
        )}
      </div>

      {error && (
        <p role="alert" className="text-[13px] text-[#B82020] dark:text-[#ff8a8a] bg-[#DF3131]/10 border border-[#DF3131]/30 px-3 py-2">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="w-full bg-[#DF3131] text-white px-6 py-3.5 font-heading font-bold tracking-[0.12em] uppercase text-[13px] hover:bg-[#B82020] transition-colors disabled:opacity-50"
      >
        {busy ? "Signing..." : "Sign Document"}
      </button>
    </form>
  );
}
