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
  srcSet?: string;
  /** Prebuilt responsive variants (direct storage); emitted as <picture> sources. */
  pictureAvif?: string;
  pictureWebp?: string;
  pictureSizes?: string;
  /** Object-fit mode; defaults to contain so gated photos are never cropped. */
  fit?: "contain" | "cover";
  /** Keep the tile out of sight until the scan resolves safe (or removed by parent). */
  hideUntilSafe?: boolean;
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

// 2026-12-24 (site session perf/loading pass): run classification in a Web
// Worker so TensorFlow.js model loading/inference never blocks the main
// thread (page loading gate timers, image decode, scroll, taps). The main
// thread draws a 224px frame and transfers the RGBA buffer. If workers are
// unavailable/fail we fall back to the old main-thread path.
type WorkerReply = { id: number; predictions?: NsfwPrediction[]; error?: string };

let nsfwWorker: Worker | null = null;
let workerBroken = false;
let nextWorkerId = 1;
const workerPending = new Map<number, { resolve: (p: NsfwPrediction[]) => void; reject: (e: Error) => void }>();

function rejectWorkerPending(message: string) {
  for (const pending of workerPending.values()) pending.reject(new Error(message));
  workerPending.clear();
}

function getNsfwWorker(): Worker | null {
  if (workerBroken) return null;
  if (typeof Worker === "undefined") {
    workerBroken = true;
    return null;
  }
  if (nsfwWorker) return nsfwWorker;
  try {
    const worker = new Worker(new URL("../lib/nsfw-worker.ts", import.meta.url));
    worker.onmessage = (event: MessageEvent<WorkerReply>) => {
      const reply = event.data;
      const pending = workerPending.get(reply.id);
      if (!pending) return;
      workerPending.delete(reply.id);
      if (reply.error) pending.reject(new Error(reply.error));
      else pending.resolve(reply.predictions || []);
    };
    worker.onerror = () => {
      workerBroken = true;
      nsfwWorker = null;
      rejectWorkerPending("NSFW worker failed");
      try { worker.terminate(); } catch { /* ignore */ }
    };
    nsfwWorker = worker;
    return worker;
  } catch {
    workerBroken = true;
    return null;
  }
}

function classifyWithWorker(img: HTMLImageElement | HTMLCanvasElement): Promise<NsfwPrediction[]> {
  const worker = getNsfwWorker();
  if (!worker) return Promise.reject(new Error("NSFW worker unavailable"));
  const size = 224;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return Promise.reject(new Error("Canvas unavailable"));
  ctx.drawImage(img, 0, 0, size, size);
  const imageData = ctx.getImageData(0, 0, size, size);
  const data = new Uint8Array(imageData.data.buffer);
  return new Promise((resolve, reject) => {
    const id = nextWorkerId++;
    workerPending.set(id, { resolve, reject });
    try {
      worker.postMessage({ id, width: size, height: size, data }, [data.buffer]);
    } catch (e) {
      workerPending.delete(id);
      reject(e as Error);
    }
  });
}

async function classifyImage(img: HTMLImageElement | HTMLCanvasElement): Promise<NsfwPrediction[]> {
  try {
    return await classifyWithWorker(img);
  } catch {
    const model = await getModel();
    // nsfwjs types say HTMLImageElement, but tf.fromPixels accepts a canvas too.
    return model.classify(img as HTMLImageElement);
  }
}

// Snapshot the pixels at scan time so a later src swap / list reorder on the
// same DOM node can never classify the wrong photo under an old cache key.
function snapshotForScan(img: HTMLImageElement): HTMLCanvasElement | HTMLImageElement {
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 224;
    canvas.height = 224;
    const ctx = canvas.getContext("2d");
    if (!ctx) return img;
    ctx.drawImage(img, 0, 0, 224, 224);
    return canvas;
  } catch {
    return img;
  }
}

const scanPromises = new Map<string, Promise<ScanResult>>();

// Small queue + yield between jobs so bursts of visible images never starve
// the main thread even if the worker falls back to main-thread inference.
const scanQueue: Array<() => void> = [];
let activeScans = 0;
const MAX_CONCURRENT_SCANS = 2;

function enqueueScan<T>(task: () => Promise<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const run = () => {
      activeScans += 1;
      window.setTimeout(() => {
        task()
          .then(resolve, reject)
          .finally(() => {
            activeScans -= 1;
            const next = scanQueue.shift();
            if (next) window.setTimeout(next, 40);
          });
      }, 0);
    };
    if (activeScans < MAX_CONCURRENT_SCANS) run();
    else scanQueue.push(run);
  });
}

