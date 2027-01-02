"use client";

// Carousel/playlist components extracted verbatim from src/app/home/page.tsx
// (oversized-file split, board S9 follow-up). No behavior change.

import { useRef, useEffect, useCallback, useState } from "react";
import { staticSrc } from "@/lib/static-src";
import NsfwImage from "@/components/NsfwImage";
import { shuffleArray } from "@/lib/utils";
import { useRegisterReadiness } from "@/hooks/usePageReadiness";
import { getLoopPeriod, requiredCopies, wrapLoopOffset, keepIntactCycles, dropCycleContaining } from "@/lib/carousel-loop";
import { optimizedImageUrl, localVariantSrcSet } from "@/lib/optimized-image";
import { preferredVideoSrc, VideoSources } from "@/lib/video-sources";
import { isKnownFlaggedSrc, rememberFlaggedSrc } from "@/lib/nsfw-flags";

// 2027-01-01: gallery tile heights +25% (290 / 423 / 529 px); width stays auto
// from each image's true aspect ratio so nothing is cropped.
const CAROUSEL_H = "h-[290px] sm:h-[423px] md:h-[529px]";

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

// 2026-12-24 (site session perf pass): raw carousel <img> tiles and the
// readiness preload probe used to fetch the full original local image file
// (many 100-300KB originals x 30-45 tiles). Route local image paths through
// Next's own image optimizer (w=828, q=75, avif/webp) so tiles are resized,
// re-encoded, and cached like every other image on the site. Videos and
// non-local URLs pass through untouched.
// 2027-01-01 (perf follow-up): tiles are 25% taller now (529px tall, up to
// ~794px wide at 3:2), so serve a responsive srcSet instead of forcing 1080w
// on every device. At DPR1 desktop 828w covers the full 794px tile (same
// bytes/speed as before); retina/large screens get 1080w for sharpness, and
// phones pick the smallest candidate that still looks crisp.
// 828 is the no-srcset fallback.
function optimizedCarouselSrc(src: string, width = 828): string {
  if (!src.startsWith("/images/")) return src;
  return optimizedImageUrl(src, width);
}

const CAROUSEL_SIZES = "(max-width: 1023px) 100vw, 800px";

function carouselSrcSet(src: string): string | undefined {
  if (!src.startsWith("/images/")) return undefined;
  return [640, 828, 1080].map((w) => `${optimizedCarouselSrc(src, w)} ${w}w`).join(", ");
}

// 2026-12-23 (Claude): "diy-video" removed -- the home carousels' gallery
// cycle no longer includes DIY event recap clips (see mixed-carousel.ts);
// DIY recap footage still plays on its own, intentionally, on /events and
// /events/diy-shows, just not mixed into these carousels anymore.
const VIDEO_TYPES = new Set(["video", "logo-intro"]);

function isVideo(item: CarouselItem): boolean {
  return typeof item !== "string" && !!item.type && VIDEO_TYPES.has(item.type);
}

