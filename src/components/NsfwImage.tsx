"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { logger } from "@/lib/logger";

interface NsfwImageProps {
  src: string;
  alt: string;
  className?: string;
  /** Optional override for the outer wrapper (defaults to inline-block shrink-to-fit). */
  wrapperClassName?: string;
  alwaysBlurred?: boolean;
  onNsfwDetected?: (src: string, label: string, confidence: number) => void;
  canReveal?: boolean;
  onReveal?: () => void;
  loading?: "lazy" | "eager";
  sizes?: string;
}

interface NsfwPrediction {
  className: string;
  probability: number;
}

type ScanResult = { nsfw: boolean; label: string; confidence: number };

// 2026-12-19 (Claude): module-level, shared across every NsfwImage instance
// on the page. Found by freezing the tab (confirmed via a hung
// Runtime.evaluate call) on /photography/Bodypaint: AutoScrollRow renders
// every album image 3 times for the seamless auto-scroll loop, and each of
// those <NsfwImage> instances used to call `await nsfwjs.load()` and run its
// own `model.classify()` independently, on its own onLoad. Across even a
// modestly sized gated album that's 3x redundant TensorFlow.js model loads
// per photo, times every photo, all firing within the same first paint --
// enough concurrent model loads to lock up the main thread completely (no
// screenshot, no script injection, nothing painted -- which reads to a
// visitor exactly like "the page/carousel is broken", not merely gappy).
// Fixed two ways: the model itself loads at most once per page
// (`getModel()` memoizes the promise), and a second map dedupes
// classification work per unique src so the 2nd and 3rd (tripled) copies of
// the same photo await the 1st copy's in-flight scan instead of starting
// their own.
let modelPromise: Promise<{ classify: (img: HTMLImageElement) => Promise<NsfwPrediction[]> }> | null = null;
function getModel() {
  if (!modelPromise) {
    modelPromise = import("nsfwjs").then((nsfwjs) => nsfwjs.load());
  }
  return modelPromise;
}

const scanPromises = new Map<string, Promise<ScanResult>>();
function scanOnce(src: string, img: HTMLImageElement): Promise<ScanResult> {
  const existing = scanPromises.get(src);
  if (existing) return existing;
  const promise = (async () => {
    const model = await getModel();
    const predictions = await model.classify(img);
    const nsfwPreds = predictions.filter(
      (p) => (p.className === "Porn" || p.className === "Sexy") && p.probability > 0.3
    );
    const totalNsfwConfidence = nsfwPreds.reduce((sum, p) => sum + p.probability, 0);
    const topNsfw = nsfwPreds.sort((a, b) => b.probability - a.probability)[0];
    if (totalNsfwConfidence > 0.65 && topNsfw) {
      return { nsfw: true, label: topNsfw.className, confidence: totalNsfwConfidence };
    }
    return { nsfw: false, label: "Neutral", confidence: 0 };
  })();
  scanPromises.set(src, promise);
  return promise;
}

/**
 * Image wrapper that runs nsfwjs classification client-side on load,
 * applies blur to NSFW-detected images, shows tap-to-reveal for
 * age-verified users, and caches results in localStorage.
 */
