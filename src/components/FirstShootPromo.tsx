"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { FiArrowRight, FiX } from "@/components/icons/wyz-icons";

const STORAGE_KEY = "wyz-firstshoot50-dismissed";
const CONSENT_KEY = "wyz_cookie_consent";
const PROMO_CODE = "FIRSTSHOOT50";

/**
 * Small, non-blocking FIRSTSHOOT50 offer card shown on the home page and the
 * photography page. Built to the site's own standard: dark surface, sharp
 * corners, Montserrat display type, red accent bar, mono code block and a
 * full-width red CTA.
 *
 * - Bottom-left card on tablet/desktop, full-width bottom card on phones
 *   (narrow-mobile safe down to 320px).
 * - Waits for the cookie banner choice before appearing so the two never
 *   overlap, and sits inside the chat bubble's avoid footprint (data-chat-avoid)
 *   so the chat bubble hides while it is open.
 * - Once per session (sessionStorage), dismissible, no backdrop.
 */
export default function FirstShootPromo() {
  const [show, setShow] = useState(false);
  const [copied, setCopied] = useState(false);
  const [consented, setConsented] = useState(false);

  // Cookie consent gate: never overlap the cookie banner.
  useEffect(() => {
    let dismissed = false;
    try {
      dismissed = !!sessionStorage.getItem(STORAGE_KEY);
    } catch {
      dismissed = false;
    }
    if (dismissed) return;

    let hasConsent = false;
    try {
      hasConsent = !!localStorage.getItem(CONSENT_KEY);
    } catch {
      hasConsent = false;
    }
    if (hasConsent) {
      setConsented(true);
      return;
    }
    const onConsent = () => setConsented(true);
    window.addEventListener("wyz:consent-changed", onConsent);
    return () => window.removeEventListener("wyz:consent-changed", onConsent);
  }, []);

  // Wait until the page has actually finished loading AND the splash / page
  // loading gate has fully lifted, then hold a beat more so the toast slides
  // in after the page's own reveal instead of already sitting there.
  useEffect(() => {
    if (!consented) return;
    let cancelled = false;
    let timer: number | undefined;
    const check = () => {
      if (cancelled) return;
      const loadDone = document.readyState === "complete";
      const overlay = document.querySelector("[data-splash-overlay], [data-page-load-gate]");
      if (loadDone && !overlay) {
        timer = window.setTimeout(() => {
          if (!cancelled) setShow(true);
        }, 650);
        return;
      }
      timer = window.setTimeout(check, 180);
    };
    check();
    return () => {
      cancelled = true;
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [consented]);

  useEffect(() => {
    if (!show) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShow(false);
        try {
          sessionStorage.setItem(STORAGE_KEY, "1");
        } catch {
          // ignore storage errors
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [show]);

  const dismiss = () => {
    setShow(false);
    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // ignore storage errors
    }
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(PROMO_CODE);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard unavailable; the code is visible to type
    }
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="firstshoot-promo"
          role="dialog"
          aria-label="New client offer"
          data-chat-avoid
          initial={{ opacity: 0, x: -28, y: 36 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          style={{ willChange: "transform, opacity" }}
          className="fixed bottom-0 left-0 z-40 w-[90vw] max-w-[336px] text-left sm:w-[322px] lg:w-[336px]"
        >
          <div className="relative overflow-hidden border-r border-t border-white/10 bg-[#111] text-white shadow-[0_-18px_46px_-18px_rgba(0,0,0,0.75)] sm:rounded-tr-md">
            <div className="h-[2px] w-full bg-[#DF3131]" />
            <div className="p-2.5 sm:p-3">
              <div className="mb-1 flex items-start justify-between gap-1.5">
                <div className="flex min-w-0 items-center gap-1.5">
                  <Image
                    src="/wyz-crown-square.png"
                    alt=""
                    width={18}
                    height={18}
                    className="h-[18px] w-[18px] shrink-0 object-contain"
                  />
                  <span className="truncate font-heading text-[9px] font-bold uppercase tracking-[0.2em] text-white/60">
                    WYZ Design
                  </span>
                </div>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); dismiss(); }}
                  aria-label="Dismiss offer"
                  className="-mr-1 -mt-1 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors hover:border-white/50 hover:bg-white/20 active:scale-95"
                >
                  <FiX className="h-5 w-5" />
                </button>
              </div>

              <p className="mb-0.5 font-heading text-[9px] font-bold uppercase tracking-[0.22em] text-[#FF6B6B]">
                New Client Offer
              </p>
              <p className="mb-1 font-heading text-[18px] font-black uppercase leading-[0.94] tracking-[0.02em] sm:text-[20px]">
                50% Off Your First Shoot
              </p>
              <p className="mb-2 text-[11px] leading-snug text-white/65">
                New clients get half off their first session. Apply the code at checkout.
              </p>

              <div className="flex flex-col gap-1.5">
                <button
                  type="button"
                  onClick={copyCode}
                  aria-label={`Copy promo code ${PROMO_CODE}`}
                  className="group flex w-full items-center justify-between gap-2 border border-dashed border-white/25 bg-white/[0.04] px-2.5 py-1.5 text-left transition-colors hover:border-[#FF6B6B]/60"
                >
                  <span className="font-mono text-[12px] font-bold tracking-[0.08em] text-white sm:text-[13px]">
                    {PROMO_CODE}
                  </span>
                  <span className="font-heading text-[9px] font-bold uppercase tracking-[0.14em] text-[#FF6B6B]">
                    {copied ? "Copied" : "Copy"}
                  </span>
                </button>
                <Link
                  href="/booking?promo=FIRSTSHOOT50"
                  onClick={dismiss}
                  className="flex w-full items-center justify-center gap-1.5 bg-[#DF3131] px-3 py-2 font-heading text-[11px] font-bold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#B82020]"
                >
                  Book a session <FiArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
