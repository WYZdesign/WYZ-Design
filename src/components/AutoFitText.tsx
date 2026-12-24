"use client";
import { useEffect, useRef, useState } from "react";
import type { ReactNode, CSSProperties } from "react";

/**
 * 2026-12-23 (Claude): flip-card titles (FlipCardInline, StickerCard,
 * PhotoFlipCard, AccordionServiceCard) used a fixed or viewport-width-based
 * font-size for the title text. A long single word -- PHOTOGRAPHY,
 * CONSULTATION, DIGITAL PRINTING -- could be wider than the card actually is
 * (especially in a multi-column grid, where a vw-based clamp() still thinks
 * it has the whole viewport to work with), so it wrapped onto a second line.
 * Since these titles sit inside a fixed-height flip-card face, that second
 * line then got cropped by the card's own bottom edge instead of just
 * looking a little cramped. Reported directly: "king words like photography
 * or consultation wrap and also crop the bottom."
 *
 * This component leaves every title's normal classes/responsive Tailwind
 * font-size completely untouched -- same look as before for every title
 * that already fits on one line (the large majority). It only measures the
 * text's own rendered width against its parent's available width; if (and
 * only if) the text would overflow, it shrinks the font-size just enough to
 * fit on one line, floored at `min` so it never goes illegibly small. If
 * even the floor size still doesn't fit, it falls back to letting the text
 * wrap normally rather than shrinking further -- a card never loses content,
 * worst case a very long/narrow combination wraps instead of cropping, which
 * is the same as every heading elsewhere on the site.
 *
 * 2026-12-24 (site session perf/loading pass): /photography/archive mounts
 * ~300 of these at once. The old useLayoutEffect + 10-write binary search
 * forced hundreds of synchronous reflows during hydration, freezing the page
 * ~14s and holding the loading gate. Now:
 * - runs after paint (useEffect), not during hydration/layout
 * - only measures elements near the viewport (IntersectionObserver)
 * - measures one line with canvas measureText instead of writing DOM styles
 *   and reading scrollWidth 10 times (zero forced reflows)
 * - falls back to DOM measurement only if canvas is unavailable
 */
function measureWithCanvas(el: HTMLElement, parentWidth: number, min: number, text: string) {
  const cs = getComputedStyle(el);
  const natural = parseFloat(cs.fontSize) || 0;
  if (!natural || !text) return null;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx || typeof ctx.measureText !== "function") return null;
  ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  const withSpacing = ctx as CanvasRenderingContext2D & { letterSpacing?: string };
  if ("letterSpacing" in withSpacing) {
    withSpacing.letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
  }
  let rendered = text;
  if (cs.textTransform === "uppercase") rendered = text.toUpperCase();
  else if (cs.textTransform === "lowercase") rendered = text.toLowerCase();
  const width = ctx.measureText(rendered).width;
  if (!width || width <= parentWidth) return { size: null as number | null, wrap: true };
  const scaled = (parentWidth / width) * natural * 0.99;
  if (scaled <= min) return { size: min, wrap: true };
  return { size: Math.max(min, Math.floor(scaled * 100) / 100), wrap: false };
}

function measureWithDom(el: HTMLElement, parentWidth: number, min: number) {
  el.style.fontSize = "";
  el.style.whiteSpace = "nowrap";
  const natural = parseFloat(getComputedStyle(el).fontSize) || 0;
  if (!natural || el.scrollWidth <= parentWidth) {
    el.style.whiteSpace = "";
    return { size: null as number | null, wrap: true };
  }
  let lo = min;
  let hi = natural;
  let best = min;
  for (let i = 0; i < 8; i++) {
    const mid = (lo + hi) / 2;
    el.style.fontSize = `${mid}px`;
    if (el.scrollWidth <= parentWidth) { best = mid; lo = mid; } else { hi = mid; }
  }
  el.style.fontSize = "";
  el.style.whiteSpace = "";
  return { size: best, wrap: best <= min };
}

export default function AutoFitText({
  children,
  min = 13,
  className = "",
  style,
}: {
  children: ReactNode;
  min?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [overrideSize, setOverrideSize] = useState<number | null>(null);
  const [allowWrap, setAllowWrap] = useState(true);

  useEffect(() => {
    const el = ref.current;
    const parent = el?.parentElement;
    if (!el || !parent) return;

    let raf = 0;
    let visible = false;
    let ro: ResizeObserver | undefined;

    const fit = () => {
      if (!visible) return;
      // Clear any previous inline override so the natural responsive CSS size
      // is what we measure again after a resize.
      if (el.style.fontSize) {
        el.style.fontSize = "";
        el.style.whiteSpace = "";
      }
      const available = parent.clientWidth;
      if (available <= 0) return;
      const text = (el.textContent || "").trim();
      const measured = measureWithCanvas(el, available, min, text) || measureWithDom(el, available, min);
      if (measured.size === null) {
        setOverrideSize(null);
        setAllowWrap(true);
      } else {
        setOverrideSize(measured.size);
        setAllowWrap(measured.wrap);
      }
    };

    const schedule = () => {
      if (!visible) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(fit);
    };

    const start = () => {
      if (visible) return;
      visible = true;
      schedule();
      if (typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(schedule);
        ro.observe(parent);
      }
    };

    let io: IntersectionObserver | undefined;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            io?.disconnect();
            start();
          }
        },
        { rootMargin: "300px 0px" }
      );
      io.observe(el);
    } else {
      start();
    }

    if (typeof document !== "undefined" && "fonts" in document) {
      (document as { fonts?: { ready?: Promise<unknown> } }).fonts?.ready?.then(schedule).catch(() => {});
    }

    return () => {
      io?.disconnect();
      ro?.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [children, min]);

  return (
    <span
      ref={ref}
      className={className}
      style={{
        ...style,
        ...(overrideSize ? { fontSize: `${overrideSize}px` } : null),
        whiteSpace: allowWrap ? undefined : "nowrap",
        overflowWrap: allowWrap ? "break-word" : undefined,
        display: "inline-block",
        maxWidth: "100%",
      }}
    >
      {children}
    </span>
  );
}
