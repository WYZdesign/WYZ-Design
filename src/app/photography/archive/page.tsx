 "use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import HeroDots from "@/components/HeroDots";
import ScrollReveal from "@/components/ScrollReveal";
import { FiChevronLeft } from "@/components/icons/wyz-icons";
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
  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return albums.filter((a) => {
      if (year !== "all" && a.year !== year) return false;
      if (!needle) return true;
      return `${a.label} ${a.date} ${a.tags.join(" ")}`.toLowerCase().includes(needle);
    });
  }, [albums, year, q]);

  return (
    <main className="min-h-screen bg-page text-heading">
      <section className="relative overflow-hidden pt-28 pb-14 md:pt-36 md:pb-20">
        <HeroDots />
        <div className="relative z-10 mx-auto max-w-6xl px-6">
          <Link href="/photography" className="inline-flex items-center gap-2 text-sm tracking-[0.2em] uppercase text-muted hover:text-heading transition-colors mb-8">
            <FiChevronLeft /> Photography
          </Link>
          <p className="text-xs tracking-[0.35em] uppercase text-muted mb-4">WYZ Photo Archive</p>
          <h1 className="font-[family-name:var(--font-cinzel)] text-4xl md:text-6xl leading-[1.05] tracking-wide">
            Archive by Date
          </h1>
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
            <article key={album.slug} className="rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-subtle)]/30 p-5 hover:border-heading/20 transition-colors">
              <p className="text-[11px] tracking-[0.25em] uppercase text-muted mb-2">{album.year || "Archive"}</p>
              <h2 className="font-[family-name:var(--font-cinzel)] text-xl md:text-2xl text-heading leading-tight">{fmtDate(album.date)}</h2>
              <p className="mt-3 text-sm text-muted leading-relaxed">
                {album.stills.toLocaleString()} photo{album.stills === 1 ? "" : "s"}
                {album.videos ? ` · ${album.videos} video${album.videos === 1 ? "" : "s"}` : ""}
                {album.rated4plus ? ` · ${album.rated4plus} top picks` : ""}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {album.tags.filter((t) => t !== "dated").slice(0, 3).map((tag) => (
                  <span key={tag} className="text-[11px] px-2 py-1 rounded-full border border-[var(--color-border-subtle)] text-muted">{tag}</span>
                ))}
              </div>
            </article>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="rounded-2xl border border-[var(--color-border-subtle)] p-10 text-center text-muted">No albums match that filter.</div>
        )}
      </section>
    </main>
  );
}
