"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useRef } from "react";
import HeroDots from "@/components/HeroDots";
import ScrollReveal from "@/components/ScrollReveal";
import NsfwImage from "@/components/NsfwImage";
import AgeGateModal from "@/components/AgeGateModal";
import PageLoadGate from "@/components/PageLoadGate";
import { useNsfwSession } from "@/hooks/useNsfwSession";
import { useRegisterReadiness } from "@/hooks/usePageReadiness";
import { FiChevronLeft, FiX, FiChevronRight, FiSearch } from "@/components/icons/wyz-icons";
import DATED_ALBUMS from "@/lib/data/dated-albums.json";
import { optimizedImageUrl } from "@/lib/optimized-image";

// 2026-12-24 (Claude): local-path images go through next/image's own
// optimizer automatically; these album covers/photos are remote
// (minio.wyzmind.tech, already in next.config's images.remotePatterns),
// served at their original full capture resolution with no resizing at
// all -- which is what Torree flagged as "they all load super slow on
// archive page". Routing them through Next's own /_next/image endpoint
// (same mechanism src/components/SafeImage.tsx uses for local paths, just
// applied here to a remote host that's already allow-listed) gets them
// resized + re-encoded + cached server-side instead of shipping the raw
// original to every visitor.
function optimizedRemote(src: string, width: number, quality = 75): string {
  if (!src) return src;
  return optimizedImageUrl(src, width, quality);
}

// 2027-01-01: cover cards are ~210px wide; offer 256w/384w only (never 640w:
// a few huge source covers make the optimizer fall back to the raw 300-400KB
// webp at 640w). Sizes lets phones pick the tiny candidate.
function optimizedRemoteSrcSet(src: string, widths: number[], quality = 75): string {
  return widths.map((w) => `${optimizedRemote(src, w, quality)} ${w}w`).join(", ");
}

type DatedAlbum = {
  slug: string;
  label: string;
  date: string;
  stills: number;
  videos: number;
  rated4plus: number;
  tags: string[];
  year: string;
  cover?: string;
};

function fmtShortDate(s: string) {
  if (!s) return "Undated";
  const parts = s.split("-");
  if (parts.length === 3 && parts[0].length === 4) {
    return `${parts[1]}.${parts[2]}.${parts[0].slice(2)}`;
  }
  const d = new Date(s + "T00:00:00");
  if (Number.isNaN(d.getTime())) return s;
  return `${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}.${String(d.getFullYear()).slice(2)}`;
}

/** Keeps the archive loading gate up until every rendered cover image has
 * finished loading and its NSFW scan has resolved (no blurred/SCANNING or
 * half-loaded placeholders left when the page reveals). */
function ArchiveScanReadiness() {
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);
  useRegisterReadiness("archive-nsfw-scan", ready, true, progress);

  useEffect(() => {
    const started = Date.now();
    /* eslint-disable-next-line prefer-const */
    let iv: number | undefined;
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      if (iv !== undefined) window.clearInterval(iv);
      setProgress(1);
      setReady(true);
    };
    // 2027-01-01: only wait for covers currently in (or just around) the
    // viewport. Waiting for all ~230 mounted covers' NSFW scans held the gate
    // ~12s; off-screen covers are lazy-loaded and stay blurred/pending (a safe
    // resting state) until they scroll in and scan.
    const tick = () => {
      const nodes = Array.from(document.querySelectorAll<HTMLElement>("main [data-nsfw-pending]"));
      if (nodes.length === 0) {
        if (Date.now() - started > 400) finish();
        return;
      }
      const vh = window.innerHeight;
      const near = nodes.filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && r.bottom > -150 && r.top < vh + 150;
      });
      if (near.length === 0) {
        if (Date.now() - started > 400) finish();
        return;
      }
      const done = near.filter((el) => el.getAttribute("data-nsfw-pending") !== "true").length;
      setProgress(done / near.length);
      if (done === near.length) finish();
    };
    tick();
    iv = window.setInterval(tick, 150);
    // Never let the NSFW model download/shuffle hold the whole archive gate:
    // covers keep their safe blurred-pending state until each scan resolves.
    const cap = window.setTimeout(finish, 1500);
    return () => {
      if (iv !== undefined) window.clearInterval(iv);
      window.clearTimeout(cap);
    };
  }, []);

  return null;
}

