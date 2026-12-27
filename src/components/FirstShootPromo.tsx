"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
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

  if (!show) return null;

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
    <div
      role="dialog"
      aria-label="New client offer"
      data-chat-avoid
      className="wyz-promo-in fixed inset-x-3 bottom-3 z-40 text-left sm:inset-x-auto sm:bottom-6 sm:left-6 sm:w-[360px] lg:w-[384px]"
    >
      <div className="relative overflow-hidden border border-white/10 bg-[#111] text-white shadow-[0_24px_60px_-20px_rgba(0,0,0,0.7)]">
        <div className="h-[3px] w-full bg-[#DF3131]" />
        <div className="p-3.5 sm:p-5">
          <div className="mb-2 sm:mb-3 flex items-start justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <Image
                src="/wyz-crown-square.png"
                alt=""
                width={22}
                height={22}
                className="h-[22px] w-[22px] shrink-0 object-contain"
              />
              <span className="truncate font-heading text-[10px] font-bold uppercase tracking-[0.22em] text-white/60">
                WYZ Design
              </span>
            </div>
            <button
              type="button"
              onClick={dismiss}
              aria-label="Dismiss offer"
              className="-mr-2 -mt-2 flex h-11 w-11 shrink-0 items-center justify-center text-white/55 transition-colors hover:text-white"
            >
              <FiX className="h-4 w-4" />
            </button>
          </div>

          <p className="mb-1 font-heading text-[10px] font-bold uppercase tracking-[0.24em] text-[#FF6B6B] sm:mb-1.5">
            New Client Offer
          </p>
          <p className="mb-1.5 font-heading text-[20px] font-black uppercase leading-[0.92] tracking-[0.02em] sm:mb-2 sm:text-[26px]">
            50% Off Your
            <br />
            First Shoot
          </p>
          <p className="mb-3 text-[12px] leading-snug text-white/65 sm:mb-4 sm:text-[13px]">
            New clients get half off their first session. Apply the code at checkout.
          </p>

          <div className="flex flex-col gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={copyCode}
              aria-label={`Copy promo code ${PROMO_CODE}`}
              className="group flex w-full items-center justify-between gap-3 border border-dashed border-white/25 bg-white/[0.04] px-3.5 py-2.5 text-left transition-colors hover:border-[#FF6B6B]/60 sm:py-3"
            >
              <span className="font-mono text-[14px] font-bold tracking-[0.08em] text-white sm:text-[15px]">
                {PROMO_CODE}
              </span>
              <span className="font-heading text-[10px] font-bold uppercase tracking-[0.16em] text-[#FF6B6B]">
                {copied ? "Copied" : "Copy"}
              </span>
            </button>
            <Link
              href="/booking?promo=FIRSTSHOOT50"
              onClick={dismiss}
              className="flex w-full items-center justify-center gap-2 bg-[#DF3131] px-4 py-3 font-heading text-[12px] font-bold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#B82020] sm:py-3.5"
            >
              Book a session <FiArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