// 2026-12-24 (Claude, site session follow-up): the home carousels' photo
// pool is filtered by isNsfwPath() (mixed-carousel.ts) before it ever gets
// here, but that filter only matches a handful of literal keywords in the
// file path (bodypaint/boudoir/nude/...). A model's individual photo that
// happens to contain bodypaint/implied nudity but is filed under an
// ordinary name (e.g. "/images/models/CORI/Cori-159.JPG") has no such
// keyword and slips straight through onto the public home page, fully
// visible, with no age gate and no blur -- live-confirmed on production.
// Route every "photography" tile (the only type sourced from real photo
// shoots; "design"/"logo-intro" tiles are graphic-design/brand work and
// were never a risk) through the same real, per-image nsfwjs scan the
// gallery and archive pages already use, so a mis-filed explicit photo gets
// permanently blurred (canReveal=false -- this strip is decorative, not a
// gallery, so there is no tap-to-reveal here, only the existing galleries
// that already carry proper age verification) instead of rendering in the
// clear.
function isPhotographyTile(item: CarouselItem): boolean {
  return typeof item === "string" || !item.type || item.type === "photography";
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

/**
 * Resolve true once the media is fully usable (decoded image / playable
 * video), resolve true after a cap so a merely-slow file never blocks the
 * strip, or resolve false on a real load error. 2026-12-19 (Claude): this
 * used to resolve the same way (void, always "done") whether the file loaded
 * or failed, so a genuinely broken/missing asset still got mounted in the
 * real list, immediately failed its own onError, and had its parent set to
 * display:none *after* layout -- a permanent hole in the track exactly where
 * that tile should be. Now callers can filter real failures out of the list
 * before it's ever rendered, so a broken file produces no tile and no gap at
 * all instead of a collapsed one.
 */
function preload(item: CarouselItem, capMs: number): Promise<boolean> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(ok);
    };
    const timer = setTimeout(() => finish(true), capMs);
    if (isVideo(item)) {
      const v = document.createElement("video");
      // 2026-12-20 (Claude): was preload="auto", which tells the browser to
      // fetch the *entire* file for every single video tile used just to
      // probe "does this load okay" -- with 3 home-page carousels x up to
      // 20 logo-intro video tiles each, that's a lot of full video downloads
      // queued the instant the page mounts, competing for bandwidth with
      // everything actually visible. "metadata" still fires
      // onloadeddata/oncanplaythrough in practice for these short pre-cut
      // clips, and the capMs timeout below already treats "no event yet" as
      // success, so this doesn't change the gating guarantee -- it just
      // stops forcing a full-file download during the readiness probe.
      v.preload = "metadata";
      v.muted = true;
      v.oncanplaythrough = () => finish(true);
      v.onloadeddata = () => finish(true);
      v.onerror = () => finish(false);
      v.src = getSrc(item);
      v.load();
    } else {
      const img = new window.Image();
      img.onload = () => { (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(() => finish(true)); };
      img.onerror = () => finish(false);
      const probeSrc = getSrc(item);
      const probeSet = carouselSrcSet(probeSrc);
      if (probeSet) {
        img.sizes = CAROUSEL_SIZES;
        img.srcset = probeSet;
      }
      img.src = optimizedCarouselSrc(probeSrc);
    }
  });
}

// 2026-12-24 (site session perf pass): only the video tiles near the visible
// viewport should download full clips. Off-screen tiles keep metadata (so
// dimensions/layout stay stable) and stay idle; within 250px they switch to
// preload="auto", load in full, and play; when they scroll back out they pause.
// Previously every <video autoPlay preload="auto"> in a mounted carousel
// downloaded simultaneously (~7MB of intro clips on the home page).
function CarouselVideoTile({ src, onError }: { src: string; onError: (e: React.SyntheticEvent<HTMLVideoElement>) => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setLoaded(true);
      setNear(true);
      return;
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setLoaded(true);
          setNear(true);
        } else {
          setNear(false);
        }
      },
      { rootMargin: "250px 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (loaded) {
      if (el.preload !== "auto") {
        el.preload = "auto";
        el.load();
      }
      if (near) el.play().catch(() => {});
      else el.pause();
    } else if (!near) {
      el.pause();
    }
  }, [loaded, near, src]);

  return (
    <video
      ref={ref}
      className="h-full w-auto max-w-none object-contain block"
      muted
      loop
      playsInline
      preload={loaded ? "auto" : "metadata"}
      tabIndex={-1}
      onError={onError}
    ><VideoSources src={src} /></video>
  );
}

/**
 * 2026-12-25 (Claude): standalone, lightweight readiness producer for a
 * carousel that intentionally stays lazy (below-fold carousels 2 and 3 defer
 * their own full preload behind an IntersectionObserver for bandwidth
 * pacing -- see the shouldLoad comment in SmoothCarousel below -- and that's
 * staying as-is). Per direct instruction, the splash should still wait for
 * "the first few images" on every home carousel, not only the one that's
 * already eager/above-the-fold. Rather than making a whole below-fold
 * carousel eager (which would undo that bandwidth-pacing work), this quietly
 * preloads just the first `count` tiles' images in the background on mount
 * and reports only that small slice to the page's readiness gate. The
 * carousel itself still mounts/loads lazily and independently; this never
 * touches its shouldLoad/ready state, and the browser cache means the real
 * carousel's own later preload of those same first few tiles is instant.
 */
export function CarouselFirstFewReadiness({ items, count = 4, readinessId }: { items: CarouselItem[]; count?: number; readinessId: string }) {
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);
  useRegisterReadiness(readinessId, ready, true, progress);

  useEffect(() => {
    let cancelled = false;
    const sample = Array.from(new Map(items.map((it) => [getSrc(it), it])).values()).slice(0, count);
    if (sample.length === 0) {
      setReady(true);
      return;
    }
    let done = 0;
    Promise.all(
      sample.map((it) =>
        preload(it, 3500).then(() => {
          done += 1;
          if (!cancelled) setProgress(done / sample.length);
        })
      )
    ).then(() => {
      if (!cancelled) setReady(true);
    });
    return () => {
      cancelled = true;
    };
    // items is a module-level constant (MIXED_CAROUSEL_2/3 in mixed-carousel.ts),
    // so including it here never causes an unwanted re-run.
  }, [items, count]);

  return null;
}

