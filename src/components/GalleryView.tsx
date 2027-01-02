"use client";

import Image from "next/image";
import Link from "next/link";
import { staticSrc } from "@/lib/static-src";
import { localVariantSrcSet } from "@/lib/optimized-image";
import { useEffect, useMemo, useState } from "react";
import { FiChevronLeft, FiChevronRight, FiX } from "@/components/icons/wyz-icons";
import { MarqueeTitle } from "@/components/PhotographyCategoryRows";
// 2026-12-24 (Claude): optional per-image NSFW safety net (scanNsfw prop).
// GalleryView is shared by designs/gallery (logos/flyers/mockups -- never
// scan, keeps the nsfwjs model out of that bundle entirely) and
// events/gallery/[event] (real event photos of people). Event galleries
// were previously only protected by a whole-gallery keyword match on the
// label/slug (NsfwGalleryGate -> isNsfwGallery()); "BoW 3" proved that gap
// live -- a gallery whose name says nothing about its content rendered
// fully public topless bodypaint shots with zero gating. scanNsfw runs the
// same real client-side scanner used on /photography/archive and the
// photography category pages as a fallback for exactly that case: images
// stay blurred/tap-to-reveal if the scanner flags anything, even when the
// gallery's own label gave no warning.
import NsfwImage from "@/components/NsfwImage";
import { useNsfwSession } from "@/hooks/useNsfwSession";
import AgeGateModal from "@/components/AgeGateModal";
import PageLoadGate from "@/components/PageLoadGate";

export type GalleryItem = { src: string; title: string; sub: string };
export type GallerySibling = { href: string; label: string };

// 2026-12-24 (site session perf pass): the scanNsfw branch renders raw <img>
// elements via NsfwImage (it needs an element ref for client-side scanning),
// which bypassed Next's image optimizer -- route those srcs through
// /_next/image too so event gallery photos are resized/re-encoded/cached.
function optimizedGallerySrc(src: string, width = 828, quality = 75): string {
  if (!src || !(src.startsWith("http") || src.startsWith("/"))) return src;
  return `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=${quality}`;
}

type Props = {
  label: string;
  desc?: string;
  items: GalleryItem[];
  backHref: string;
  backLabel: string;
  siblings?: GallerySibling[];
  showFilters?: boolean;
  /** Safety-net per-image NSFW scan (see import comment above). Off by default. */
  scanNsfw?: boolean;
};

