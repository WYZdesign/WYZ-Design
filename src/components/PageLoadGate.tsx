"use client";

// 2026-12-24 (Claude): generic, reusable version of the readiness-gated
// reveal built for the home-page splash (HomeEntry.tsx) -- same underlying
// primitive (src/hooks/usePageReadiness.tsx), packaged so any other
// heavy/slow page can drop in the same "don't show it until it's actually
// ready" transition without re-deriving the gating logic.
//
// Usage on a page:
//
//   <ReadinessProvider>
//     <PageLoadGate label="Loading gallery...">
//       {/* page content. Any descendant that should hold the gate open
//           calls useRegisterReadiness("some-id", readyBoolean) */}
//     </PageLoadGate>
//   </ReadinessProvider>
//
// This is intentionally much simpler than the home page's version: no
// brand animation, just a short minimum display (so a fast/cached load
// doesn't flash a loader for one frame) plus a small spinner/progress
// indicator, and a failsafe so a page is never stuck waiting on a producer
// that fails to register or resolve. Pick failsafeMs per page based on how
// bad "reveal anyway, slightly incomplete" is there -- short for a page
// that degrades gracefully (a grid still fills in after reveal), longer
// only if showing it incomplete would actually be confusing.
import { useEffect, useState } from "react";
import { usePageReadiness } from "@/hooks/usePageReadiness";

const EXIT_MS = 350;

export default function PageLoadGate({
  children,
  label = "Loading",
  minMs = 200,
  failsafeMs = 6000,
}: {
  children: React.ReactNode;
  /** Small caption under the progress bar. */
  label?: string;
  /** Floor so a near-instant (cached) load doesn't flash the gate for one frame. */
  minMs?: number;
  /** Hard ceiling: reveal regardless of readiness once this elapses. */
  failsafeMs?: number;
}) {
  const [minElapsed, setMinElapsed] = useState(minMs <= 0);
  const [closing, setClosing] = useState(false);
  const [entered, setEntered] = useState(false);
  const { progress, allRegisteredReady } = usePageReadiness();

  useEffect(() => {
    if (minMs <= 0) return;
    const t = window.setTimeout(() => setMinElapsed(true), minMs);
    return () => window.clearTimeout(t);
  }, [minMs]);

  useEffect(() => {
    if (entered || closing) return;
    if (!minElapsed) return;
    if (!allRegisteredReady) return;
    setClosing(true);
    const t = window.setTimeout(() => setEntered(true), EXIT_MS);
    return () => window.clearTimeout(t);
  }, [entered, closing, minElapsed, allRegisteredReady]);

  // Hard failsafe: reveal even if readiness never arrives, so one producer
  // failing to resolve never traps the page behind the gate forever.
  useEffect(() => {
    if (entered) return;
    const t = window.setTimeout(() => {
      setClosing(true);
      window.setTimeout(() => setEntered(true), EXIT_MS);
    }, failsafeMs);
    return () => window.clearTimeout(t);
  }, [entered, failsafeMs]);

  return (
    <>
      {!entered && (
        <div
          className="fixed inset-0 z-[9998] bg-white dark:bg-[#1C1C1E] flex flex-col items-center justify-center gap-4"
          style={{ opacity: closing ? 0 : 1, transition: `opacity ${EXIT_MS}ms ease` }}
        >
          <div className="w-40 h-[3px] bg-black/10 dark:bg-white/15 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#DF3131] rounded-full transition-[width] duration-300 ease-out"
              style={{ width: `${Math.max(6, Math.round(progress * 100))}%` }}
            />
          </div>
          <p className="text-[#999] dark:text-white/40 text-[10px] tracking-[0.25em] uppercase">{label}</p>
        </div>
      )}
      <div
        aria-hidden={!entered}
        inert={!entered ? true : undefined}
        style={{
          opacity: closing || entered ? 1 : 0,
          transition: closing && !entered ? `opacity ${EXIT_MS}ms ease` : undefined,
        }}
      >
        {children}
      </div>
    </>
  );
}