export function HomeVideoReadiness({ items, readinessId }: { items: CarouselItem[]; readinessId: string }) {
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);
  useRegisterReadiness(readinessId, ready, true, progress);

  useEffect(() => {
    const videoSrcs = Array.from(new Set(items.filter(isVideo).map((item) => getSrc(item))));
    if (videoSrcs.length === 0) {
      setProgress(1);
      setReady(true);
      return;
    }
    let cancelled = false;
    let finished = false;
    let done = 0;
    let next = 0;
    const finishAll = () => {
      if (cancelled || finished) return;
      finished = true;
      setProgress(1);
      setReady(true);
    };
    // 2027-01-02: hard cap so a slow mobile connection or a stalled video
    // request can never keep the splash readiness signal (and the home page)
    // waiting indefinitely.
    const hardCap = window.setTimeout(finishAll, 6000);
    const loadOne = async (src: string) => {
      const ctrl = new AbortController();
      const t = window.setTimeout(() => ctrl.abort(), 8000);
      try {
        const res = await fetch(src, { cache: "force-cache", signal: ctrl.signal });
        if (res.ok) await res.arrayBuffer();
      } catch {
        // A broken clip must never trap the splash gate.
      }
      window.clearTimeout(t);
      done += 1;
      if (!cancelled) setProgress(done / videoSrcs.length);
    };
    const worker = async () => {
      while (!cancelled) {
        const index = next++;
        if (index >= videoSrcs.length) return;
        await loadOne(videoSrcs[index]);
      }
    };
    Promise.all(
      Array.from({ length: Math.min(4, videoSrcs.length) }, () => worker())
    ).then(finishAll);
    return () => { cancelled = true; window.clearTimeout(hardCap); };
  }, [items]);

  return null;
}