export default function GalleryView({
  label,
  desc,
  items: source,
  backHref,
  backLabel,
  siblings = [],
  showFilters = true,
  scanNsfw = false,
}: Props) {
  const [sub, setSub] = useState("All");
  const [idx, setIdx] = useState<number | null>(null);
  const nsfwSession = useNsfwSession();
  const [anyNsfwDetected, setAnyNsfwDetected] = useState(false);

  useEffect(() => {
    setAnyNsfwDetected(false);
  }, [label]);

  useEffect(() => {
    setSub("All");
    setIdx(null);
  }, [label]);

  const subs = useMemo(() => {
    const m = new Map<string, number>();
    for (const it of source) m.set(it.sub, (m.get(it.sub) || 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [source]);

  const items = useMemo(
    () => (showFilters && sub !== "All" ? source.filter((it) => it.sub === sub) : source),
    [source, sub, showFilters]
  );

  const open = (src: string) => {
    const i = items.findIndex((it) => it.src === src);
    setIdx(i >= 0 ? i : 0);
  };

  useEffect(() => {
    if (idx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIdx(null);
      if (e.key === "ArrowLeft") setIdx((i) => (i === null ? 0 : (i - 1 + items.length) % items.length));
      if (e.key === "ArrowRight") setIdx((i) => (i === null ? 0 : (i + 1) % items.length));
    };
    addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [idx, items.length]);

  const active = idx !== null ? items[idx] : null;

  return (
    <PageLoadGate label={`Loading ${label}`}>
    <div className="min-h-screen bg-white dark:bg-[#111] pb-28">
      <div className="pt-28">
        <h1><MarqueeTitle text={label.toUpperCase()} /></h1>
        <p className="text-[#666] dark:text-white/50 text-[16px] text-center max-w-2xl mx-auto mb-8 px-6">
          {desc ? `${desc} - ` : ""}{items.length} pieces
        </p>

        <div className="px-6 sm:px-10 lg:px-16 max-w-[120rem] mx-auto">
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 text-[#666] dark:text-white/55 hover:text-[#DF3131] text-[13px] mb-8 transition-colors"
          >
            <FiChevronLeft /> {backLabel}
          </Link>

          {scanNsfw && anyNsfwDetected && !nsfwSession.ageVerified && (
            <div className="mb-8 border border-[#DF3131]/30 bg-[#DF3131]/5 px-5 py-4 text-center">
              <p className="text-[13px] text-[#333] dark:text-white/80 mb-3">
                This gallery contains content flagged as 18+. Verify your age to view it unblurred.
              </p>
              <button
                onClick={nsfwSession.requestVerification}
                className="inline-block bg-[#DF3131] text-white px-5 py-2.5 font-heading font-bold tracking-[0.1em] uppercase text-[12px] hover:bg-[#B82020] transition-colors"
              >
                Verify Age
              </button>
            </div>
          )}

          {showFilters && subs.length > 1 && (
            <div className="flex flex-wrap items-center justify-center gap-3 mb-12">
              <button
                onClick={() => setSub("All")}
                className={`px-5 py-2.5 rounded-full text-[12px] font-bold tracking-[0.08em] uppercase transition-colors ${sub === "All" ? "bg-[#DF3131] text-white" : "bg-black/[0.04] text-[#666] hover:text-[#333] dark:bg-white/5 dark:text-white/60 dark:hover:text-white hover:text-white"}`}
              >
                All <span className="opacity-60">{source.length}</span>
              </button>
              {subs.map(([name, count]) => (
                <button
                  key={name}
                  onClick={() => setSub(name)}
                  className={`px-5 py-2.5 rounded-full text-[12px] font-bold tracking-[0.08em] uppercase transition-colors ${sub === name ? "bg-[#DF3131] text-white" : "bg-black/[0.04] text-[#666] hover:text-[#333] dark:bg-white/5 dark:text-white/60 dark:hover:text-white hover:text-white"}`}
                >
                  {name} <span className="opacity-60">{count}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {items.length === 0 ? (
          <p className="text-center text-[#999] dark:text-white/30 py-24">Nothing in this filter yet.</p>
        ) : (
          <div className="columns-1 xs:columns-2 sm:columns-2 md:columns-3 lg:columns-4 gap-5 sm:gap-6 lg:gap-8 px-6 sm:px-10 lg:px-16 max-w-[120rem] mx-auto">
            {items.map((it) => (
              <button
                key={it.src}
                onClick={() => open(it.src)}
                className="group mb-5 sm:mb-6 lg:mb-8 block w-full break-inside-avoid overflow-hidden rounded-xl bg-[#F5F5F3] dark:bg-white/[0.03] border border-[#E2E2E2] dark:border-white/10 hover:border-[#DF3131] transition-colors text-center"
              >
                {scanNsfw ? (
                  <NsfwImage
                    src={optimizedGallerySrc(it.src, 828)}
                    pictureAvif={localVariantSrcSet(it.src, "avif")}
                    pictureWebp={localVariantSrcSet(it.src, "webp")}
                    pictureSizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    alt={it.title}
                    canReveal={nsfwSession.ageVerified}
                    onNsfwDetected={() => setAnyNsfwDetected(true)}
                    loading="lazy"
                    wrapperClassName="relative block w-full overflow-hidden"
                    className="w-full h-auto object-contain"
                  />
                ) : (
                  <Image
                    src={staticSrc(it.src)}
                    alt={it.title}
                    width={900}
                    height={900}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    loading="lazy"
                    className="w-full h-auto object-contain"
                  />
                )}
                <span className="flex items-center justify-center gap-3 px-4 py-3">
                  <span className="text-[#555] dark:text-white/70 text-[12px] truncate">{it.title}</span>
                </span>
              </button>
            ))}
          </div>
        )}

        {siblings.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-3 mt-16 px-6">
            {siblings.map((s) => (
              <Link
                key={s.href}
                href={s.href}
                className="px-6 py-3 border border-[#E2E2E2] dark:border-white/15 text-[#666] dark:text-white/70 hover:text-[#333] dark:hover:text-white hover:border-[#DF3131] text-[12px] font-bold tracking-[0.1em] uppercase transition-colors"
              >
                {s.label}
              </Link>
            ))}
          </div>
        )}
      </div>

      {active && (
        <div
          className="fixed inset-0 z-[200] bg-black/95 flex items-center justify-center"
          onClick={() => setIdx(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`${label} image viewer`}
        >
          <button type="button" aria-label="Close viewer" className="absolute top-4 right-4 z-20 flex h-12 w-12 min-w-[48px] min-h-[48px] items-center justify-center rounded-full border border-white/25 bg-black/50 text-white/90 hover:bg-white/15 hover:text-white" onClick={(e) => { e.stopPropagation(); setIdx(null); }}>
            <FiX className="w-6 h-6" />
          </button>
          <button
            aria-label="Previous image"
            className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 text-white/60 hover:text-white z-10 min-w-[44px] min-h-[44px]"
            onClick={(e) => { e.stopPropagation(); setIdx((i) => (i === null ? 0 : (i - 1 + items.length) % items.length)); }}
          >
            <FiChevronLeft className="w-10 h-10" />
          </button>
          <div className="flex flex-col items-center gap-4 px-12 sm:px-16 max-h-full" onClick={(e) => e.stopPropagation()}>
            {scanNsfw ? (
              <NsfwImage
                src={optimizedGallerySrc(active.src, 1200)}
                pictureAvif={localVariantSrcSet(active.src, "avif")}
                pictureWebp={localVariantSrcSet(active.src, "webp")}
                pictureSizes="(max-width: 768px) 100vw, 1200px"
                alt={active.title}
                canReveal={nsfwSession.ageVerified}
                onNsfwDetected={() => setAnyNsfwDetected(true)}
                loading="eager"
                className="max-h-[76vh] w-auto object-contain"
              />
            ) : (
              <Image
                src={staticSrc(active.src)}
                alt={active.title}
                width={1400}
                height={1400}
                sizes="(max-width: 768px) 100vw, 1200px"
                className="max-h-[76vh] w-auto object-contain"
              />
            )}
            <div className="text-center">
              <p className="text-white text-sm">{active.title}</p>
              <p className="text-white/55 text-xs mt-1">{idx! + 1} / {items.length}</p>
            </div>
          </div>
          <button
            aria-label="Next image"
            className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 text-white/60 hover:text-white z-10 min-w-[44px] min-h-[44px]"
            onClick={(e) => { e.stopPropagation(); setIdx((i) => (i === null ? 0 : (i + 1) % items.length)); }}
          >
            <FiChevronRight className="w-10 h-10" />
          </button>
        </div>
      )}

      {scanNsfw && (
        <AgeGateModal
          open={nsfwSession.showModal}
          onClose={nsfwSession.closeModal}
          onVerified={nsfwSession.onVerified}
          categoryLabel={label}
        />
      )}
    </div>
    </PageLoadGate>
  );
}
