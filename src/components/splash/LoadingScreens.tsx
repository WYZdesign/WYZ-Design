"use client";

/*
 WYZ Design - Loading Screens (replaces the old click-through splash on /)

 2026-12-21 (Claude): the old splash at "/" was an interactive brand
 moment that waited on a click or a phone tilt before it would let a
 visitor in (see SplashVariants.tsx, still used for the archived
 /splash-gallery preview). A cold lead clicking a link into "/" had no
 reason to know there was a real site behind that screen and would bounce
 before ever engaging with it. These six loaders replace that: each one
 is a short, self-contained animation researched from current
 awwwards.com loading-screen patterns (percentage counters, a logo
 drawing itself on, rotating word cycles, curtain/panel wipes, progress
 bars, staggered geometric grids), built in the site's own black/gold/red
 palette and Montserrat type. None of them wait on input -- every one
 finishes and calls onDone on its own at the same ~2.6s mark, so the
 whole thing (loader plus HomeEntry's own 450ms cross-fade) lands right
 around 3 seconds, matching the real "the site is ready" moment instead
 of an arbitrary delay. A visitor can still tap/click or press any key to
 skip straight through (wired in HomeEntry.tsx), same as before.

 Picking which one plays reuses the exact shuffled-bag approach from
 SplashVariants.tsx: every loader plays once, in random order, before any
 repeat, tracked in localStorage so repeat visits (not just repeat tabs)
 eventually surface all six instead of landing on the same one or two by
 chance.
*/

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/utils";
import { R, G, OW, DK, CrownLogo, Wordmark, CSS as BRAND_CSS } from "@/components/splash/SplashBrand";

export type LoaderProps = { onDone: () => void };

/** Every loader below is tuned to resolve right around this mark. */
const DONE_MS = 2600;

function useAutoDone(onDone: () => void, ms: number = DONE_MS) {
  useEffect(() => {
    const t = window.setTimeout(onDone, ms);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- onDone is a stable callback from HomeEntry, re-running this on identity churn would restart the timer
  }, []);
}

const stage: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  overflow: "hidden",
};

const LOADER_CSS = `
@keyframes wyzLdWordIn { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:none} }
@keyframes wyzLdDraw { to { stroke-dashoffset: 0; } }
@keyframes wyzLdFlash { 0%,100%{opacity:0} 50%{opacity:1} }
@keyframes wyzLdCurtainL { 0%,65%{transform:translateX(0)} 100%{transform:translateX(-100%)} }
@keyframes wyzLdCurtainR { 0%,65%{transform:translateX(0)} 100%{transform:translateX(100%)} }
@keyframes wyzLdBarFill { to { width: 100%; } }
@keyframes wyzLdCellPulse { 0%{opacity:0;transform:scale(.6)} 40%{opacity:1;transform:scale(1)} 85%{opacity:1} 100%{opacity:0} }
.wyzld-word{font-family:'Montserrat',system-ui,sans-serif;font-weight:900;text-transform:uppercase;letter-spacing:.08em;animation:wyzLdWordIn .35s ease both}
.wyzld-draw path{stroke-dasharray:340;stroke-dashoffset:340;animation:wyzLdDraw 1.5s cubic-bezier(.4,0,.2,1) .15s forwards}
.wyzld-draw-flash{animation:wyzLdFlash .5s ease 1.5s}
.wyzld-curtain{position:absolute;top:0;bottom:0;width:50%;z-index:2}
.wyzld-curtain-l{left:0;background:${DK};border-right:1px solid rgba(201,162,39,.35);animation:wyzLdCurtainL 2.3s cubic-bezier(.65,0,.35,1) .2s forwards}
.wyzld-curtain-r{right:0;background:${DK};border-left:1px solid rgba(201,162,39,.35);animation:wyzLdCurtainR 2.3s cubic-bezier(.65,0,.35,1) .2s forwards}
.wyzld-bar-fill{animation:wyzLdBarFill 2.2s cubic-bezier(.3,0,.2,1) .2s forwards}
.wyzld-cell{animation:wyzLdCellPulse 2.1s ease both}
`;

