"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import HeroDots from "@/components/HeroDots";
import ScrollReveal from "@/components/ScrollReveal";
import { FiChevronLeft, FiX, FiChevronRight } from "@/components/icons/wyz-icons";
import DATED_ALBUMS from "@/lib/data/dated-albums.json";

type DatedAlbum = {
  slug: string;
  label: string;
  date: string;
  stills: number;
  videos: number;
  rated4plus: number;
  tags: string[];
  year: string;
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
  const [idx, setIdx] = useState(0);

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
    setIdx(0);
    fetch(`/api/album-images?album=${encodeURIComponent(active.slug)}&limit=120`)
      .then((r) => r.json())
      .then((d) => { if (!cancelled) setImages(Array.isArray(d.images) ? d.images : []); })
      .catch(() => { if (!cancelled) setImages([]); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [active]);

  useEffect(() => {
    if (!active || images.length < 2) return;
    const next = new window.Image();
    next.src = images[(idx + 1) % images.length];
    const prev = new window.Image();
    prev.src = images[(idx - 1 + images.length) % images.length];
  }, [active, images, idx]);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
      if (e.key === "ArrowRight") setIdx((i) => (images.length ? (i + 1) % images.length : 0));
      if (e.key === "ArrowLeft") setIdx((i) => (images.length ? (i - 1 + images.length) % images.length : 0));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, images.length]);

  return (
    <main className="min-h-screen bg-page text-heading">
      <section className="relative overflow-hidden pt-28 pb-14 md:pt-36 md:pb-20">
        <HeroDots />
        <div className="relative z-10 mx-auto max-w-6xl px-6">
          <Link href="/photography" className="inline-flex items-center gap-2 text-sm tracking-[0.2em] uppercase text-muted hover:text-heading transition-colors mb-8">
            <FiChevronLeft /> Photography
          </Link>
          <p className="text-xs tracking-[0.35em] uppercase text-muted mb-4">WYZ Photo Archive</p>
          <h1 className="font-[family-name:var(--font-cinzel)] text-4xl md:text-6xl leading-[1.05] tracking-wide">Archive by Date</h1>
          <p className="mt-6 max-w-2xl text-body leading-relaxed">
            Date-first archive view. Every shoot is organized by capture date so the work stays easy to find, browse, and reference.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <div className="rounded-full border border-[var(--color-border-subtle)] px-4 py-2 text-sm text-muted">{albums.length} dated albums</div>
            <div className="rounded-full border border-[var(--color-border-subtle)] px-4 py-2 text-sm text-muted">{albums.reduce((s, a) => s + (a.stills || 0), 0).toLocaleString()} photos</div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <ScrollReveal>
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-8">
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setYear("all")} className={`px-4 py-2 rounded-full text-sm border transition-colors ${year === "all" ? "bg-heading text-page border-heading" : "border-[var(--color-border-subtle)] text-muted hover:text-heading"}`}>All</button>
              {years.map((y) => (
                <button key={y} onClick={() => setYear(y)} className={`px-4 py-2 rounded-full text-sm border transition-colors ${year === y ? "bg-heading text-page border-heading" : "border-[var(--color-border-subtle)] text-muted hover:text-heading"}`}>{y}</button>
              ))}
            </div>
            <label className="block w-full md:w-72">
              <span className="sr-only">Search dates</span>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search date..." className="w-full rounded-xl border border-[var(--color-border-subtle)] bg-transparent px-4 py-3 text-sm outline-none focus:border-heading/40" />
            </label>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((album) => (
            <button key={album.slug} onClick={() => setActive(album)} className="text-left rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)]/30 p-5 hover:border-heading/20 transition-colors">
              <p className="text-[11px] tracking-[0.25em] uppercase text-muted mb-2">{album.year || "Archive"}</p>
              <h2 className="font-[family-name:var(--font-cinzel)] text-xl md:text-2xl text-heading leading-tight">{fmtDate(album.date)}</h2>
              <p className="mt-3 text-sm text-muted leading-relaxed">
                {album.stills.toLocaleString()} photo{album.stills === 1 ? "" : "s"}
                {album.videos ? ` · ${album.videos} video${album.videos === 1 ? "" : "s"}` : ""}
                {album.rated4plus ? ` · ${album.rated4plus} top picks` : ""}
              </p>
              <div className="mt-4 flex items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {album.tags.filter((t) => t !== "dated").slice(0, 2).map((tag) => (
                    <span key={tag} className="text-[11px] px-2 py-1 rounded-full border border-[var(--color-border-subtle)] text-muted">{tag}</span>
                  ))}
                  {album.videos > 0 && <span className="text-[11px] px-2 py-1 rounded-full border border-[var(--color-border-subtle)] text-muted">video</span>}
                </div>
                <span className="text-xs text-muted">Open</span>
              </div>
            </button>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="rounded-2xl border border-[var(--color-border-subtle)] p-10 text-center text-muted">No albums match that filter.</div>
        )}
      </section>

      {active && (
        <div className="fixed inset-0 z-[120] bg-black/90 flex flex-col" role="dialog" aria-modal="true">
          <div className="flex items-center justify-between gap-4 px-4 md:px-8 py-4 border-b border-white/10">
            <div className="min-w-0">
              <p className="text-[11px] tracking-[0.25em] uppercase text-white/50">{active.year || "Archive"}</p>
              <h3 className="text-white font-[family-name:var(--font-cinzel)] text-xl md:text-2xl truncate">{fmtDate(active.date)}</h3>
              <p className="text-white/50 text-sm">{active.stills} photos{active.videos ? ` · ${active.videos} videos` : ""}</p>
            </div>
            <button onClick={() => setActive(null)} className="shrink-0 w-11 h-11 rounded-full border border-white/20 text-white flex items-center justify-center hover:bg-white/10" aria-label="Close gallery"><FiX /></button>
          </div>
          <div className="flex-1 min-h-0 flex items-center justify-center p-4 md:p-8 relative">
            {loading && <p className="text-white/60">Loading gallery...</p>}
            {!loading && images.length === 0 && (
              <div className="text-center text-white/70 max-w-md">
                <div className="mx-auto mb-4 w-20 h-20 rounded-2xl border border-white/20 flex items-center justify-center text-white/40">WYZ</div>
                <p className="text-lg text-white">Gallery is being prepared</p>
                <p className="mt-2 text-sm text-white/60">Photos for this date are syncing. {active.videos ? "This album also includes video footage." : "Check back shortly."}</p>
              </div>
            )}
            {!loading && images.length > 0 && (
              <>
                <button onClick={() => setIdx((i) => (i - 1 + images.length) % images.length)} className="absolute left-3 md:left-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full border border-white/20 text-white flex items-center justify-center hover:bg-white/10" aria-label="Previous image"><FiChevronLeft /></button>
                <div className="relative w-full max-w-6xl h-full flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={images[idx]} alt={`${fmtDate(active.date)} photo ${idx + 1}`} className="max-h-full max-w-full w-auto h-auto object-contain" decoding="async" loading="eager" fetchPriority="high" />
                </div>
                <button onClick={() => setIdx((i) => (i + 1) % images.length)} className="absolute right-3 md:right-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full border border-white/20 text-white flex items-center justify-center hover:bg-white/10" aria-label="Next image"><FiChevronRight /></button>
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/70 text-sm">{idx + 1} / {images.length}</div>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
