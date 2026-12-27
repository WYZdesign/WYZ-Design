"use client";

// 2026-12-24 (Claude): generic, reusable version of the readiness-gated
// reveal built for the home-page splash (HomeEntry.tsx) -- same underlying
// primitive (src/hooks/usePageReadiness.tsx), packaged so any other
// heavy/slow page can drop in the same "don't show it until it's actually
// ready" transition without re-deriving the gating logic.
//
// 2026-12-24 (site session): made self-contained + genuinely synced to the
// page's real above-the-fold media:
// - includes its own ReadinessProvider, so pages just wrap their content
//   with <PageLoadGate label="...">...</PageLoadGate>
// - registers a fonts producer (document.fonts.ready, capped 2.5s)
// - registers a media producer that watches the images/videos currently in
//   the viewport (img.complete / video.readyState >= 2), reports real
//   incremental progress, and ignores the shared nav/footer chrome
// - any extra descendants that call useRegisterReadiness(...) also join the
//   same gate (e.g. a heavy carousel can opt in with readinessId)
// - scroll gestures are blocked only on the overlay itself (never html/body
//   globally), and a hard failsafe reveals the page anyway so one slow/broken
//   asset can never trap a visitor.
import { useEffect, useRef, useState } from "react";
import { ReadinessProvider, usePageReadiness, useRegisterReadiness } from "@/hooks/usePageReadiness";

const EXIT_MS = 350;

type PageLoadGateProps = {
  children: React.ReactNode;
  /** Small caption under the progress bar. */
  label?: string;
  /** Floor so a near-instant (cached) load doesn't flash the gate for one frame. */
  minMs?: number;
  /** Hard ceiling: reveal regardless of readiness once this elapses. */
  failsafeMs?: number;
  /** Ceiling for waiting on visible media before revealing anyway. */
  mediaCapMs?: number;
  /** Wait for every image/video in main, not just the visible ones (used on cover grids). */
  waitForAllMedia?: boolean;
};

