"use client";
import { useLayoutEffect, useRef, useState } from "react";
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
 * Usage: put this INSIDE the existing h2/h3 in place of the title string,
 * passing the same classes (color/weight/tracking/uppercase/etc.) that used
 * to live on the heading tag itself -- this component only ever touches
 * font-size and white-space, nothing else, so the visual design is
 * unchanged apart from long words shrinking instead of wrapping-and-cropping.
 * Re-measures on resize and once webfonts finish loading (a late font swap
 * can change the measured width after first paint).
 */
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

  useLayoutEffect(() => {
    const el = ref.current;
    const parent = el?.parentElement;
    if (!el || !parent) return;

    let raf = 0;
    const fit = () => {
      // Reset to the natural (CSS-defined) size/white-space before
      // measuring, so a previous, possibly-narrower measurement never
      // ratchets the size down permanently (e.g. after a resize that made
      // the card wider again).
      el.style.fontSize = "";
      el.style.whiteSpace = "nowrap";
      const available = parent.clientWidth;
      if (available <= 0) { el.style.whiteSpace = ""; return; }
      const natural = parseFloat(getComputedStyle(el).fontSize) || 0;
      if (!natural || el.scrollWidth <= available) {
        // Fits as-is at the normal responsive size -- no override needed,
        // pixel-identical to before this component existed.
        el.style.whiteSpace = "";
        setOverrideSize(null);
        setAllowWrap(true);
        return;
      }
      let lo = min;
      let hi = natural;
      let best = min;
      for (let i = 0; i < 10; i++) {
        const mid = (lo + hi) / 2;
        el.style.fontSize = `${mid}px`;
        if (el.scrollWidth <= available) { best = mid; lo = mid; } else { hi = mid; }
      }
      el.style.fontSize = `${best}px`;
      const stillOverflows = el.scrollWidth > available;
      el.style.whiteSpace = stillOverflows ? "normal" : "nowrap";
      setOverrideSize(best);
      setAllowWrap(stillOverflows);
    };

    fit();
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(fit);
    });
    ro.observe(parent);
    if (typeof document !== "undefined" && "fonts" in document) {
      (document as { fonts?: { ready?: Promise<unknown> } }).fonts?.ready?.then(fit).catch(() => {});
    }
    return () => { ro.disconnect(); cancelAnimationFrame(raf); };
  }, [children, min]);

  return (
    <span
      ref={ref}
      className={className}
      style={{
        ...style,
        ...(overrideSize ? { fontSize: `${overrideSize}px` } : null),
        whiteSpace: allowWrap ? undefined : "nowrap",
        // Last-resort fallback for the rare case where even the floor size
        // doesn't fit on one line: break the word itself rather than
        // overflow the card. Deliberately "break-word", not "anywhere" --
        // "anywhere" counts its own break opportunities toward intrinsic
        // sizing and can collapse a box to one letter per line (see the
        // 2026-11-30 globals.css h1/h2/h3 fix for the same footgun).
        overflowWrap: allowWrap ? "break-word" : undefined,
        display: "inline-block",
        maxWidth: "100%",
      }}
    >
      {children}
    </span>
  );
}