/* ---------- 1. Counter reveal: a percentage ticks up to 100 ---------- */
function CounterReveal({ onDone }: LoaderProps) {
  useAutoDone(onDone);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (prefersReducedMotion()) {
      setN(100);
      return;
    }
    const start = performance.now();
    const dur = 2200;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setN(Math.round(eased * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div style={{ ...stage, background: DK }}>
      <div style={{ textAlign: "center" }}>
        <div
          style={{
            fontFamily: "'Montserrat',sans-serif",
            fontWeight: 900,
            fontSize: "clamp(64px,16vw,160px)",
            color: G,
            lineHeight: 1,
            letterSpacing: "-.02em",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {n}
        </div>
        <div
          style={{
            marginTop: 6,
            fontFamily: "'Montserrat',sans-serif",
            fontWeight: 700,
            letterSpacing: ".3em",
            fontSize: 12,
            color: "rgba(255,255,255,.5)",
            textTransform: "uppercase",
          }}
        >
          WYZ Design
        </div>
        <div style={{ marginTop: 18, width: 160, height: 2, background: "rgba(255,255,255,.12)", margin: "18px auto 0", overflow: "hidden" }}>
          <div style={{ height: "100%", background: `linear-gradient(90deg,${R},${G})`, width: `${n}%` }} />
        </div>
      </div>
    </div>
  );
}

/* ---------- 2. Logo draw: the crown's outline draws itself on ---------- */
function LogoDraw({ onDone }: LoaderProps) {
  useAutoDone(onDone);
  return (
    <div style={{ ...stage, background: DK }}>
      <div style={{ textAlign: "center" }}>
        <div className="wyzld-draw" style={{ marginBottom: 20, position: "relative" }}>
          <svg viewBox="0 0 128 84" width={88} height={(88 * 84) / 128} aria-hidden="true">
            <path d="M6 80 L2 34 L26 50 L40 16 L54 40 L64 8 L80 34 L104 24 L122 80 Z" fill="none" stroke={G} strokeWidth="3" strokeLinejoin="round" />
          </svg>
          <div className="wyzld-draw-flash" style={{ position: "absolute", inset: 0 }}>
            <CrownLogo size={88} />
          </div>
        </div>
        <Wordmark color={OW} />
      </div>
    </div>
  );
}

/* ---------- 3. Word cycle: quick words land on the wordmark ---------- */
const CYCLE_WORDS = ["CAPTURE", "DESIGN", "CRAFT", "WYZ DESIGN"];
function WordCycle({ onDone }: LoaderProps) {
  useAutoDone(onDone);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (prefersReducedMotion()) {
      setI(CYCLE_WORDS.length - 1);
      return;
    }
    const id = setInterval(() => setI((p) => Math.min(p + 1, CYCLE_WORDS.length - 1)), 600);
    return () => clearInterval(id);
  }, []);
  const word = CYCLE_WORDS[i];
  const isLast = i === CYCLE_WORDS.length - 1;
  return (
    <div style={{ ...stage, background: DK }}>
      <div
        key={word}
        className="wyzld-word"
        style={{
          fontSize: isLast ? "clamp(30px,6.5vw,58px)" : "clamp(26px,5.5vw,48px)",
          color: isLast ? G : OW,
        }}
      >
        {word}
      </div>
    </div>
  );
}

/* ---------- 4. Curtain reveal: twin panels pull apart off the mark ---------- */
function CurtainReveal({ onDone }: LoaderProps) {
  useAutoDone(onDone);
  return (
    <div style={{ ...stage, background: "#0c0a09" }}>
      <div style={{ textAlign: "center", zIndex: 1, position: "relative" }}>
        <div style={{ marginBottom: 18 }}>
          <CrownLogo size={70} />
        </div>
        <Wordmark color={OW} />
      </div>
      <div className="wyzld-curtain wyzld-curtain-l" />
      <div className="wyzld-curtain wyzld-curtain-r" />
    </div>
  );
}

/* ---------- 5. Progress bar: a slim gold-to-red bar fills under the mark ---------- */
function ProgressBar({ onDone }: LoaderProps) {
  useAutoDone(onDone);
  return (
    <div style={{ ...stage, background: DK }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ marginBottom: 22 }}>
          <CrownLogo size={64} />
        </div>
        <Wordmark color={OW} />
        <div style={{ marginTop: 26, width: "min(220px,50vw)", height: 3, background: "rgba(255,255,255,.1)", borderRadius: 2, overflow: "hidden", margin: "26px auto 0" }}>
          <div className="wyzld-bar-fill" style={{ height: "100%", background: `linear-gradient(90deg,${R},${G})`, width: "0%" }} />
        </div>
      </div>
    </div>
  );
}

