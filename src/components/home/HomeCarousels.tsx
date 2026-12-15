"use client";

// Carousel/playlist components extracted verbatim from src/app/home/page.tsx
// (oversized-file split, board S9 follow-up). No behavior change.

import { useRef, useEffect, useCallback, useState } from "react";
import Image from "next/image";
import { staticSrc } from "@/lib/static-src";

const CAROUSEL_H = "h-[232px] sm:h-[338px] md:h-[423px]";

// Items may be plain paths or objects. type "video" renders a muted looping
// <video>; everything else renders an <img>. Every tile has the same height
// (CAROUSEL_H) and its width follows the media's own aspect ratio, so nothing
// is cropped or letterboxed inside its rectangle.
export type CarouselItem = string | { src: string; type?: string; alt?: string };

function getSrc(item: CarouselItem): string {
  // 2026-12-01 (Claude): a literal "+" in a local path (e.g. "TED + SYLVIA/...")
  // 404s on production when served raw -- these carousels render unoptimized
  // <img>/<video> tags (not next/image), which don't auto-encode it the way
  // the image optimizer does. Route every src through the same staticSrc()
  // helper the gallery pages already use, so a dead tile doesn't collapse to
  // near-zero width and make the carousel appear to "go blank" partway through.
  const raw = typeof item === "string" ? item : item.src;
  return staticSrc(raw);
}

function getAlt(item: CarouselItem): string {
  if (typeof item === "string") return "";
  return item.alt || "";
}

function isVideo(item: CarouselItem): boolean {
  return typeof item !== "string" && item.type === "video";
}

/** Keep the type order (photo, design, video, ...) but randomize which item lands in each slot. */
function reshuffleWithinType(items: CarouselItem[]): CarouselItem[] {
  const typeOf = (i: CarouselItem) => (typeof i === "string" ? "photography" : i.type || "photography");
  const groups = new Map<string, CarouselItem[]>();
  items.forEach((i) => { const t = typeOf(i); groups.set(t, [...(groups.get(t) || []), i]); });
  groups.forEach((arr) => { for (let k = arr.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [arr[k], arr[j]] = [arr[j], arr[k]]; } });
  const cursor = new Map<string, number>();
  return items.map((i) => {
    const t = typeOf(i);
    const arr = groups.get(t) as CarouselItem[];
    const n = cursor.get(t) || 0;
    cursor.set(t, n + 1);
    return arr[n % arr.length];
  });
}