export default function PhotographyArchivePage() {
  const albums = DATED_ALBUMS as DatedAlbum[];
  const years = useMemo(() => Array.from(new Set(albums.map((a) => a.year).filter(Boolean))).sort().reverse(), [albums]);
  const [year, setYear] = useState<string>("all");
  const [yearStart, setYearStart] = useState(0);
  const [q, setQ] = useState("");
  const visibleYears = 4;
  const maxYearStart = Math.max(0, years.length - visibleYears);
  const [active, setActive] = useState<DatedAlbum | null>(null);
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [idx, setIdx] = useState<number | null>(null);
  // 2026-12-24 (Claude): "should not be showing full nudity unless gated
  // period" -- these dated folders have no category/tag convention
  // (confirmed: zero matches for bodypaint/boudoir/nude/etc. across every
  // cover, tag, and label in dated-albums.json), so there's no filename to
  // gate on the way /photography's category grid does. NsfwImage runs the
  // same client-side nsfwjs scan used on those gated categories on every
  // cover and every opened photo here instead, blurring anything it flags
  // regardless of which folder it came from.
  const nsfwSession = useNsfwSession();
  const [anyNsfwInGallery, setAnyNsfwInGallery] = useState(false);
  // 2027-01-01: render the album grid in batches of 24 and load the next batch
  // as the sentinel scrolls near — 301 eager covers hammered the image
  // optimizer + NSFW scan queue and pushed first paint to ~12s.
  const [visibleCount, setVisibleCount] = useState(24);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return albums.filter((a) => {
      if (year !== "all" && a.year !== year) return false;
      if (!needle) return true;
      return `${a.label} ${a.date} ${fmtShortDate(a.date)} ${a.slug} ${a.tags.join(" ")}`.toLowerCase().includes(needle);
    });
  }, [albums, year, q]);

  useEffect(() => {
    setVisibleCount(24);
  }, [year, q]);

  useEffect(() => {
    if (visibleCount >= filtered.length) return;
    const el = sentinelRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisibleCount((c) => Math.min(filtered.length, c + 24));
        }
      },
      { rootMargin: "1200px 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [visibleCount, filtered.length]);

  // 2026-12-25 (Claude): scroll-lock slideshow viewer. Body scroll is
  // locked while the viewer is open so the page behind doesn't move.
  useEffect(() => {
    if (!active) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [active]);

  // 2026-12-26 (Claude): this was the actual bug behind "Gallery is being
  // prepared" showing for literally every album, regardless of backend
  // health -- nothing in this file ever called setImages/setIdx, so
  // `images` stayed permanently `[]` and the empty-state branch was the
  // only one that could ever render. DATED_ALBUMS entries don't carry a
  // full per-photo list (just `stills`/`videos` counts and one `cover`
  // URL) -- but `cover` is always that date's `_001` file
  // (".../dated-YYYY-MM-DD-YYYY-MM-DD/YYYY-MM-DD_001.webp"), and the
  // network tab confirms the rest of a date's stills are the same path
  // with `_002`, `_003`, ... up to `stills`, zero-padded to 3 digits --
  // so the full list is derivable from `cover` + `stills` without a new
  // API. Resets state on close too so a stale image/index from the
  // previous album can never flash before the new one's data is ready.
  useEffect(() => {
    if (!active) {
      setImages([]);
      setIdx(null);
      setAnyNsfwInGallery(false);
      return;
    }
    setLoading(true);
    const match = active.cover?.match(/^(.*_)(\d+)(\.\w+)$/);
    const list = match
      ? Array.from({ length: Math.max(1, active.stills) }, (_, i) =>
          `${match[1]}${String(i + 1).padStart(match[2].length, "0")}${match[3]}`
        )
      : active.cover
        ? [active.cover]
        : [];
    setImages(list);
    setIdx(list.length > 0 ? 0 : null);
    setAnyNsfwInGallery(false);
    setLoading(false);
  }, [active]);

  // 2026-12-25 (Claude): auto-scroll the filmstrip so the active
  // thumbnail is always in view, centered when possible.
  const filmstripRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!active || idx === null) return;
    const strip = filmstripRef.current;
    if (!strip) return;
    const thumb = strip.children[idx] as HTMLElement | undefined;
    if (!thumb) return;
    const target = thumb.offsetLeft - (strip.clientWidth - thumb.clientWidth) / 2;
    strip.scrollTo({ left: Math.max(0, target), behavior: "smooth" });
  }, [active, idx]);

  // Preload the neighbors of the current image so arrow navigation is instant
  // (through the optimizer at the same 1200w URL the viewer requests — raw
  // originals here downloaded multi-MB files for nothing).
  useEffect(() => {
    if (!active || idx === null || images.length < 2) return;
    const next = new window.Image();
    next.src = optimizedRemote(images[(idx + 1) % images.length], 1200);
    const prev = new window.Image();
    prev.src = optimizedRemote(images[(idx - 1 + images.length) % images.length], 1200);
  }, [active, images, idx]);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
      if (idx !== null && e.key === "ArrowRight") setIdx((i) => (i === null || !images.length ? i : (i + 1) % images.length));
      if (idx !== null && e.key === "ArrowLeft") setIdx((i) => (i === null || !images.length ? i : (i - 1 + images.length) % images.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, images.length, idx]);

  return (
    // 2026-12-27 (Claude): this was `waitForAllMedia mediaCapMs={45000}
    // failsafeMs={45000}` -- the only page on the site with either prop
    // set that high (every sibling gallery page -- /photography,
    // /photography/[category], /merch, /designs, /events/* -- uses the
    // plain default, which only waits on media already in the viewport).
    // With 301 dated albums' worth of cover images + the NSFW-scan
    // readiness below both gated behind it, this page was genuinely
    // hitting close to the full 45-second ceiling on a fresh load,
    // leaving visitors staring at a blank spinner for that long before
    // anything appeared. The component's own blur-pending state is
    // already a safe resting state for unscanned images (see
    // PageLoadGate.tsx's media-readiness comment), so there's no safety
    // reason to hold the reveal that long -- reverted to the default
    // visible-media-only gating + the component's normal 4s/6s caps,
    // matching every other gallery page.
    <PageLoadGate label="Loading photo archive">
    <main className="min-h-screen bg-page text-heading">
      <ArchiveScanReadiness />
      <section className="relative overflow-hidden pt-28 pb-14 md:pt-36 md:pb-20">
        <HeroDots />
        <div className="relative z-10 mx-auto max-w-6xl px-6 text-center">
          <Link href="/photography" className="inline-flex items-center gap-2 text-sm tracking-[0.2em] uppercase text-muted hover:text-heading transition-colors mb-8">
            <FiChevronLeft /> Photography
          </Link>
          <p className="text-xs tracking-[0.35em] uppercase text-muted mb-4">WYZ Photo Archive</p>
          <h1 className="font-[family-name:var(--font-cinzel)] text-4xl md:text-6xl leading-[1.05] tracking-wide">Archive by Date</h1>
          <p className="mt-6 max-w-2xl mx-auto text-body leading-relaxed">
            Date-first archive view. Every shoot is organized by capture date so the work stays easy to find, browse, and reference.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <div className="rounded-full border border-[var(--color-border-subtle)] px-4 py-2 text-sm text-muted">{albums.length} dated albums</div>
            <div className="rounded-full border border-[var(--color-border-subtle)] px-4 py-2 text-sm text-muted">{albums.reduce((s, a) => s + (a.stills || 0), 0).toLocaleString()} photos</div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <ScrollReveal>
          <div className="relative mb-10 overflow-hidden rounded-2xl border border-[var(--color-border-subtle)] bg-black/[0.025] dark:bg-white/[0.035] p-2 sm:p-4 shadow-[0_18px_50px_-34px_rgba(0,0,0,0.5)]">
            <div className="pointer-events-none absolute -top-24 right-1/4 h-40 w-40 rounded-full bg-[#DF3131]/10 blur-3xl" />
            <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#DF3131]/70 to-transparent" />

            <div className="relative flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <div className="flex min-w-0 flex-1 items-center gap-0.5 sm:gap-1">
                  <button
                    onClick={() => setYearStart((s) => Math.max(0, s - 1))}
                    disabled={yearStart === 0}
                    aria-label="Previous years"
                    className="flex h-11 w-9 sm:w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--color-border-subtle)] text-muted transition-all hover:text-heading hover:border-heading/40 disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <FiChevronLeft className="w-4 h-4" />
                  </button>
                  <div className="relative min-w-0 flex-1 overflow-hidden">
                    <div
                      className="flex transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                      style={{ transform: `translateX(-${yearStart * 25}%)` }}
                    >
                      {years.map((y) => (
                        <div key={y} className="w-1/4 shrink-0 px-0.5">
                          <button
                            onClick={() => setYear(year === y ? "all" : y)}
                            aria-pressed={year === y}
                            className={`w-full rounded-xl px-0.5 sm:px-1 py-2.5 text-[10px] sm:text-[13px] font-bold tracking-[0.02em] sm:tracking-[0.08em] border transition-all duration-300 ${
                              year === y
                                ? "bg-heading text-page border-heading shadow-sm"
                                : "border-transparent bg-black/[0.04] dark:bg-white/[0.06] text-muted hover:text-heading hover:bg-black/[0.07] dark:hover:bg-white/[0.1]"
                            }`}
                          >
                            {y}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={() => setYearStart((s) => Math.min(maxYearStart, s + 1))}
                    disabled={yearStart >= maxYearStart}
                    aria-label="Next years"
                    className="flex h-11 w-9 sm:w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--color-border-subtle)] text-muted transition-all hover:text-heading hover:border-heading/40 disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <FiChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="relative w-full shrink-0 lg:w-72">
                <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search dates or tags..."
                  aria-label="Search albums"
                  className="w-full rounded-xl border border-[var(--color-border-subtle)] bg-transparent py-2.5 pl-10 pr-10 text-sm text-heading placeholder:text-muted outline-none transition-colors focus:border-[#DF3131]/60"
                />
                {q && (
                  <button
                    onClick={() => setQ("")}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted transition-colors hover:text-heading hover:bg-black/[0.05] dark:hover:bg-white/[0.08]"
                  >
                    <FiX className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="relative mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-muted">
              <span>{filtered.length} of {albums.length} albums</span>
              <span className="flex items-center gap-2">
                {year === "all" ? "All years" : year}
                {q && <span className="text-[#DF3131]">/ {q}</span>}
              </span>
            </div>
          </div>
        </ScrollReveal>

        {/* Collage masonry: every card sizes to its cover's own aspect ratio
            (no letterboxed bars), covers fill their frame edge to edge, and a
            compact date/stats stack slides up over an 80% black hover overlay. */}
        <div className="columns-2 sm:columns-3 lg:columns-4 xl:columns-5 gap-4 sm:gap-5">
          {filtered.slice(0, visibleCount).map((album) => {
            const extraTags = album.tags.filter((t) => t !== "dated").slice(0, 2);
            return (
              <button key={album.slug} onClick={() => setActive(album)}
                className="group relative mb-4 sm:mb-5 block w-full break-inside-avoid overflow-hidden rounded-xl border border-[var(--color-border-subtle)] bg-black text-left">
                {album.cover ? (
                  <NsfwImage
                    src={optimizedRemote(album.cover, 384)}
                    srcSet={optimizedRemoteSrcSet(album.cover, [256, 384])}
                    sizes="(max-width:640px) 50vw, (max-width:1024px) 33vw, (max-width:1280px) 25vw, 210px"
                    alt={`${fmtShortDate(album.date)} cover`}
                    canReveal={nsfwSession.ageVerified}
                    loading="lazy"
                    fit="cover"
                    onNsfwDetected={() => setAnyNsfwInGallery(true)}
                    wrapperClassName="block w-full overflow-hidden"
                    className="block w-full h-auto transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="aspect-[4/5] w-full bg-gradient-to-br from-[#DF3131]/25 via-[#1C1C1E] to-[#C9A227]/25 flex flex-col items-center justify-center gap-1 px-1 sm:px-4 text-center">
                    <span className="font-heading font-black text-[clamp(13px,4.4vw,24px)] text-white/90 leading-none">{fmtShortDate(album.date)}</span>
                    <span className="text-[8px] sm:text-[10px] tracking-[0.06em] sm:tracking-[0.25em] uppercase text-white/60">{album.videos > 0 ? "Video inside" : "Coming soon"}</span>
                  </div>
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent sm:hidden" />
                <div className="pointer-events-none absolute inset-0 hidden bg-black/80 opacity-0 transition-opacity duration-500 ease-out sm:block sm:group-hover:opacity-100" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 translate-y-0 p-3 text-left opacity-100 transition-all duration-500 ease-out sm:translate-y-6 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100">
                  <p className="font-heading text-[11px] sm:text-[12px] font-bold tracking-[0.18em] uppercase text-white">
                    {fmtShortDate(album.date)}
                  </p>
                  <p className="mt-1 text-[10px] sm:text-[11px] leading-snug text-white/75">
                    {album.stills.toLocaleString()} photo{album.stills === 1 ? "" : "s"}
                    {album.videos ? ` · ${album.videos} video${album.videos === 1 ? "" : "s"}` : ""}
                    {album.rated4plus ? ` · ${album.rated4plus} top picks` : ""}
                    {extraTags.length > 0 ? ` · ${extraTags.join(" · ")}` : ""}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {filtered.length > visibleCount && (
          <div ref={sentinelRef} className="h-10" aria-hidden="true" />
        )}

        {filtered.length === 0 && (
          <div className="rounded-2xl border border-[var(--color-border-subtle)] p-10 text-center text-muted">No albums match that filter.</div>
        )}
      </section>

      {/* 2026-12-25 (Claude): scroll-locked slideshow viewer. One large
          image, an unlimited filmstrip below it, arrow/close controls,
          keyboard nav. The whole page behind is scroll-locked while open. */}
      {active && (
        <div className="fixed inset-0 z-[120] bg-black/95 flex flex-col" role="dialog" aria-modal="true" aria-label="Album slideshow">
          <div className="flex items-center justify-between gap-4 px-4 md:px-8 py-4 border-b border-white/10">
            <div className="min-w-0 text-center flex-1">
              <p className="text-[11px] tracking-[0.25em] uppercase text-white/50">{active.year || "Archive"}</p>
              <h3 className="text-white font-[family-name:var(--font-cinzel)] text-xl md:text-2xl truncate">{fmtShortDate(active.date)}</h3>
              <p className="text-white/50 text-sm">
                {loading ? "Loading..." : images.length > 0 && idx !== null ? `${idx + 1} / ${images.length}` : `${active.stills} photos`}
              </p>
            </div>
            <button type="button" onClick={() => setActive(null)} className="shrink-0 w-12 h-12 min-w-[48px] min-h-[48px] rounded-full border border-white/25 bg-black/50 text-white flex items-center justify-center hover:bg-white/15" aria-label="Close gallery"><FiX /></button>
          </div>
          {anyNsfwInGallery && !nsfwSession.ageVerified && (
            <div className="flex items-center justify-center gap-3 px-4 py-3 bg-[#DF3131]/15 border-b border-[#DF3131]/30 text-center">
              <p className="text-white/80 text-[13px]">Some photos in this set are age-restricted.</p>
              <button onClick={() => nsfwSession.requestVerification()} className="shrink-0 text-[12px] font-heading font-bold tracking-[0.1em] uppercase text-white bg-[#DF3131] hover:bg-[#B82020] px-3 py-1.5 rounded-full transition-colors">Verify Age</button>
            </div>
          )}
          <div className="relative flex-1 min-h-0 flex items-center justify-center p-4 md:p-8">
            {loading && <p className="text-white/60 text-center py-20">Loading gallery...</p>}
            {!loading && images.length === 0 && (
              <div className="text-center text-white/70 max-w-md">
                <div className="mx-auto mb-4 w-20 h-20 rounded-2xl border border-white/20 flex items-center justify-center text-white/40">WYZ</div>
                <p className="text-lg text-white">Gallery is being prepared</p>
                <p className="mt-2 text-sm text-white/60">Photos for this date are syncing. {active.videos ? "This album also includes video footage." : "Check back shortly."}</p>
              </div>
            )}
            {!loading && images.length > 0 && idx !== null && images[idx] && (
              <>
                <button onClick={() => setIdx((idx - 1 + images.length) % images.length)} className="absolute left-3 md:left-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full border border-white/20 text-white flex items-center justify-center hover:bg-white/10 z-10" aria-label="Previous image"><FiChevronLeft /></button>
                <div key={idx} className="relative w-full max-w-6xl h-full flex items-center justify-center archive-fade">
                  <NsfwImage
                    src={optimizedRemote(images[idx], 1200)}
                    alt={`${fmtShortDate(active.date)} photo ${idx + 1}`}
                    canReveal={nsfwSession.ageVerified}
                    loading="eager"
                    onNsfwDetected={() => setAnyNsfwInGallery(true)}
                    className="max-h-full max-w-full w-auto h-auto"
                  />
                </div>
                <button onClick={() => setIdx((idx + 1) % images.length)} className="absolute right-3 md:right-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full border border-white/20 text-white flex items-center justify-center hover:bg-white/10 z-10" aria-label="Next image"><FiChevronRight /></button>
              </>
            )}
          </div>
          {/* Filmstrip: unlimited thumbnails, 10-per-view fade scroll */}
          {!loading && images.length > 0 && (
            <div className="border-t border-white/10 px-3 md:px-8 py-3">
              <div
                ref={filmstripRef}
                className="archive-filmstrip flex gap-2 overflow-x-auto"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
              >
                {images.map((src, i) => (
                  <button
                    key={i}
                    onClick={() => setIdx(i)}
                    aria-label={`View photo ${i + 1}`}
                    aria-current={idx === i}
                    className={`archive-fade relative shrink-0 w-20 h-14 md:w-24 md:h-16 overflow-hidden rounded-md border-2 transition-all duration-300 ${
                      idx === i
                        ? "border-[#DF3131] opacity-100 scale-105"
                        : "border-white/10 opacity-50 hover:opacity-90 hover:border-white/40"
                    }`}
                  >
                    <NsfwImage
                      src={optimizedRemote(src, 256)}
                      alt={`Thumbnail ${i + 1}`}
                      canReveal={nsfwSession.ageVerified}
                      loading="lazy"
                      fit="cover"
                      onNsfwDetected={() => setAnyNsfwInGallery(true)}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <AgeGateModal
        open={nsfwSession.showModal}
        onClose={nsfwSession.closeModal}
        onVerified={nsfwSession.onVerified}
        categoryLabel={active ? fmtShortDate(active.date) : undefined}
      />
    </main>
    </PageLoadGate>
  );
}