function scanOnce(src: string, img: HTMLImageElement | HTMLCanvasElement): Promise<ScanResult> {
  const existing = scanPromises.get(src);
  if (existing) return existing;
  const promise = enqueueScan(async () => {
    const predictions = await classifyImage(img);
    const nsfwPreds = predictions.filter(
      (p) => (p.className === "Porn" || p.className === "Sexy") && p.probability > 0.3
    );
    const totalNsfwConfidence = nsfwPreds.reduce((sum, p) => sum + p.probability, 0);
    const topNsfw = nsfwPreds.sort((a, b) => b.probability - a.probability)[0];
    if (totalNsfwConfidence > 0.65 && topNsfw) {
      return { nsfw: true, label: topNsfw.className, confidence: totalNsfwConfidence };
    }
    return { nsfw: false, label: "Neutral", confidence: 0 };
  });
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
  srcSet,
  pictureAvif,
  pictureWebp,
  pictureSizes,
  fit = "contain",
  hideUntilSafe = false,
}: NsfwImageProps) {
  const [isNsfw, setIsNsfw] = useState(alwaysBlurred);
  const [revealed, setRevealed] = useState(false);
  const [scanning, setScanning] = useState(false);
  // 2026-12-24 (site session safety pass): until a scan resolves (or a cached
  // result is loaded), keep the image blurred. Previously a first-time visitor
  // saw the raw image unblurred for the whole worker/model scan window before
  // a flag could possibly apply. Now pending = blurred/safe resting state,
  // unblurring only once classified safe (or age-verified tap-to-reveal).
  const [scanResolved, setScanResolved] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const scannedRef = useRef(false);
  const srcRef = useRef(src);
  srcRef.current = src;
  const mountedRef = useRef(true);
  const onDetectedRef = useRef(onNsfwDetected);
  useEffect(() => { onDetectedRef.current = onNsfwDetected; }, [onNsfwDetected]);
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  useEffect(() => {
    setIsNsfw(alwaysBlurred);
    setRevealed(false);
    setScanning(false);
    setScanResolved(false);
    scannedRef.current = false;
    if (typeof window === "undefined") return;
    const cacheKey = `nsfw:${src}`;
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      try {
        const parsed = JSON.parse(cached) as { label: string; nsfw: boolean; ts: number };
        if (Date.now() - parsed.ts < 7 * 24 * 60 * 60 * 1000) {
          if (parsed.nsfw) {
            setIsNsfw(true);
            onDetectedRef.current?.(src, parsed.label, 1);
          }
          scannedRef.current = true;
          setScanResolved(true);
          return;
        }
      } catch { /* skip malformed cache */ }
    }
  }, [src, alwaysBlurred]);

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

      const scanSrc = src;
      const snapshot = snapshotForScan(img);
      const result = await scanOnce(scanSrc, snapshot);

      localStorage.setItem(
        `nsfw:${scanSrc}`,
        JSON.stringify({ label: result.label, nsfw: result.nsfw, confidence: result.confidence, ts: Date.now() })
      );
      // Ignore a result whose image already changed / unmounted; only the
      // currently displayed src may react to it.
      if (srcRef.current !== scanSrc || !mountedRef.current) return;
      if (result.nsfw) {
        setIsNsfw(true);
        onDetectedRef.current?.(scanSrc, result.label, result.confidence);
      }
    } catch (e) {
      logger.warn("nsfw-image", `Scan failed for ${src}: ${(e as Error).message}`);
    } finally {
      if (srcRef.current === src && mountedRef.current) {
        setScanning(false);
        setScanResolved(true);
      }
    }
  }, [src, alwaysBlurred]);

  const handleReveal = useCallback(() => {
    setRevealed(true);
    onReveal?.();
  }, [onReveal]);

  // If the browser already had the image cached before hydration attached
  // onLoad, kick off the scan from the effect instead of leaving it pending.
  useEffect(() => {
    const img = imgRef.current;
    if (!img || scannedRef.current || alwaysBlurred) return;
    if (img.complete && img.naturalWidth > 0) {
      void scanImage(img);
    }
  }, [scanImage, alwaysBlurred]);

  const pendingScan = !alwaysBlurred && !scanResolved;
  const confirmedBlur = isNsfw || alwaysBlurred;
  const showBlur = (confirmedBlur || pendingScan) && !revealed;
  const hiddenForSafety = hideUntilSafe && !revealed && (pendingScan || (confirmedBlur && !canReveal));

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
    // wrapper just shrink-to-fit removes the circularity entirely.
    <div className={wrapperClassName} data-nsfw-pending={pendingScan ? "true" : "false"}>
      <picture style={{ display: "contents" }}>
        {pictureAvif && <source srcSet={pictureAvif} sizes={pictureSizes || sizes || "100vw"} type="image/avif" />}
        {pictureWebp && <source srcSet={pictureWebp} sizes={pictureSizes || sizes || "100vw"} type="image/webp" />}
      {/* eslint-disable-next-line @next/next/no-img-element -- needs a raw ref + onLoad gate for the NSFW blur overlay */}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading={loading}
        sizes={pictureSizes || sizes}
        srcSet={pictureWebp || srcSet}
        className={`${className} ${fit === "cover" ? "object-cover" : "object-contain"} transition-all duration-500 ${
          hiddenForSafety ? "opacity-0" : ""
        } ${showBlur && !hideUntilSafe ? "blur-xl scale-110" : ""}`}
        onLoad={() => {
          if (imgRef.current) {
            void scanImage(imgRef.current);
          }
        }}
        onError={() => {
          setScanning(false);
          setScanResolved(true);
        }}
      />
      </picture>

      {!hideUntilSafe && scanning && (
        <div className="absolute top-2 right-2 bg-black/60 text-[10px] text-white/60 px-2 py-1 font-mono z-10">
          SCANNING
        </div>
      )}

      {!hideUntilSafe && confirmedBlur && !revealed && canReveal && (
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

      {!hideUntilSafe && confirmedBlur && !revealed && !canReveal && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/30">
          <div className="bg-black/70 text-white/70 px-4 py-2 text-[11px] font-heading font-bold tracking-[0.1em] uppercase">
            18+ CONTENT
          </div>
        </div>
      )}
    </div>
  );
}