/** Resolve once the media is fully usable (decoded image / playable video), or after a cap so a bad file never blocks the strip. */
function preload(item: CarouselItem, capMs: number): Promise<void> {
  return new Promise((resolve) => {
    const done = () => resolve();
    const timer = setTimeout(done, capMs);
    const finish = () => { clearTimeout(timer); done(); };
    if (isVideo(item)) {
      const v = document.createElement("video");
      v.preload = "auto";
      v.muted = true;
      v.oncanplaythrough = finish;
      v.onloadeddata = finish;
      v.onerror = finish;
      v.src = getSrc(item);
      v.load();
    } else {
      const img = new window.Image();
      img.onload = () => { (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(finish); };
      img.onerror = finish;
      img.src = getSrc(item);
    }
  });
}

export function SmoothCarousel({ items, className = "", speed = 0.575, direction = "left", shuffleOnMount = false, onItemClick }: { items: CarouselItem[]; className?: string; speed?: number; direction?: "left" | "right"; shuffleOnMount?: boolean; onItemClick?: (src: string) => void }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);
  const paused = useRef(false);
  const sectionRef = useRef<HTMLDivElement>(null);
  const clickTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchStartX = useRef<number | null>(null);
  const dirRef = useRef(direction === "right" ? -1 : 1);
  const [list, setList] = useState<CarouselItem[]>(() => Array.from(new Map(items.map((item) => [getSrc(item), item])).values()));
  const [ready, setReady] = useState(false);

  useEffect(() => { dirRef.current = direction === "right" ? -1 : 1; }, [direction]);

  // Tiles render immediately (strip is never blank while loading); scrolling
  // and the fade-in wait for preload (capped) so the strip is full at first
  // paint and never jumps. Broken tiles hide themselves onError.
  useEffect(() => {
    let cancelled = false;
    const base = Array.from(new Map(items.map((item) => [getSrc(item), item])).values());
    const finalList = shuffleOnMount ? reshuffleWithinType(base) : base;
    // reshuffle can repeat sources when a type has fewer items than slots; that is fine for the loop.
    setList(finalList);
    setReady(false);
    Promise.all(finalList.map((it) => preload(it, 3500))).then(() => { if (!cancelled) setReady(true); });
    return () => { cancelled = true; };
  }, [items, shuffleOnMount]);

  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec) return;
    // 2026-12-09 (Claude): this observer used to be recreated every time
    // `ready` flipped (dep [ready]). Re-subscribing right at the exact
    // moment the carousel's media finishes preloading -- a big layout
    // moment -- could race the observer's very first callback into
    // reporting isIntersecting:false even though the strip was plainly on
    // screen, permanently setting paused.current=true with nothing left to
    // ever flip it back (no further intersection change was coming). That
    // read as "the carousel is just frozen" / "stopped scrolling" to anyone
    // who landed on it mid-load. Observing once on mount removes the race
    // entirely; a real scroll in/out still pauses and resumes it normally.
    const obs = new IntersectionObserver(([e]) => {
      paused.current = !e.isIntersecting;
      // Pause off-screen videos so a long strip of clips does not burn CPU/battery.
      sec.querySelectorAll("video").forEach((v) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); });
    }, { threshold: 0 });
    obs.observe(sec);
    return () => obs.disconnect();
  }, []);

  // Belt-and-suspenders: if the strip is marked ready (fully preloaded,
  // about to fade in and start scrolling) but somehow still flagged paused
  // from a stale observer read, un-stick it rather than sit frozen forever.
  useEffect(() => {
    if (ready) paused.current = false;
  }, [ready]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el || !ready) return;
    let raf: number;
    const tick = () => {
      if (!paused.current && el) {
        offsetRef.current -= speed * dirRef.current;
        // The track holds the list twice plus one trailing gap, so exactly half
        // of scrollWidth is one full period. Wrap both directions seamlessly.
        const half = el.scrollWidth / 2;
        if (offsetRef.current <= -half) offsetRef.current += half;
        else if (offsetRef.current >= half) offsetRef.current -= half;
        el.style.transform = `translateX(${offsetRef.current}px)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [speed, ready, list]);

  const handleClick = () => {
    paused.current = true;
    if (clickTimer.current) clearTimeout(clickTimer.current);
    clickTimer.current = setTimeout(() => { paused.current = false; }, 3000);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    paused.current = true;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current !== null) {
      const dx = e.changedTouches[0].clientX - touchStartX.current;
      offsetRef.current += dx * 2;
      if (trackRef.current) trackRef.current.style.transform = `translateX(${offsetRef.current}px)`;
    }
    touchStartX.current = null;
    if (clickTimer.current) clearTimeout(clickTimer.current);
    clickTimer.current = setTimeout(() => { paused.current = false; }, 3000);
  };

  const doubled = [...list, ...list];

  return (
    <div ref={sectionRef} aria-hidden="true" className={`overflow-hidden ${CAROUSEL_H} ${className}`} onClick={handleClick} onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
      <div
        ref={trackRef}
        className="flex flex-nowrap items-start gap-4 pr-4 h-full will-change-transform cursor-pointer transition-opacity duration-500"
        style={{ opacity: ready ? 1 : 0 }}
        aria-hidden="true"
      >
        {doubled.map((item, i) => {
          const src = getSrc(item);
          return (
            <div key={i} className="group flex-none h-full relative overflow-hidden rounded-sm" onClick={onItemClick && !isVideo(item) ? () => onItemClick(src) : undefined}>
              {isVideo(item) ? (
                <video
                  src={src}
                  className="h-full w-auto max-w-none block"
                  muted
                  loop
                  autoPlay
                  playsInline
                  preload="metadata"
                  tabIndex={-1}
                  onError={(e) => { e.currentTarget.parentElement?.style.setProperty("display", "none"); }}
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={src}
                  alt={getAlt(item)}
                  className="h-full w-auto max-w-none block transition-transform duration-300 group-hover:scale-[1.035]"
                  draggable={false}
                  onError={(e) => { e.currentTarget.parentElement?.style.setProperty("display", "none"); }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function LogoCarousel({ items, speed = 0.575 }: { items: { name: string; img: string }[]; speed?: number }) {
 const trackRef = useRef<HTMLDivElement>(null);
 const offsetRef = useRef(0);
 const paused = useRef(false);
 const sectionRef = useRef<HTMLDivElement>(null);
 const clickTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
 const touchStartX = useRef<number | null>(null);

 useEffect(() => {
 const sec = sectionRef.current;
 if (!sec) return;
 const obs = new IntersectionObserver(([e]) => { paused.current = !e.isIntersecting; }, { threshold: 0 });
 obs.observe(sec);
 return () => obs.disconnect();
 }, []);

 useEffect(() => {
 const el = trackRef.current;
 if (!el) return;
 let raf: number;
 const tick = () => {
 if (!paused.current && el) {
 offsetRef.current += speed;
 const half = el.scrollWidth / 2;
 if (offsetRef.current >= half) offsetRef.current -= half;
 el.style.transform = `translateX(${-offsetRef.current}px)`;
 }
 raf = requestAnimationFrame(tick);
 };
 raf = requestAnimationFrame(tick);
 return () => cancelAnimationFrame(raf);
 }, [speed]);

 const handleClick = () => {
 paused.current = true;
 if (clickTimer.current) clearTimeout(clickTimer.current);
 clickTimer.current = setTimeout(() => { paused.current = false; }, 3000);
 };

 const handleTouchStart = (e: React.TouchEvent) => {
 touchStartX.current = e.touches[0].clientX;
 paused.current = true;
 };

 const handleTouchEnd = (e: React.TouchEvent) => {
 if (touchStartX.current !== null) {
 const dx = e.changedTouches[0].clientX - touchStartX.current;
 offsetRef.current -= dx * 2;
 if (trackRef.current) trackRef.current.style.transform = `translateX(${-offsetRef.current}px)`;
 }
 touchStartX.current = null;
 if (clickTimer.current) clearTimeout(clickTimer.current);
 clickTimer.current = setTimeout(() => { paused.current = false; }, 3000);
 };

 const uniqueLogos = Array.from(new Map(items.map((l) => [l.img, l])).values());
 const tripled = [...uniqueLogos, ...uniqueLogos, ...uniqueLogos];

 return (
 <div ref={sectionRef} className="overflow-hidden" onClick={handleClick} onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
  <div ref={trackRef} className="flex gap-8 sm:gap-12 lg:gap-16 items-center py-3 will-change-transform cursor-pointer">
  {tripled.map((logo, i) => (
  <div key={i} className="flex-none flex items-center justify-center opacity-70 hover:opacity-100 transition-all duration-300 hover:scale-[1.02]">
    {/* 2026-10-30 (Claude): grayscale-by-default, full color on hover -- a
       small, common agency-site touch that makes an otherwise-static logo
       strip feel alive without adding any new motion for folks with
       prefers-reduced-motion (the color transition still respects that,
       since it's just a filter/opacity tween, not movement). */}
    <Image src={logo.img} alt={logo.name} width={96} height={96} className="h-10 sm:h-12 max-w-[110px] sm:max-w-[150px] w-auto object-contain grayscale hover:grayscale-0 dark:invert dark:hover:invert-0 transition-all duration-300" />
 </div>
 ))}
 </div>
 </div>
 );
}

export function VideoPlaylist({ videos }: { videos: string[] }) {
 const videoRef = useRef<HTMLVideoElement>(null);
 const idxRef = useRef(0);
 const wrapRef = useRef<HTMLDivElement>(null);

 const advance = useCallback(() => {
 idxRef.current = (idxRef.current + 1) % videos.length;
 const el = videoRef.current;
 if (el) {
 el.src = videos[idxRef.current];
 el.load();
 el.play().catch(() => {});
 }
 }, [videos]);

 useEffect(() => {
 idxRef.current = 0;
 const el = videoRef.current;
 if (el && videos.length > 0) {
 el.src = videos[0];
 el.load();
 el.play().catch(() => {});
 }
  }, [videos]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const el = videoRef.current;
    if (!wrap || !el) return;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { el.play().catch(() => {}); }
      else { el.pause(); }
    }, { threshold: 0.1 });
    obs.observe(wrap);
    return () => obs.disconnect();
  }, []);

  return (
  <div ref={wrapRef} className="h-full w-full bg-black relative overflow-hidden flex items-center justify-center">
  <video
  ref={videoRef}
  className="absolute inset-0 w-full h-full object-cover"
  style={{ transform: "scale(1.10)" }}
  muted
  playsInline
  aria-hidden="true"
  tabIndex={-1}
  onEnded={advance}
  preload="metadata"
  />
 </div>
 );
}