/* ---------- 6. Grid reveal: a brand-colored grid staggers in and clears ---------- */
const GRID_CELLS = Array.from({ length: 15 });
function GridReveal({ onDone }: LoaderProps) {
  useAutoDone(onDone);
  return (
    <div style={{ ...stage, background: "#0c0a09" }}>
      <div style={{ position: "absolute", inset: 0, display: "grid", gridTemplateColumns: "repeat(5,1fr)", gridTemplateRows: "repeat(3,1fr)" }}>
        {GRID_CELLS.map((_, i) => {
          const col = i % 5;
          const row = Math.floor(i / 5);
          const tone = i % 3 === 0 ? R : i % 3 === 1 ? G : "#1a1512";
          return (
            <div
              key={i}
              className="wyzld-cell"
              style={{ background: tone, animationDelay: `${(col + row) * 70}ms` }}
            />
          );
        })}
      </div>
      <div style={{ zIndex: 2, position: "relative" }}>
        <Wordmark color={OW} />
      </div>
    </div>
  );
}

/* ============ REGISTRY + RANDOM + GALLERY ============ */
const LOADERS: { name: string; desc: string; Comp: (p: LoaderProps) => React.JSX.Element; bg: string }[] = [
  { name: "Counter reveal", desc: "A percentage ticks up to 100 with a thin fill line", Comp: CounterReveal, bg: DK },
  { name: "Logo draw", desc: "The crown's outline draws itself on in one gold stroke", Comp: LogoDraw, bg: DK },
  { name: "Word cycle", desc: "A few quick words flash by before landing on the wordmark", Comp: WordCycle, bg: DK },
  { name: "Curtain reveal", desc: "Twin panels pull apart off the mark", Comp: CurtainReveal, bg: "#0c0a09" },
  { name: "Progress bar", desc: "A slim gold-to-red bar fills in under the wordmark", Comp: ProgressBar, bg: DK },
  { name: "Grid reveal", desc: "A brand-colored grid staggers in, then clears", Comp: GridReveal, bg: "#0c0a09" },
];

export const LOADER_COUNT = LOADERS.length;

/* Same shuffled-bag approach as SplashVariants.tsx: every loader plays
   once, in random order, before any repeat. No mobile/desktop split is
   needed here since none of these depend on a cursor or device tilt --
   they are all pure time-driven animations, so the one pool covers
   every visitor. */
function shuffledBag(n: number): number[] {
  const bag = Array.from({ length: n }, (_, i) => i);
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}
function pickLoader(): number {
  const bagKey = "wyz-loader-bag";
  let bag: number[] = [];
  try {
    const raw = localStorage.getItem(bagKey);
    if (raw) bag = (JSON.parse(raw) as number[]).filter((i) => i >= 0 && i < LOADERS.length);
  } catch {}
  if (bag.length === 0) bag = shuffledBag(LOADERS.length);
  const next = bag.pop();
  try {
    localStorage.setItem(bagKey, JSON.stringify(bag));
  } catch {}
  return next ?? 0;
}

