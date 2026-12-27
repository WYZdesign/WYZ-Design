"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FiX } from "@/components/icons/wyz-icons";

const STORAGE_KEY = "wyz-firstshoot50-dismissed";

/**
 * Small, non-blocking FIRSTSHOOT50 notification card shown on the home page
 * and the photography page. Appears once per session (sessionStorage), sits
 * bottom-left so it never covers the nav, hero CTAs, or chat widget, and
 * never dims or blocks the page behind it.
 */
export default function FirstShootPromo() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(STORAGE_KEY)) return;
    } catch {
      // ignore storage errors
    }
    const t = window.setTimeout(() => setShow(true), 1200);
    return () => window.clearTimeout(t);
  }, []);

  if (!show) return null;

  const dismiss = () => {
    setShow(false);
    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // ignore storage errors
    }
  };

  return (
    <div
      role="dialog"
      aria-label="New client offer"
      data-chat-avoid
      className="fixed bottom-4 left-4 z-40 w-[min(calc(100vw-2rem),310px)] rounded-xl border border-black/10 dark:border-white/15 bg-white dark:bg-[#1C1C1E] p-4 pr-9 text-left shadow-2xl"
    >
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss offer"
        className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full text-[#666] hover:text-[#111] dark:text-white/60 dark:hover:text-white"
      >
        <FiX className="w-3.5 h-3.5" />
      </button>
      <p className="text-[10px] font-heading font-bold tracking-[0.2em] uppercase text-[#DF3131] mb-1">New clients</p>
      <p className="font-heading font-black uppercase text-[15px] leading-tight text-[#111] dark:text-white mb-1">
        50% off your first shoot
      </p>
      <p className="text-[12px] text-[#666] dark:text-white/70 leading-snug mb-3">
        Use code <span className="font-bold text-[#DF3131]">FIRSTSHOOT50</span> at checkout.
      </p>
      <Link
        href="/booking?promo=FIRSTSHOOT50"
        onClick={dismiss}
        className="inline-block bg-[#DF3131] text-white px-4 py-2 font-heading font-bold tracking-[0.1em] uppercase text-[11px] hover:bg-[#B82020] transition-colors"
      >
        Book a session
      </Link>
    </div>
  );
}
