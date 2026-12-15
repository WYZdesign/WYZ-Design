"use client";

// One-time first-login tour (pass10 flagged gap, built 2026-12-12).
// Shows once per account (localStorage key per email) on the account page:
// 4 short steps covering Zeal rewards, booking/orders, gift cards, referrals.
// Dismissible at any point (Skip, Done, Escape); never shown signed-out.

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { FiStar, FiCamera, FiGift, FiX } from "@/components/icons/wyz-icons";

const STEPS = [
  {
    icon: FiStar,
    title: "Welcome to WYZ Design",
    body: "Your account is your home base: bookings, orders, rewards, and your profile all live here. This quick tour takes 30 seconds.",
    href: "/loyalty",
    linkLabel: "See Rewards",
  },
  {
    icon: FiStar,
    title: "Earn Zeal",
    body: "Zeal is our loyalty currency. You earn it for daily visits, purchases, and community activity, and it unlocks tiers and perks over time.",
    href: "/loyalty",
    linkLabel: "How Zeal works",
  },
  {
    icon: FiCamera,
    title: "Book and order",
    body: "Book a shoot or a consultation from the booking calendar, and track merch orders under your account. Everything you start lands here.",
    href: "/booking",
    linkLabel: "Book a service",
  },
  {
    icon: FiGift,
    title: "Gift cards and referrals",
    body: "Send a WYZ gift card to someone (valid 24 months), and share your referral code to earn commission when friends book or buy.",
    href: "/loyalty#gift-card",
    linkLabel: "Gift cards",
  },
];

function storageKey(email: string) {
  return `wyz-first-tour-seen-v1:${email.toLowerCase()}`;
}

export default function FirstLoginTour() {
  const { status, data: session } = useSession();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const email = session?.user?.email ?? "";

  useEffect(() => {
    if (status !== "authenticated" || !email) return;
    try {
      if (!window.localStorage.getItem(storageKey(email))) setOpen(true);
    } catch {
      /* storage unavailable: stay closed rather than nag every load */
    }
  }, [status, email]);

  const dismiss = () => {
    try {
      if (email) window.localStorage.setItem(storageKey(email), "1");
    } catch { /* ignore */ }
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") dismiss(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, email]);

  if (!open) return null;

  const current = STEPS[step];
  const Icon = current.icon;
  const last = step === STEPS.length - 1;

  return (
    <div className="fixed inset-0 z-[130] flex items-center justify-center bg-black/60 px-4" role="dialog" aria-modal="true" aria-label="Welcome tour">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#252528] border border-[#E2E2E2] dark:border-[#444] p-6 sm:p-8 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="w-12 h-12 rounded-full bg-[#DF3131] flex items-center justify-center shrink-0">
            <Icon className="w-6 h-6 text-white" />
          </div>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Close tour"
            className="min-w-[44px] min-h-[44px] -mr-2 -mt-2 flex items-center justify-center rounded-full text-[#666] dark:text-white/60 hover:text-[#DF3131] transition-colors"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>
        <p className="mt-4 text-[11px] font-bold tracking-[0.25em] uppercase text-[#DF3131]">
          Step {step + 1} of {STEPS.length}
        </p>
        <h2 className="mt-2 font-heading text-2xl font-black text-[#333] dark:text-[#e0e0e0]">{current.title}</h2>
        <p className="mt-3 text-[15px] leading-relaxed text-[#555] dark:text-white/70">{current.body}</p>
        <Link
          href={current.href}
          onClick={dismiss}
          className="inline-flex items-center gap-2 mt-4 text-[13px] font-bold tracking-[0.08em] uppercase text-[#DF3131] hover:underline"
        >
          {current.linkLabel}
        </Link>
        <div className="mt-6 flex items-center justify-between gap-3">
          <div className="flex gap-1.5" aria-hidden="true">
            {STEPS.map((_, i) => (
              <span key={i} className={`h-2 w-2 rounded-full ${i === step ? "bg-[#DF3131]" : "bg-[#E2E2E2] dark:bg-[#444]"}`} />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={dismiss}
              className="min-h-[44px] px-4 text-[13px] font-bold tracking-[0.08em] uppercase text-[#666] dark:text-white/60 hover:text-[#333] dark:hover:text-white transition-colors"
            >
              Skip tour
            </button>
            {step > 0 && (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="min-h-[44px] px-4 border-2 border-[#333] dark:border-white/40 text-[#333] dark:text-white text-[13px] font-bold tracking-[0.08em] uppercase transition-colors"
              >
                Back
              </button>
            )}
            <button
              type="button"
              onClick={() => (last ? dismiss() : setStep(step + 1))}
              className="min-h-[44px] px-5 bg-[#DF3131] text-white text-[13px] font-bold tracking-[0.08em] uppercase hover:bg-[#B82020] transition-colors"
            >
              {last ? "Done" : "Next"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
