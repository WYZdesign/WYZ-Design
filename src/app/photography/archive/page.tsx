"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import HeroDots from "@/components/HeroDots";
import ScrollReveal from "@/components/ScrollReveal";
import NsfwImage from "@/components/NsfwImage";
import AgeGateModal from "@/components/AgeGateModal";
import AutoFitText from "@/components/AutoFitText";
import PageLoadGate from "@/components/PageLoadGate";
import { useNsfwSession } from "@/hooks/useNsfwSession";
import { FiChevronLeft, FiX, FiChevronRight } from "@/components/icons/wyz-icons";
import DATED_ALBUMS from "@/lib/data/dated-albums.json";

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
  if (!src || !src.startsWith("http")) return src;
  return `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=${quality}`;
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

function fmtDate(s: string) {
  if (!s) return "Undated";
  const d = new Date(s + "T00:00:00");
  if (Number.isNaN(d.getTime())) return s;
  return d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

export default function PhotographyArchivePage() {
  const albums = DATED_ALBUMS as DatedAlbum[];
  const years = useMemo(() => Array.from(new Set(albums.map((a) => a.year).filter(Boolean))).sort().reverse(), [albums]);
  const [year, setYear] = useState<string>("all");
  const [q, setQ] = useState("");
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

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return albums.filter((a) => {
      if (year !== "all" && a.year !== year) return false;
      if (!needle) return true;
      return `${a.label} ${a.date} ${a.slug} ${a.tags.join(" ")}`.toLowerCase().includes(needle);
    });
  }, [albums, year, q]);

  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    setLoading(true);
    setImages([]);
    setIdx(null);
    setAnyNsfwInGallery(false);
    fetch(`/api/album-images?album=${encodeURIComponent(active.slug)}&limit=120`)
      .then((r) => r.json())
      .then((d) => { if (!cancelled) setImages(Array.isArray(d.images) ? d.images : []); })
      .catch(() => { if (!cancelled) setImages([]); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [active]);

  useEffect(() => {
    if (!active || idx === null || images.length < 2) return;
    const next = new window.Image();
    next.src = images[(idx + 1) % images.length];
    const prev = new window.Image();
    prev.src = images[(idx - 1 + images.length) % images.length];
  }, [active, images, idx]);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { if (idx !== null) setIdx(null); else setActive(null); }
      if (idx !== null && e.key === "ArrowRight") setIdx((i) => (i === null || !images.length ? i : (i + 1) % images.length));
      if (idx !== null && e.key === "ArrowLeft") setIdx((i) => (i === null || !images.length ? i : (i - 1 + images.length) % images.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, images.length, idx]);

  return (
    <PageLoadGate label="Loading photo archive" mediaCapMs={2800}>
    <main className="min-h-screen bg-page text-heading">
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
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-8">
            <div className="flex flex-wrap justify-center gap-2">
              <button onClick={() => setYear("all")} className={`px-4 py-2 rounded-full text-sm border transition-colors ${year === "all" ? "bg-heading text-page border-heading" : "border-[var(--color-border-subtle)] text-muted hover:text-heading"}`}>All</button>
              {years.map((y) => (
                <button key={y} onClick={() => setYear(y)} className={`px-4 py-2 rounded-full text-sm border transition-colors ${year === y ? "bg-heading text-page border-heading" : "border-[var(--color-border-subtle)] text-muted hover:text-heading"}`}>{y}</button>
              ))}
            </div>
            <label className="block w-full md:w-72">
              <span className="sr-only">Search dates</span>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search date..." className="w-full rounded-xl border border-[var(--color-border-subtle)] bg-transparent px-4 py-3 text-sm text-center outline-none focus:border-heading/40" />
            </label>
          </div>
        </ScrollReveal>

        {/* 2026-12-24 (Claude): full redesign per direct request --
            was a uniform 1/2/3-col grid of short (h-44) cropped covers with
            all the info stacked in a plain block underneath, which read as
            a flat photo grid rather than a set of individual albums. Now:
            - matches the /photography category-card language (full-bleed
              cover, black gradient overlay, centered white uppercase
              title, secondary info revealed on hover) instead of looking
              like a loose gallery of random images.
            - CSS multi-column masonry with more columns on desktop (up to
              5 at xl, vs. 3 before) and a cycled aspect ratio per card for
              a collage/brick rhythm instead of one uniform grid cell shape.
            - title/stats sit in an AutoFitText-wrapped block with real
              padding so they scale down rather than wrap-and-crop against
              the card's bottom edge.
            - covers route through optimizedRemote() (Next's own image
              optimizer) instead of shipping each original full-resolution
              file -- the main fix for the slow load Torree flagged.
            - every cover is an NsfwImage (client-side nsfwjs scan + blur +
              gated reveal), not a raw <img>, so nothing here can show full
              nudity ungated even though this dataset has no NSFW tagging
              to filter on up front (see note above). NsfwImage renders
              object-contain rather than object-cover (a deliberate choice
              in that shared component, so gated photos elsewhere are never
              cropped) -- letterboxed against the dark overlay here, which
              reads cleanly rather than stretched/cropped oddly. */}
        <div className="columns-2 sm:columns-3 lg:columns-4 xl:columns-5 gap-4 sm:gap-5">
          {filtered.map((album, i) => {
            const aspect = ["aspect-[4/5]", "aspect-square", "aspect-[3/4]", "aspect-[5/6]"][i % 4];
            const extraTags = album.tags.filter((t) => t !== "dated").slice(0, 2);
            return (
              <button key={album.slug} onClick={() => setActive(album)}
                className={`group relative mb-4 sm:mb-5 block w-full break-inside-avoid overflow-hidden rounded-2xl border border-[var(--color-border-subtle)] bg-black text-left ${aspect}`}>
                {album.cover ? (
                  <NsfwImage
                    src={optimizedRemote(album.cover, 640)}
                    alt={`${fmtDate(album.date)} cover`}
                    canReveal={nsfwSession.ageVerified}
                    loading="lazy"
                    onNsfwDetected={() => setAnyNsfwInGallery(true)}
                    wrapperClassName="absolute inset-0 overflow-hidden"
                    className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                ) : (
                  <div className="absolute inset-0 w-full h-full bg-gradient-to-br from-[#DF3131]/25 via-[#1C1C1E] to-[#C9A227]/25 flex flex-col items-center justify-center gap-1 px-4">
                    <span className="font-heading font-black text-3xl text-white/90 leading-none">{album.date ? album.date.slice(8, 10) : "WYZ"}</span>
                    <span className="text-[11px] tracking-[0.25em] uppercase text-white/60">{album.videos > 0 ? "Video inside" : "Coming soon"}</span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/0 pointer-events-none" />
                <div className="absolute inset-0 flex flex-col items-center justify-end text-center p-4 sm:p-5 pointer-events-none">
                  <p className="text-[10px] tracking-[0.25em] uppercase text-white/60 mb-1">{album.year || "Archive"}</p>
                  <h2 className="w-full">
                    <AutoFitText min={13} className="font-[family-name:var(--font-cinzel)] text-white leading-tight text-[1.1rem] sm:text-[1.35rem]">
                      {fmtDate(album.date)}
                    </AutoFitText>
                  </h2>
                  <p className="mt-2 text-[12px] sm:text-[13px] text-white/0 group-hover:text-white/80 transition-colors duration-300 leading-snug">
                    {album.stills.toLocaleString()} photo{album.stills === 1 ? "" : "s"}
                    {album.videos ? ` · ${album.videos} video${album.videos === 1 ? "" : "s"}` : ""}
                    {album.rated4plus ? ` · ${album.rated4plus} top picks` : ""}
                  </p>
                  <div className="mt-2 flex flex-wrap justify-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    {extraTags.map((tag) => (
                      <span key={tag} className="text-[10px] px-2 py-0.5 rounded-full border border-white/25 text-white/70">{tag}</span>
                    ))}
                    {album.videos > 0 && <span className="text-[10px] px-2 py-0.5 rounded-full border border-white/25 text-white/70">video</span>}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="rounded-2xl border border-[var(--color-border-subtle)] p-10 text-center text-muted">No albums match that filter.</div>
        )}
      </section>

      {active && idx === null && (
        <div className="fixed inset-0 z-[120] bg-black/90 flex flex-col" role="dialog" aria-modal="true">
          <div className="flex items-center justify-between gap-4 px-4 md:px-8 py-4 border-b border-white/10">
            <div className="min-w-0 text-center flex-1">
              <p className="text-[11px] tracking-[0.25em] uppercase text-white/50">{active.year || "Archive"}</p>
              <h3 className="text-white font-[family-name:var(--font-cinzel)] text-xl md:text-2xl truncate">{fmtDate(active.date)}</h3>
              <p className="text-white/50 text-sm">{active.stills} photos{active.videos ? ` · ${active.videos} videos` : ""}</p>
            </div>
            <button onClick={() => setActive(null)} className="shrink-0 w-11 h-11 rounded-full border border-white/20 text-white flex items-center justify-center hover:bg-white/10" aria-label="Close gallery"><FiX /></button>
          </div>
          {anyNsfwInGallery && !nsfwSession.ageVerified && (
            <div className="flex items-center justify-center gap-3 px-4 py-3 bg-[#DF3131]/15 border-b border-[#DF3131]/30 text-center">
              <p className="text-white/80 text-[13px]">Some photos in this set are age-restricted.</p>
              <button onClick={() => nsfwSession.requestVerification()} className="shrink-0 text-[12px] font-heading font-bold tracking-[0.1em] uppercase text-white bg-[#DF3131] hover:bg-[#B82020] px-3 py-1.5 rounded-full transition-colors">Verify Age</button>
            </div>
          )}
          <div className="flex-1 min-h-0 overflow-y-auto p-4 md:p-8" style={{ overscrollBehavior: "contain" }}>
            {loading && <p className="text-white/60 text-center py-20">Loading gallery...</p>}
            {!loading && images.length === 0 && (
              <div className="h-full flex items-center justify-center">
                <div className="text-center text-white/70 max-w-md">
                  <div className="mx-auto mb-4 w-20 h-20 rounded-2xl border border-white/20 flex items-center justify-center text-white/40">WYZ</div>
                  <p className="text-lg text-white">Gallery is being prepared</p>
                  <p className="mt-2 text-sm text-white/60">Photos for this date are syncing. {active.videos ? "This album also includes video footage." : "Check back shortly."}</p>
                </div>
              </div>
            )}
            {!loading && images.length > 0 && (
              <div className="columns-2 sm:columns-3 lg:columns-4 gap-3 max-w-[120rem] mx-auto">
                {images.map((src, i) => (
                  <button key={i} onClick={() => setIdx(i)} className="mb-3 block w-full break-inside-avoid text-center" aria-label={`Open photo ${i + 1}`}>
                    <NsfwImage
                      src={optimizedRemote(src, 640)}
                      alt={`${fmtDate(active.date)} photo ${i + 1}`}
                      canReveal={nsfwSession.ageVerified}
                      loading="lazy"
                      onNsfwDetected={() => setAnyNsfwInGallery(true)}
                      className="w-full h-auto rounded-sm hover:opacity-90 transition-opacity"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {active && idx !== null && images[idx] && (
        <div className="fixed inset-0 z-[130] bg-black/95 flex flex-col" role="dialog" aria-modal="true" aria-label="Photo viewer">
          <div className="flex items-center justify-between px-4 md:px-8 py-4 border-b border-white/10">
            <p className="text-white/70 text-sm">{idx + 1} / {images.length}</p>
            <button onClick={() => setIdx(null)} className="w-11 h-11 rounded-full border border-white/20 text-white flex items-center justify-center hover:bg-white/10" aria-label="Back to collage"><FiX /></button>
          </div>
          <div className="relative flex-1 min-h-0 flex items-center justify-center p-4 md:p-8">
            <button onClick={() => setIdx((idx - 1 + images.length) % images.length)} className="absolute left-3 md:left-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full border border-white/20 text-white flex items-center justify-center hover:bg-white/10 z-10" aria-label="Previous image"><FiChevronLeft /></button>
            <div className="relative w-full max-w-6xl h-full flex items-center justify-center">
              <NsfwImage
                src={optimizedRemote(images[idx], 1200)}
                alt={`${fmtDate(active.date)} photo ${idx + 1}`}
                canReveal={nsfwSession.ageVerified}
                loading="eager"
                onNsfwDetected={() => setAnyNsfwInGallery(true)}
                className="max-h-full max-w-full w-auto h-auto"
              />
            </div>
            <button onClick={() => setIdx((idx + 1) % images.length)} className="absolute right-3 md:right-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full border border-white/20 text-white flex items-center justify-center hover:bg-white/10 z-10" aria-label="Next image"><FiChevronRight /></button>
          </div>
        </div>
      )}

      <AgeGateModal
        open={nsfwSession.showModal}
        onClose={nsfwSession.closeModal}
        onVerified={nsfwSession.onVerified}
        categoryLabel={active ? fmtDate(active.date) : undefined}
      />
    </main>
    </PageLoadGate>
  );
}
