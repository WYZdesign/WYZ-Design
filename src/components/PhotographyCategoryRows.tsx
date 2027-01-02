"use client";

import { useEffect, useRef, useState } from "react";
import SafeImage from "@/components/SafeImage";
import NsfwImage from "@/components/NsfwImage";
import { shuffleArray } from "@/lib/utils";
import { getLoopPeriod, requiredCopies, wrapLoopOffset } from "@/lib/carousel-loop";
import { optimizedImageUrl } from "@/lib/optimized-image";

type AutoScrollRowProps = {
  images: string[];
  label: string;
  speed: number;
  onImageClick: (src: string) => void;
  isNsfw?: boolean;
  canReveal?: boolean;
};

export function AutoScrollRow({ images: rawImages, label, speed, onImageClick, isNsfw, canReveal }: AutoScrollRowProps) {
  // 2026-12-23 (Claude): this row rendered album.images in the exact order
  // the data file stored them, every single page load -- never shuffled.
  // Shuffle once on mount (naming the state "images" so every existing use
  // below keeps working unchanged against the shuffled order).
  const [images, setImages] = useState<string[]>(() => Array.from(new Set(rawImages)));
  useEffect(() => {
    setImages(shuffleArray(Array.from(new Set(rawImages))));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const trackRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);
  const periodRef = useRef(0);
  const paused = useRef(false);
  const resumeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // 2026-12-24 (site session perf/loading pass): a category page renders
  // many album rows, and each row's 3x loop copies are all eager images.
  // Mount a row's images only once it is within 800px of the viewport so
  // off-screen rows don't download/decode hundreds of images on first load.
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShouldLoad(true);
          obs.disconnect();
        }
      },
      { rootMargin: "800px 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  // 2026-12-19 (Claude): was a hardcoded 3x ("tripled"). Same issue as the
  // home page carousels (see HomeCarousels.tsx) -- a fixed repeat count can
  // be narrower than the viewport on a short album or a wide desktop
  // screen, so the loop wraps before a full screen of track has passed and
  // the tail runs out of photos for a beat. Now it measures itself and
  // grows the repeat count until there's always at least 2 full viewports
  // of track, same as the home page fix.
  const [copies, setCopies] = useState(3);

  useEffect(() => {
    const element = trackRef.current;
    if (!element || !shouldLoad || images.length === 0) return;
    let frame: number;
    const animate = () => {
      if (!paused.current) {
        let period = periodRef.current;
        if (period <= 0) {
          period = getLoopPeriod(element, images.length, copies);
          periodRef.current = period;
        }
        if (period > 0) {
          offsetRef.current = -wrapLoopOffset(-(offsetRef.current + speed), period);
          element.style.transform = `translateX(${-offsetRef.current}px)`;
        }
      }
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(frame);
      if (resumeTimer.current) clearTimeout(resumeTimer.current);
    };
  }, [images.length, speed, copies, shouldLoad]);

  useEffect(() => {
    setCopies(3);
  }, [images]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const track = trackRef.current;
    if (!wrap || !track || !shouldLoad || images.length === 0) return;
    const measure = () => {
      const period = getLoopPeriod(track, images.length, copies);
      if (period <= 0) return;
      periodRef.current = period;
      offsetRef.current = -wrapLoopOffset(-offsetRef.current, period);
      const needed = requiredCopies(wrap.clientWidth, period, 3);
      if (needed > copies) setCopies(needed);
    };
    measure();
    const t = setTimeout(measure, 400);
    const ro = new ResizeObserver(measure);
    ro.observe(wrap);
    ro.observe(track);
    window.addEventListener("resize", measure);
    return () => { clearTimeout(t); ro.disconnect(); window.removeEventListener("resize", measure); };
  }, [copies, images, shouldLoad]);

  const repeatedImages: string[] = [];
  for (let c = 0; c < copies; c++) repeatedImages.push(...images);

  return (
    <div className="mb-10">
      <div className="flex flex-col items-center justify-center gap-2 mb-4 px-2 text-center">
        <span className="text-[13px] text-[#666] dark:text-white/50 font-heading font-bold tracking-[0.15em] uppercase text-center">{label}</span>
        <div className="w-full h-px bg-white/10" />
        <span className="text-[12px] text-[#999] dark:text-white/25 font-mono text-center">{images.length} photos</span>
      </div>
      <div ref={wrapRef} className="wyz-carousel-bleed wyz-photo-strip cursor-grab min-h-[300px] sm:min-h-[371px] md:min-h-[423px] lg:min-h-[476px]">
        <div ref={trackRef} className="flex gap-3 will-change-transform">
          {shouldLoad && repeatedImages.map((src, index) => (
            <div
              key={index}
              className="flex-shrink-0 h-[300px] sm:h-[371px] md:h-[423px] lg:h-[476px] overflow-hidden group rounded-sm"
              onClick={() => {
                paused.current = true;
                if (resumeTimer.current) clearTimeout(resumeTimer.current);
                onImageClick(src);
                resumeTimer.current = setTimeout(() => { paused.current = false; }, 2500);
              }}
              onMouseEnter={() => {
                paused.current = true;
                if (resumeTimer.current) clearTimeout(resumeTimer.current);
              }}
              onMouseLeave={() => { paused.current = false; }}
            >
              {isNsfw ? (
                // 2026-12-19 (Claude): was loading="lazy" -- same bug as the
                // home page logo carousel (see HomeCarousels.tsx): on an
                // always-auto-scrolling row, a lazily-loaded tile just
                // never fires until scrolled right up to it, which reads as
                // a gap/missing photo. Eager, like the non-NSFW branch below.
                <NsfwImage src={optimizedImageUrl(src, 828)} alt={label} wrapperClassName="relative inline-block h-full overflow-hidden" className="h-full w-auto max-w-none object-contain" alwaysBlurred={isNsfw && !canReveal} canReveal={canReveal} loading="eager" />
              ) : (
                <SafeImage src={src} alt={label} width={828} className="h-full w-auto max-w-none object-contain" loading="eager" />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function MarqueeTitle({ text }: { text: string }) {
  return (
    <div className="overflow-hidden whitespace-nowrap my-6 border-b border-white/5 py-4">
      <div className="inline-flex animate-marquee-infinite leading-[1.1]">
        {[...Array(8)].map((_, repeat) => (
          <span key={repeat} className="text-[2rem] sm:text-[2.5rem] md:text-[3.5rem] font-heading font-black tracking-[0.08em] inline-flex">
            {text.split("").map((character, index) => {
              const wordColor = repeat % 2 === 0 ? "var(--wyz-primary)" : "#FFFFFF";
              return <span key={index} style={{ color: wordColor }}>{character}</span>;
            })}
            <span className="w-12 inline-block" />
          </span>
        ))}
      </div>
      <style>{`
        @keyframes marqueeInfinite { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        .animate-marquee-infinite { animation: marqueeInfinite 48.75s linear infinite; }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
