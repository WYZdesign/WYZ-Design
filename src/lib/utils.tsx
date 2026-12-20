"use client";

import { useState, useEffect } from "react";

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
  loading?: "lazy" | "eager";
  decoding?: "async" | "sync" | "auto";
  onLoad?: () => void;
  priority?: boolean;
}

export default function SafeImage({ src, alt, className = "", loading, decoding = "async", onLoad, priority, ...imgProps }: SafeImageProps & React.ImgHTMLAttributes<HTMLImageElement>) {
  const [broken, setBroken] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const resolvedLoading = priority ? "eager" : (loading || "lazy");

  if (broken) {
    return (
      <div className={`bg-[#f5f5f5] flex items-center justify-center text-[#666] text-[11px] font-bold tracking-[0.1em] uppercase ${className}`} style={{ minHeight: 60 }}>
        {alt || "IMG"}
      </div>
    );
  }

  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- this module is the custom image primitive (raw img with load/error fallback) */}
      <img
        src={src}
        alt={alt}
        className={`${className} ${loaded ? "opacity-100" : "opacity-0"} transition-opacity duration-300`}
        loading={resolvedLoading}
        decoding={decoding}
        onLoad={() => { setLoaded(true); onLoad?.(); }}
        onError={() => setBroken(true)}
        {...imgProps}
      />
    </>
  );
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// 2026-12-20 (Claude): a plain `hidden lg:block` CSS class only hides an
// element visually -- a `<video autoPlay>` inside it still has
// display:none, not `display:none` applied before mount, so the browser
// downloads and plays it anyway. This hook actually keeps the element out
// of the DOM below the breakpoint, so nothing fetches until the viewport
// is wide enough for it to be seen. Defaults to the Tailwind `lg:` cutoff.
//
// Returns `null` until the real viewport is known (SSR, and the first
// client render before this effect runs) so callers can tell "not
// determined yet" apart from "determined to be mobile" -- important for
// anything with a mobile-side branch, since `false` used as a plain
// boolean would make that branch look confirmed-mobile by default and
// render its real (bandwidth-heavy) content on every desktop visitor too,
// for the brief moment before hydration corrects it.
export function useIsDesktopViewport(minWidthPx = 1024): boolean | null {
  const [isDesktop, setIsDesktop] = useState<boolean | null>(null);
  useEffect(() => {
    const mq = window.matchMedia(`(min-width: ${minWidthPx}px)`);
    setIsDesktop(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [minWidthPx]);
  return isDesktop;
}

export function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