export default function NsfwImage({
  src,
  alt,
  className = "",
  wrapperClassName = "relative inline-block overflow-hidden",
  alwaysBlurred = false,
  onNsfwDetected,
  canReveal = false,
  onReveal,
  loading = "lazy",
  sizes,
}: NsfwImageProps) {
  const [isNsfw, setIsNsfw] = useState(alwaysBlurred);
  const [revealed, setRevealed] = useState(false);
  const [scanning, setScanning] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const scannedRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const cacheKey = `nsfw:${src}`;
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      try {
        const parsed = JSON.parse(cached) as { label: string; nsfw: boolean; ts: number };
        if (Date.now() - parsed.ts < 7 * 24 * 60 * 60 * 1000) {
          if (parsed.nsfw) {
            setIsNsfw(true);
            onNsfwDetected?.(src, parsed.label, 1);
          }
          scannedRef.current = true;
          return;
        }
      } catch { /* skip malformed cache */ }
    }
  }, [src, onNsfwDetected]);

  const scanImage = useCallback(async (img: HTMLImageElement) => {
    if (scannedRef.current || alwaysBlurred) return;
    scannedRef.current = true;
    setScanning(true);

    try {
      if (!img.complete) {
        await new Promise<void>((resolve) => {
          img.onload = () => resolve();
          img.onerror = () => resolve();
        });
      }

      const result = await scanOnce(src, img);

      if (result.nsfw) {
        setIsNsfw(true);
        onNsfwDetected?.(src, result.label, result.confidence);
      }
      localStorage.setItem(
        `nsfw:${src}`,
        JSON.stringify({ label: result.label, nsfw: result.nsfw, confidence: result.confidence, ts: Date.now() })
      );
    } catch (e) {
      logger.warn("nsfw-image", `Scan failed for ${src}: ${(e as Error).message}`);
    } finally {
      setScanning(false);
    }
  }, [src, alwaysBlurred, onNsfwDetected]);

  const handleReveal = useCallback(() => {
    setRevealed(true);
    onReveal?.();
  }, [onReveal]);

  const showBlur = (isNsfw || alwaysBlurred) && !revealed;

  return (
    // 2026-12-19 (Claude): used to put the caller's sizing className (e.g.
    // "h-full w-auto") on this wrapper div while hardcoding the actual
    // <img> to "w-full h-full object-cover". A width:auto div whose only
    // child is a width:100% img is a circular size dependency -- the div's
    // width depends on the img, the img's width depends on the div -- and
    // inside a shrink-to-fit flex item (AutoScrollRow's tiles) that's
    // exactly the kind of indeterminate sizing that can collapse to zero
    // width, which would look identical to the carousel "gap" bug just
    // fixed elsewhere, just for NSFW-gated photography rows specifically.
    // Putting the real sizing classes on the <img> itself (a replaced
    // element: height:100% + width:auto resolves cleanly and non-
    // circularly from its own intrinsic aspect ratio) and letting this
    // wrapper just shrink-to-fit removes the circularity entirely, and
    // switches from a cropping object-cover to object-contain so NSFW
    // photos render uncropped like every other photo on the site.
    <div className={wrapperClassName}>
      {/* eslint-disable-next-line @next/next/no-img-element -- needs a raw ref + onLoad gate for the NSFW blur overlay */}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading={loading}
        sizes={sizes}
        className={`${className} object-contain transition-all duration-500 ${
          showBlur ? "blur-xl scale-110" : ""
        }`}
        onLoad={() => {
          if (imgRef.current) {
            void scanImage(imgRef.current);
          }
        }}
      />

      {scanning && (
        <div className="absolute top-2 right-2 bg-black/60 text-[10px] text-white/60 px-2 py-1 font-mono z-10">
          SCANNING
        </div>
      )}

      {showBlur && canReveal && (
        <button
          onClick={(e) => { e.stopPropagation(); handleReveal(); }}
          className="absolute inset-0 z-20 flex items-center justify-center bg-black/20 hover:bg-black/30 transition-colors cursor-pointer group"
          aria-label="Tap to reveal content"
        >
          <div className="bg-[#DF3131]/90 text-white px-4 py-2 text-[12px] font-heading font-bold tracking-[0.1em] uppercase group-hover:bg-[#DF3131] transition-colors">
            TAP TO REVEAL
          </div>
        </button>
      )}

      {showBlur && !canReveal && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/30">
          <div className="bg-black/70 text-white/70 px-4 py-2 text-[11px] font-heading font-bold tracking-[0.1em] uppercase">
            18+ CONTENT
          </div>
        </div>
      )}
    </div>
  );
}