function PageLoadGateInner({
  children,
  label = "Loading",
  minMs = 200,
  failsafeMs = 6000,
  mediaCapMs = 4000,
  waitForAllMedia = false,
}: PageLoadGateProps) {
  const [minElapsed, setMinElapsed] = useState(minMs <= 0);
  const [closing, setClosing] = useState(false);
  const [entered, setEntered] = useState(false);
  const [fontsReady, setFontsReady] = useState(false);
  const [mediaReady, setMediaReady] = useState(false);
  const [mediaProgress, setMediaProgress] = useState(0);
  const { progress, allRegisteredReady } = usePageReadiness();
  const overlayRef = useRef<HTMLDivElement>(null);

  useRegisterReadiness("__page_gate_fonts", fontsReady, !entered);
  useRegisterReadiness("__page_gate_media", mediaReady, !entered, mediaProgress);

  // Block scroll gestures on the loading overlay itself only. Never lock
  // html/body globally here: a lingering global lock (or an iOS overflow
  // restore quirk) could leave a visitor unable to scroll the page after
  // the reveal. Overlay-scoped listeners stop wheel/touch from moving the
  // page underneath while the gate is up, and vanish with the overlay.
  useEffect(() => {
    if (entered) return;
    const el = overlayRef.current;
    if (!el) return;
    const block = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
    };
    el.addEventListener("wheel", block, { passive: false });
    el.addEventListener("touchmove", block, { passive: false });
    return () => {
      el.removeEventListener("wheel", block);
      el.removeEventListener("touchmove", block);
    };
  }, [entered]);

  useEffect(() => {
    if (minMs <= 0) return;
    const t = window.setTimeout(() => setMinElapsed(true), minMs);
    return () => window.clearTimeout(t);
  }, [minMs]);

  // Fonts: local woff2 files should already be mostly warm; cap so a slow
  // font never holds the gate on its own.
  useEffect(() => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      setFontsReady(true);
    };
    const cap = window.setTimeout(finish, 2500);
    try {
      if (typeof document !== "undefined" && document.fonts?.ready) {
        document.fonts.ready.then(finish).catch(finish);
      } else {
        finish();
      }
    } catch {
      finish();
    }
    return () => window.clearTimeout(cap);
  }, []);

  // Visible media readiness. Tracks only media in (or right near) the
  // current viewport -- NEVER waits for off-screen lazy content or the whole
  // gallery -- and only checks completion, not the NSFW scan (blur-pending
  // is already a safe resting state).
  useEffect(() => {
    if (entered) return;
    let cancelled = false;
    let finished = false;
    let doneSince: number | null = null;
    const startedAt = Date.now();
    const candidates = new Set<HTMLElement>();
    const timers: { poll?: number; initial?: number; cap?: number } = {};
    let observer: MutationObserver | undefined;

    const finish = () => {
      if (cancelled || finished) return;
      finished = true;
      setMediaProgress(1);
      setMediaReady(true);
      if (timers.poll !== undefined) window.clearInterval(timers.poll);
      if (timers.initial !== undefined) window.clearTimeout(timers.initial);
      if (timers.cap !== undefined) window.clearTimeout(timers.cap);
      observer?.disconnect();
    };

    const isReady = (el: HTMLElement) => {
      if (el instanceof HTMLImageElement) return el.complete;
      // HAVE_METADATA is enough for the gate: hero loops on other pages use
      // preload="metadata" and intentionally never buffer a full frame until
      // they can play; autoplay videos still reach >=2 on their own.
      if (el instanceof HTMLVideoElement) return el.readyState >= 1 || !!el.error;
      return true;
    };

    const isVisible = (el: HTMLElement) => {
      if (el.closest("nav, footer, [data-page-gate-ignore]")) return false;
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return false;
      const cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") return false;
      const margin = 100;
      return (
        r.bottom > -margin &&
        r.top < window.innerHeight + margin &&
        r.right > -margin &&
        r.left < window.innerWidth + margin
      );
    };

    const scan = () => {
      if (cancelled || finished) return;
      const scope: ParentNode = document.querySelector("main") || document.body;
      const nodes = scope.querySelectorAll<HTMLElement>("img, video");
      for (const el of nodes) {
        if (!candidates.has(el) && (waitForAllMedia || isVisible(el))) candidates.add(el);
      }
      for (const el of Array.from(candidates)) {
        if (!document.body.contains(el)) candidates.delete(el);
      }
    };

    const tick = () => {
      if (cancelled || finished) return;
      const list = Array.from(candidates).filter((el) => document.body.contains(el));
      if (list.length === 0) {
        // Give client-rendered pages a brief grace window to mount their
        // visible media, then reveal rather than waiting on nothing.
        if (Date.now() - startedAt > 450) finish();
        return;
      }
      const done = list.filter(isReady).length;
      setMediaProgress(done / list.length);
      if (done === list.length) {
        if (doneSince === null) doneSince = Date.now();
        // One short settle beat so a late layout/image swap still joins.
        if (Date.now() - doneSince >= 160) finish();
      } else {
        doneSince = null;
      }
    };

    timers.initial = window.setTimeout(() => {
      scan();
      tick();
    }, 60);
    timers.poll = window.setInterval(tick, 100);
    timers.cap = window.setTimeout(finish, mediaCapMs);
    if (typeof MutationObserver !== "undefined") {
      observer = new MutationObserver(() => {
        if (!cancelled && !finished) scan();
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }

    return () => {
      cancelled = true;
      if (timers.poll !== undefined) window.clearInterval(timers.poll);
      if (timers.initial !== undefined) window.clearTimeout(timers.initial);
      if (timers.cap !== undefined) window.clearTimeout(timers.cap);
      observer?.disconnect();
    };
  }, [entered, mediaCapMs, waitForAllMedia]);

  useEffect(() => {
    if (entered || closing) return;
    if (!minElapsed) return;
    if (!allRegisteredReady) return;
    setClosing(true);
  }, [entered, closing, minElapsed, allRegisteredReady]);

  // Finish the fade after closing starts. Kept in its own effect so a state
  // change can never clear the handoff timer mid-fade.
  useEffect(() => {
    if (!closing || entered) return;
    const t = window.setTimeout(() => setEntered(true), EXIT_MS);
    return () => window.clearTimeout(t);
  }, [closing, entered]);

  // Hard failsafe: reveal even if readiness never arrives, so one producer
  // failing to resolve never traps the page behind the gate forever.
  useEffect(() => {
    if (entered) return;
    const t = window.setTimeout(() => setClosing(true), failsafeMs);
    return () => window.clearTimeout(t);
  }, [entered, failsafeMs]);

  return (
    <>
      {!entered && (
        <div
          ref={overlayRef}
          data-page-load-gate
          data-progress={Math.round(progress * 100)}
          data-ready={allRegisteredReady ? "1" : "0"}
          className="fixed inset-0 z-[9998] bg-white dark:bg-[#1C1C1E] flex flex-col items-center justify-center gap-4 touch-none overscroll-none"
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

export default function PageLoadGate(props: PageLoadGateProps) {
  return (
    <ReadinessProvider>
      <PageLoadGateInner {...props} />
    </ReadinessProvider>
  );
}