export function RandomLoader({ onDone }: LoaderProps) {
  const [i, setI] = useState<number | null>(null);
  // Dev-mode StrictMode double-invokes effects on mount (run, cleanup, run
  // again) to surface side-effect bugs. Without this guard, pickLoader()'s
  // bag.pop() would fire twice per real page load, silently burning a
  // second bag entry every single time and making one loader in the
  // rotation never actually show up to a visitor testing locally. The ref
  // survives the simulated remount (it's the same instance), so it still
  // blocks the second call.
  const pickedRef = useRef(false);
  useEffect(() => {
    if (pickedRef.current) return;
    pickedRef.current = true;
    // Reduced motion: skip the animation pool entirely rather than
    // rendering a still frame of one and making a visitor wait out a
    // timer for nothing -- there's no "Enter Site" button anymore to
    // fall back on, so going straight through is the only sound option.
    if (prefersReducedMotion()) {
      onDone();
      return;
    }
    setI(pickLoader());
    // eslint-disable-next-line react-hooks/exhaustive-deps -- onDone is a stable callback from HomeEntry
  }, []);
  if (i === null) return null;
  const C = LOADERS[i].Comp;
  return (
    <>
      {/* BRAND_CSS carries the .wyz-lockup/.wyz-grad rules Wordmark and
          CrownLogo's fallback SVG depend on for their real Montserrat
          sizing and gold/crimson gradient fill -- without it those spans
          fall back to the page's default body font at a few pixels tall. */}
      <style>{BRAND_CSS + LOADER_CSS}</style>
      <C onDone={onDone} />
    </>
  );
}

export default function LoaderGallery() {
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => {
    if (open === null) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [open]);
  const Active = open !== null ? LOADERS[open].Comp : null;
  return (
    <div style={{ minHeight: "100vh", background: "#0e0c0b", padding: "48px 32px", fontFamily: "var(--font-body),system-ui,sans-serif" }}>
      <style>{BRAND_CSS + LOADER_CSS}</style>
      <div style={{ maxWidth: 1180, margin: "0 auto" }}>
        <h1 style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 900, color: OW, textAlign: "center", letterSpacing: ".05em", fontSize: 38, margin: 0 }}>
          LOADING <span style={{ color: R }}>SCREENS</span>
        </h1>
        <p style={{ color: "#757575", textAlign: "center", marginTop: 8, fontSize: 15 }}>
          {LOADERS.length} variants, each finishes on its own around 2.6s. This is what plays on &quot;/&quot; instead of the old click-through splash. Click a card to preview it full screen, Escape to close.
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 18 }}>
          {LOADERS.map((v, idx) => (
            <button
              key={idx}
              className="wyz-card"
              style={{ background: v.bg, position: "relative", border: "1px solid #2a2522", borderRadius: 14, aspectRatio: "16/10", overflow: "hidden", cursor: "pointer" }}
              onClick={() => setOpen(idx)}
            >
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: 16, textAlign: "left", background: "linear-gradient(to top,rgba(0,0,0,.85),transparent)" }}>
                <div style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 700, color: "#fff", letterSpacing: ".05em", textTransform: "uppercase", fontSize: 16 }}>{v.name}</div>
                <div style={{ color: "#bbb", fontSize: 12.5, marginTop: 3 }}>{v.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
      {Active !== null && (
        <div style={{ position: "fixed", inset: 0, zIndex: 200 }}>
          <div style={{ position: "absolute", inset: 0 }}>
            <Active onDone={() => setOpen(null)} />
          </div>
          <button
            onClick={() => setOpen(null)}
            style={{ position: "absolute", top: 16, right: 16, zIndex: 210, padding: "8px 16px", borderRadius: 999, border: "1px solid rgba(255,255,255,.25)", background: "rgba(255,255,255,.1)", backdropFilter: "blur(6px)", color: "#fff", fontSize: 13, cursor: "pointer" }}
          >
            Close
          </button>
          <div style={{ position: "absolute", top: 18, left: 18, zIndex: 210, color: "rgba(255,255,255,.45)", fontSize: 13, fontFamily: "'Montserrat',sans-serif", letterSpacing: ".1em" }}>
            {LOADERS[open!].name}
          </div>
        </div>
      )}
    </div>
  );
}