export function SmoothCarousel({ items, className = "", speed = 0.859625, direction = "left", shuffleOnMount = false, onItemClick, readinessId, replacementPool, usedSrcs }: { items: CarouselItem[]; className?: string; speed?: number; direction?: "left" | "right"; shuffleOnMount?: boolean; onItemClick?: (src: string) => void; /** Opt-in: registers this carousel's preload-ready state with the page's loading gate (see usePageReadiness). Only the above-the-fold carousel on home/page.tsx passes this -- the others intentionally stay lazy/ungated, same as before. */ readinessId?: string; /** Full pool of extra items available when an unsafe tile is detected, so the flagged slot is swapped in place (never shrinks the list or breaks the pattern). */ replacementPool?: CarouselItem[]; /** Shared mutable set of srcs currently used across sibling carousels on the same page so replacements can never repeat another carousel's media. */ usedSrcs?: Set<string> }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);
  const periodRef = useRef(0);
  const paused = useRef(false);
  const sectionRef = useRef<HTMLDivElement>(null);
  const clickTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchStartX = useRef<number | null>(null);
  const dirRef = useRef(direction === "right" ? -1 : 1);
  const [list, setList] = useState<CarouselItem[]>(() => Array.from(new Map(items.map((item) => [getSrc(item), item])).values()));
  const [ready, setReady] = useState(false);
  const [preloadProgress, setPreloadProgress] = useState(0);
  // 2026-12-19 (Claude): used to be a hardcoded "doubled" (2x) list. On a
  // short list (or a very wide desktop window) 2 copies can be narrower than
  // the visible viewport, so the loop wraps before a full screen's worth of
  // track has scrolled past -- the tail end of the strip runs out of tiles
  // and shows empty track for a beat before the wrap catches up. That reads
  // exactly like "the carousel has gaps." Instead, measure the real rendered
  // width of one copy against the container and repeat the list as many
  // times as needed so there's always at least 2 full viewports of track,
  // regardless of list length or screen width.
  const [copies, setCopies] = useState(2);
  // 2026-12-20 (Claude): all 3 of the home page's SmoothCarousel instances
  // used to start their full preload (below) the instant the page mounted,
  // whether they were above the fold or 3 screens down. That meant up to 90
  // video tiles across all 3 carousels fighting for bandwidth at once on
  // first load. Gate the start of preloading behind an IntersectionObserver
  // with a large rootMargin, so a carousel starts downloading once it's
  // getting close (well before the user actually scrolls to it, so it's
  // still fully ready by the time it's on screen) instead of immediately on
  // mount regardless of position. A carousel that's already near the top on
  // load (e.g. the first one) still starts right away -- this only delays
  // the ones further down the page.
  // 2026-12-24 (site session): a carousel that opts into page-readiness gating
  // (readinessId passed, i.e. the above-the-fold home carousel) must start
  // preloading immediately -- while the splash overlay covers the page the
  // IntersectionObserver below does not fire in time, which deadlocked the
  // splash until the 9s failsafe. Loading eager here lets real readiness
  // resolve during the splash animation instead.
  const [shouldLoad, setShouldLoad] = useState(!!readinessId);

  // Report this carousel's own preload-done state to the page-level
  // readiness gate, when asked to (readinessId set). `ready` already means
  // "every tile in the current list has resolved its preload probe (or hit
  // the per-tile 3.5s cap)", the same signal this component already uses
  // internally to flip into its post-load layout-measuring effect below --
  // reusing it here means the splash gate and the carousel's own internal
  // logic can never disagree about what "ready" means.
  useRegisterReadiness(readinessId ?? "", ready, !!readinessId, preloadProgress);

  useEffect(() => { dirRef.current = direction === "right" ? -1 : 1; }, [direction]);

  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setShouldLoad(true); obs.disconnect(); } },
      { rootMargin: "800px 0px" }
    );
    obs.observe(sec);
    return () => obs.disconnect();
  }, []);

  // Tiles render immediately (strip is never blank while loading); scrolling
  // and the fade-in wait for preload (capped) so the strip is full at first
  // paint and never jumps. Broken tiles hide themselves onError.
  useEffect(() => {
    if (!shouldLoad) return;
    let cancelled = false;
    const base = Array.from(new Map(items.map((item) => [getSrc(item), item])).values());
    const finalList = shuffleOnMount ? reshuffleWithinType(base) : base;
    // reshuffle can repeat sources when a type has fewer items than slots; that is fine for the loop.
    setList(finalList);
    setReady(false);
    setPreloadProgress(0);
    setCopies(2);
    let done = 0;
    const total = finalList.length;
    Promise.all(
      finalList.map((it) =>
        preload(it, 3500).then((ok) => {
          done += 1;
          if (!cancelled && total > 0) setPreloadProgress(done / total);
          return ok;
        })
      )
    ).then((oks) => {
      if (cancelled) return;
      // Drop confirmed-broken tiles before the list is ever shown, so a dead
      // file never shows up as a gap. Fall back to the full list in the
      // (extremely unlikely) case every single tile failed, so the strip
      // isn't left completely empty.
      // Home mixed carousels must keep their 3-photos-then-video cycle: drop
      // only whole 4-tile cycles when a tile fails so the rhythm never breaks.
      const isMixedIntro = base.some((it) => typeof it !== "string" && it.type === "logo-intro");
      const survivors = isMixedIntro
        ? keepIntactCycles(finalList, oks, 4)
        : finalList.filter((_, idx) => oks[idx]);
      setList(survivors.length > 0 ? survivors : finalList);
      setPreloadProgress(1);
      setReady(true);
    });
    return () => { cancelled = true; };
  }, [items, shuffleOnMount, shouldLoad]);

  // Once the (at least 2x) list is laid out and ready, check whether one
  // copy of it is actually wide enough to cover the visible container twice
  // over (the minimum needed for the translateX wrap to always have a full
  // screen of track ahead of and behind the visible window). If not, bump
  // the copy count and let the DOM re-render with more repeats -- this runs
  // again on resize so rotating a phone or widening a browser window can't
  // reintroduce a gap either.
  useEffect(() => {
    if (!ready) return;
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;
    const measure = () => {
      const period = getLoopPeriod(track, list.length, copies);
      if (period <= 0) return;
      periodRef.current = period;
      // Keep the current translate normalized against the freshly measured
      // exact period (images/fonts can settle after the preload probe).
      offsetRef.current = wrapLoopOffset(offsetRef.current, period);
      const needed = requiredCopies(section.clientWidth, period, 2);
      if (needed > copies) setCopies(needed);
    };
    measure();
    const raf = requestAnimationFrame(measure);
    const ro = new ResizeObserver(measure);
    ro.observe(section);
    ro.observe(track);
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [ready, copies, list]);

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
      // Video tiles gate their own play/pause per-tile via CarouselVideoTile's
      // own IntersectionObserver (rootMargin 250px), so only visible/near tiles
      // download and play; no bulk play() over offscreen clips here.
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
        let period = periodRef.current;
        if (period <= 0) {
          period = getLoopPeriod(el, list.length, copies);
          periodRef.current = period;
        }
        if (period > 0) {
          // dirRef is +1 for left-moving (negative translate) and -1 for
          // right-moving (positive translate). Wrap always keeps the offset
          // in (-period, 0] so neither edge of the track can ever be exposed.
          const next = offsetRef.current - speed * dirRef.current;
          offsetRef.current = wrapLoopOffset(next, period);
          el.style.transform = `translateX(${offsetRef.current}px)`;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [speed, ready, list, copies]);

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
      const period = periodRef.current || (trackRef.current ? getLoopPeriod(trackRef.current, list.length, copies) : 0);
      offsetRef.current = wrapLoopOffset(offsetRef.current + dx * 2, period);
      if (trackRef.current) trackRef.current.style.transform = `translateX(${offsetRef.current}px)`;
    }
    touchStartX.current = null;
    if (clickTimer.current) clearTimeout(clickTimer.current);
    clickTimer.current = setTimeout(() => { paused.current = false; }, 3000);
  };

  const repeated: CarouselItem[] = [];
  for (let c = 0; c < copies; c++) repeated.push(...list);

  // 2027-01-01: rewrite of unsafe-tile handling. Dropping a cycle used to
  // shrink a 7-cycle home carousel down to 1 cycle (image+video repeating
  // back to back). Instead our caller can supply the full unused pool + a
  // shared used-src registry; a flagged tile is swapped in place for a brand
  // new unused, unflagged item of the same type, so list length, the 3-photo
  // + 1-video pattern, and cross-carousel uniqueness all hold forever.
  const typeOfItem = (item: CarouselItem) => (typeof item === "string" ? "photography" : item.type || "photography");
  const pickReplacement = (item: CarouselItem, current: CarouselItem[]): CarouselItem | null => {
    if (!replacementPool || replacementPool.length === 0) return null;
    const currentSrcs = new Set(current.map(getSrc));
    const wantedType = typeOfItem(item);
    const eligible = replacementPool.filter((candidate) => {
      const candSrc = getSrc(candidate);
      if (currentSrcs.has(candSrc)) return false;
      if (usedSrcs?.has(candSrc)) return false;
      if (isKnownFlaggedSrc(candSrc)) return false;
      return typeOfItem(candidate) === wantedType;
    });
    if (eligible.length === 0) return null;
    return eligible[Math.floor(Math.random() * eligible.length)];
  };
  const replaceUnsafe = (src: string) => {
    rememberFlaggedSrc(src);
    setList((prev) => {
      const idx = prev.findIndex((entry) => getSrc(entry) === src);
      if (idx < 0) return prev;
      const replacement = pickReplacement(prev[idx], prev);
      if (replacement) {
        const next = prev.slice();
        next[idx] = replacement;
        if (usedSrcs) {
          usedSrcs.delete(src);
          usedSrcs.add(getSrc(replacement));
        }
        return next;
      }
      if (usedSrcs) usedSrcs.delete(src);
      const isMixed = prev.some((it) => typeof it !== "string" && it.type === "logo-intro");
      const nextList = isMixed
        ? dropCycleContaining(prev, idx, 4)
        : prev.filter((entry) => getSrc(entry) !== src);
      return nextList.length > 0 ? nextList : prev;
    });
  };
  // NsfwImage reports the optimized URL it scanned (`/_next/image?url=…`).
  // Map it back to the original source path so a late scan from a shifted
  // index removes the photo that was actually flagged — never a neighbor.
  const sourceFromScanUrl = (scanned?: string): string => {
    if (!scanned) return "";
    let raw = scanned;
    if (raw.includes("/_next/image")) {
      try {
        const inner = new URL(raw, "https://www.wyzdesign.com").searchParams.get("url");
        if (inner) raw = inner;
      } catch { /* keep raw */ }
    }
    return raw;
  };

  return (
    <div ref={sectionRef} aria-hidden="true" className={`overflow-hidden ${CAROUSEL_H} ${className}`} onClick={handleClick} onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
      <div
        ref={trackRef}
        className="flex flex-nowrap items-start gap-4 pr-4 h-full will-change-transform cursor-pointer transition-opacity duration-500"
        style={{ opacity: ready ? 1 : 0 }}
        aria-hidden="true"
      >
        {/* 2026-12-20 (Claude): tiles (including real autoPlay <video> tags)
            used to render immediately regardless of shouldLoad, just hidden
            via the track's opacity:0 above. A mounted <video autoPlay> tag
            starts fetching data on its own the moment it exists in the DOM,
            no matter how "ready"/opacity gating is handled in JS -- so all 3
            home-page carousels were still fetching every video tile at once
            on mount, even though the IntersectionObserver gate above
            correctly delayed when *preloading* started. Not rendering any
            tiles at all until shouldLoad flips true means the real <video>
            tags for an off-screen carousel don't exist yet, so the browser
            has nothing to autoplay-fetch for it. The outer div above keeps
            its fixed CAROUSEL_H height regardless, so this causes no layout
            shift once tiles do mount. */}
        {shouldLoad && repeated.map((item, i) => {
          const src = getSrc(item);
          const srcSet = carouselSrcSet(src);
          const variantAvif = localVariantSrcSet(src, "avif");
          const variantWebp = localVariantSrcSet(src, "webp");
          const drop = (scanned?: string) => replaceUnsafe(sourceFromScanUrl(scanned) || src);
          return (
            <div key={`${i}-${src}`} className="group flex-none h-full relative overflow-hidden rounded-sm" onClick={onItemClick && !isVideo(item) ? () => onItemClick(src) : undefined}>
              {isVideo(item) ? (
                <CarouselVideoTile
                  src={src}
                  onError={(e) => { e.currentTarget.style.setProperty("visibility", "hidden"); }}
                />
              ) : isPhotographyTile(item) ? (
                <NsfwImage
                  src={optimizedCarouselSrc(src)}
                  srcSet={variantWebp || srcSet}
                  sizes={variantWebp || srcSet ? CAROUSEL_SIZES : undefined}
                  pictureAvif={variantAvif}
                  pictureWebp={variantWebp}
                  pictureSizes={CAROUSEL_SIZES}
                  alt={getAlt(item)}
                  wrapperClassName="relative inline-block overflow-hidden h-full"
                  className="h-full w-auto max-w-none object-contain block"
                  canReveal={false}
                  loading="eager"
                  hideUntilSafe
                  onNsfwDetected={drop}
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={optimizedCarouselSrc(src)}
                  srcSet={variantWebp || srcSet}
                  sizes={variantWebp || srcSet ? CAROUSEL_SIZES : undefined}
                  alt={getAlt(item)}
                  className="h-full w-auto max-w-none object-contain block"
                  draggable={false}
                  onError={(e) => { e.currentTarget.style.setProperty("visibility", "hidden"); }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function LogoCarousel({ items, speed = 0.859625 }: { items: { name: string; img: string }[]; speed?: number }) {
 const trackRef = useRef<HTMLDivElement>(null);
 const offsetRef = useRef(0);
 const periodRef = useRef(0);
 const paused = useRef(false);
 const sectionRef = useRef<HTMLDivElement>(null);
 const clickTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
 const touchStartX = useRef<number | null>(null);
 // 2026-12-19 (Claude): this strip used to render with next/image's default
 // `loading="lazy"`, no `priority`, and no ready-gating at all -- live check
 // on production showed every single logo tile stuck at naturalWidth 0 /
 // complete:false until the section was scrolled close enough to trigger the
 // browser's own lazy-load threshold. On an always-auto-scrolling marquee
 // that reads as the whole strip going blank (a huge gap) the moment anyone
 // lands near it, then logos popping in one by one while it's already
 // moving. Switched to the same pattern SmoothCarousel already uses: plain
 // eager <img> tags, preloaded and decoded up front, hidden (opacity 0)
 // until every logo is ready, then faded in all at once -- so the strip is
 // either fully there or not shown yet, never half-populated.
 const [ready, setReady] = useState(false);
 const [copies, setCopies] = useState(3);
 // 2026-12-20 (Claude): same fix as SmoothCarousel -- this strip sits far
 // down the home page but used to start fetching every logo the instant the
 // page mounted, competing with everything above it. Gate the start behind
 // an IntersectionObserver with a large rootMargin so it only begins once
 // it's getting close to view (still well before the user scrolls to it).
 const [shouldLoad, setShouldLoad] = useState(false);

 const dedupedLogos = Array.from(new Map(items.map((l) => [l.img, l])).values());
 // 2026-12-23 (Claude): this strip rendered `items` in whatever order the
 // caller's static array happened to list logos in -- same order every
 // single page load, unlike the photo/design carousels. Shuffle once per
 // mount (naming the state "uniqueLogos" so every existing use below keeps
 // working unchanged against the shuffled order).
 const [uniqueLogos, setUniqueLogos] = useState(dedupedLogos);
 useEffect(() => {
 setUniqueLogos(shuffleArray(dedupedLogos));
 // eslint-disable-next-line react-hooks/exhaustive-deps
 }, []);

 useEffect(() => {
 const sec = sectionRef.current;
 if (!sec) return;
 const obs = new IntersectionObserver(
   ([e]) => { if (e.isIntersecting) { setShouldLoad(true); obs.disconnect(); } },
   { rootMargin: "800px 0px" }
 );
 obs.observe(sec);
 return () => obs.disconnect();
 }, []);

 useEffect(() => {
 if (!shouldLoad) return;
 let cancelled = false;
 setReady(false);
 Promise.all(uniqueLogos.map((logo) => new Promise<boolean>((resolve) => {
 const img = new window.Image();
 const timer = setTimeout(() => resolve(true), 3500);
 img.onload = () => { clearTimeout(timer); resolve(true); };
 img.onerror = () => { clearTimeout(timer); resolve(false); };
 img.src = staticSrc(logo.img);
 }))).then((oks) => {
   if (cancelled) return;
   const survivors = uniqueLogos.filter((_, i) => oks[i]);
   if (survivors.length > 0 && survivors.length !== uniqueLogos.length) setUniqueLogos(survivors);
   setReady(true);
 });
 return () => { cancelled = true; };
 // eslint-disable-next-line react-hooks/exhaustive-deps
 }, [items, shouldLoad]);

 useEffect(() => {
 const sec = sectionRef.current;
 if (!sec) return;
 const obs = new IntersectionObserver(([e]) => { paused.current = !e.isIntersecting; }, { threshold: 0 });
 obs.observe(sec);
 return () => obs.disconnect();
 }, []);

 useEffect(() => {
 if (ready) paused.current = false;
 }, [ready]);

 useEffect(() => {
 if (!ready) return;
 const section = sectionRef.current;
 const track = trackRef.current;
 if (!section || !track) return;
 const measure = () => {
 const period = getLoopPeriod(track, uniqueLogos.length, copies);
 if (period <= 0) return;
 periodRef.current = period;
 offsetRef.current = -wrapLoopOffset(-offsetRef.current, period);
 const needed = requiredCopies(section.clientWidth, period, 3);
 if (needed > copies) setCopies(needed);
 };
 measure();
 const raf = requestAnimationFrame(measure);
 const ro = new ResizeObserver(measure);
 ro.observe(section);
 ro.observe(track);
 window.addEventListener("resize", measure);
 return () => {
   cancelAnimationFrame(raf);
   ro.disconnect();
   window.removeEventListener("resize", measure);
 };
 }, [ready, copies, uniqueLogos.length]);

 useEffect(() => {
 const el = trackRef.current;
 if (!el || !ready) return;
 let raf: number;
 const tick = () => {
 if (!paused.current && el) {
   let period = periodRef.current;
   if (period <= 0) {
     period = getLoopPeriod(el, uniqueLogos.length, copies);
     periodRef.current = period;
   }
   if (period > 0) {
     // offsetRef stays positive (distance scrolled); translateX is its
     // negative wrapped into (-period, 0] so the strip stays covered.
     offsetRef.current = -wrapLoopOffset(-(offsetRef.current + speed), period);
     el.style.transform = `translateX(${-offsetRef.current}px)`;
   }
 }
 raf = requestAnimationFrame(tick);
 };
 raf = requestAnimationFrame(tick);
 return () => cancelAnimationFrame(raf);
 }, [speed, ready, copies, uniqueLogos.length]);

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
 const period = periodRef.current || (trackRef.current ? getLoopPeriod(trackRef.current, uniqueLogos.length, copies) : 0);
 offsetRef.current = -wrapLoopOffset(-(offsetRef.current - dx * 2), period);
 if (trackRef.current) trackRef.current.style.transform = `translateX(${-offsetRef.current}px)`;
 }
 touchStartX.current = null;
 if (clickTimer.current) clearTimeout(clickTimer.current);
 clickTimer.current = setTimeout(() => { paused.current = false; }, 3000);
 };

 const repeated: { name: string; img: string }[] = [];
 for (let c = 0; c < copies; c++) repeated.push(...uniqueLogos);

 // 2027-01-01: logo strip +25% image height (uncropped, natural width).
 const logoH = "clamp(65px, 8.75vw, 105px)";
 const logoMaxW = "clamp(188px, 30vw, 325px)";
 const logoGap = "clamp(20px, 2.4vw, 44px)";
 const trackPad = "clamp(10px, 1.2vw, 16px)";
 return (
 // min-height tracks the clamp'd logo height + vertical padding so the strip
 // reserves exactly the right space while shouldLoad is false (no layout shift).
 <div ref={sectionRef} className="overflow-hidden" style={{ minHeight: "clamp(90px, 11.75vw, 145px)" }} onClick={handleClick} onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
  <div
   ref={trackRef}
   className="flex items-center will-change-transform cursor-pointer transition-opacity duration-500"
   style={{ opacity: ready ? 1 : 0, gap: logoGap, paddingTop: trackPad, paddingBottom: trackPad }}
  >
  {shouldLoad && repeated.map((logo, i) => (
  <div key={i} className="flex items-center justify-center opacity-70 hover:opacity-100 transition-all duration-300 hover:scale-[1.02]" style={{ flex: "0 0 auto" }}>
    {/* grayscale-by-default, full color on hover; plain eager img for ready-gating */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img
      src={staticSrc(logo.img)}
      alt={logo.name}
      draggable={false}
      className="wyz-client-logo w-auto object-contain grayscale hover:grayscale-0 dark:invert dark:hover:invert-0 transition-all duration-300"
      style={{ height: logoH, maxWidth: logoMaxW }}
      onError={(e) => { e.currentTarget.style.visibility = "hidden"; }}
    />
  </div>
  ))}
  </div>
  </div>
 );
}

export function VideoPlaylist({ videos, readinessId }: { videos: string[]; /** Opt-in page-readiness registration, see SmoothCarousel's readinessId. */ readinessId?: string }) {
 const videoRef = useRef<HTMLVideoElement>(null);
 const idxRef = useRef(0);
 const wrapRef = useRef<HTMLDivElement>(null);
 // 2026-12-24 (Claude): the hero video has no other "is it actually ready"
 // signal today (it just sets .src and calls .load()/.play()) -- add one
 // here so the home-page loading gate can wait on it too. Resolves on
 // loadeddata (first frame decodable) OR error (never hang the gate on a
 // broken clip) OR a 3s cap, matching the same "don't let one slow/broken
 // asset trap the whole page" philosophy as the carousel preload probe.
 const [videoReady, setVideoReady] = useState(!readinessId);
 useRegisterReadiness(readinessId ?? "", videoReady, !!readinessId);
 useEffect(() => {
   if (!readinessId) return;
   setVideoReady(false);
   const cap = window.setTimeout(() => setVideoReady(true), 3000);
   return () => window.clearTimeout(cap);
 }, [readinessId, videos]);

 const advance = useCallback(() => {
 idxRef.current = (idxRef.current + 1) % videos.length;
 const el = videoRef.current;
 if (el) {
 el.src = preferredVideoSrc(videos[idxRef.current]);
 el.load();
 el.play().catch(() => {});
 }
 }, [videos]);

 useEffect(() => {
 idxRef.current = 0;
 const el = videoRef.current;
 if (el && videos.length > 0) {
 el.src = preferredVideoSrc(videos[0]);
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
  onLoadedData={() => { if (readinessId) setVideoReady(true); }}
  onError={() => { if (readinessId) setVideoReady(true); }}
  // 2026-12-24 (Claude): this is the hero's own logo-intro video, already
  // the first thing visible on load (unlike the off-screen carousel tiles
  // below, which stay gated behind shouldLoad) -- "metadata" meant it
  // started playing off just the first frame and streamed the rest
  // just-in-time, which is exactly what read as stutter/skipping at the
  // very top of the page. "auto" has it buffer the whole (short) clip
  // before/while it starts, same fix as the carousel tiles.
  preload="auto"
  />
 </div>
 );
}