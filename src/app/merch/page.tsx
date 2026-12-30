"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import SafeImage from "@/components/SafeImage";
import { type Product, CATEGORIES, SORT_OPTIONS, ARCHIVE_IMAGES } from "@/lib/data/merch";
import { shuffleArray } from "@/lib/utils";
import { ParallaxHero, DynamicContentUnderHero, SquareQuote, BundleSets, ProductGrid, QuickViewModal } from "@/components/merch/MerchSections";
import { usePrintfulCatalog } from "@/hooks/usePrintfulCatalog";
import { getLoopPeriod, requiredCopies } from "@/lib/carousel-loop";
import PageLoadGate from "@/components/PageLoadGate";

import { FiX as GlX } from "@/components/icons/wyz-icons";
export default function MerchPage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [sortBy, setSortBy] = useState("featured");
  const [sizeGuide, setSizeGuide] = useState(false);

  useEffect(() => {
    if (!sizeGuide) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setSizeGuide(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sizeGuide]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const { products, catalogStatus } = usePrintfulCatalog();

  const filteredProducts = useMemo(() => {
    const result = activeCategory === "All" ? [...products] : products.filter((p) => p.category === activeCategory);
    switch (sortBy) {
      case "price-asc": result.sort((a, b) => a.price - b.price); break;
      case "price-desc": result.sort((a, b) => b.price - a.price); break;
    }
    return result;
  }, [activeCategory, sortBy, products]);

  // 2026-12-09 (Claude): "DBC in the wild" used to be swipe-only (overflow-x-auto
  // with no automatic motion), unlike every other gallery strip on the site.
  // This brings it in line with the rest: gentle constant auto-scroll, paused
  // on hover/touch, looping seamlessly via the same doubled-track +
  // half-scrollWidth wrap technique the other carousels use -- just applied to
  // a real scrollLeft instead of a translateX, since this strip keeps its own
  // native scroll-snap feel.
  const dbcTrackRef = useRef<HTMLDivElement>(null);
  const dbcPeriodRef = useRef(0);
  const dbcPaused = useRef(false);
  // 2026-12-19 (Claude): was a fixed 2x. Same blind spot as every other
  // carousel on the site that used to hardcode its copy count -- fine for
  // typical widths, but not guaranteed to cover 2 full viewports on a very
  // wide monitor. Grows the same way the home page fix does.
  const [dbcCopies, setDbcCopies] = useState(2);
  // 2026-12-23 (Claude): this strip (and every other carousel on the site,
  // per an explicit "all carousels should randomly shuffle each refresh"
  // request) rendered ARCHIVE_IMAGES in its stored order every page load.
  // Shuffle once per mount; dbcDoubled below just repeats this order.
  const [archiveOrder, setArchiveOrder] = useState(ARCHIVE_IMAGES);
  useEffect(() => {
    setArchiveOrder(shuffleArray(ARCHIVE_IMAGES));
  }, []);
  const dbcDoubled = useMemo(() => {
    const out: typeof ARCHIVE_IMAGES = [];
    for (let c = 0; c < dbcCopies; c++) out.push(...archiveOrder);
    return out;
  }, [dbcCopies, archiveOrder]);

  useEffect(() => {
    const el = dbcTrackRef.current;
    if (!el || ARCHIVE_IMAGES.length === 0) return;
    const measure = () => {
      const period = getLoopPeriod(el, archiveOrder.length, dbcCopies);
      if (period <= 0) return;
      dbcPeriodRef.current = period;
      const needed = requiredCopies(el.clientWidth, period, 2);
      if (needed > dbcCopies) setDbcCopies(needed);
    };
    measure();
    const t = setTimeout(measure, 400);
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => { clearTimeout(t); ro.disconnect(); window.removeEventListener("resize", measure); };
  }, [dbcCopies, archiveOrder.length]);

  useEffect(() => {
    const el = dbcTrackRef.current;
    if (!el || ARCHIVE_IMAGES.length === 0) return;
    let raf: number;
    const tick = () => {
      if (!dbcPaused.current) {
        let period = dbcPeriodRef.current;
        if (period <= 0) {
          period = getLoopPeriod(el, archiveOrder.length, dbcCopies);
          dbcPeriodRef.current = period;
        }
        if (period > 0) {
          let next = el.scrollLeft + 0.6;
          if (next >= period) next -= period;
          el.scrollLeft = next;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [dbcCopies, archiveOrder.length]);

  return (
    <PageLoadGate label="Loading shop">
    <>
      <main className="min-h-screen bg-[#FEFEFD] dark:bg-[#1C1C1E]">
        <ParallaxHero />
        <section id="shop" className="section-gap">
          <div className="max-w-[82rem] mx-auto px-6 lg:px-12">
            <div className="flex flex-col items-center gap-5 border-b border-[#e5e2df] dark:border-[#444] pb-8 text-center">
              <div className="text-center">
                <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#DF3131] mb-2 text-center">WYZ Design Merch</p>
                <h2 className="text-[2rem] sm:text-[2.5rem] sm:whitespace-nowrap font-heading font-black tracking-[0.03em] text-[#333] dark:text-white text-center">Shop the collection</h2>
                <p className="mt-3 max-w-xl mx-auto text-[15px] leading-relaxed text-[#666] dark:text-[#aaa] text-center">Crew-made pieces, printed to order. Pick a piece, choose your options, and check out securely.</p>
              </div>
              <div className="wz-hscroll w-full max-w-full justify-start sm:justify-center">
                {CATEGORIES.map((category) => (
                  <button key={category} type="button" onClick={() => setActiveCategory(category)} aria-pressed={activeCategory === category}
                    className={`min-h-11 px-4 text-[11px] font-bold tracking-[0.08em] uppercase border transition-colors ${activeCategory === category ? "bg-[#333] text-white border-[#333] dark:bg-white dark:text-[#111] dark:border-white" : "bg-white text-[#333] border-[#d9d6d3] hover:border-[#DF3131] dark:bg-[#252528] dark:text-white dark:border-[#444]"}`}>
                    {category}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
              <button type="button" onClick={() => setSizeGuide(true)} className="min-h-11 border border-[#d9d6d3] dark:border-[#444] bg-white dark:bg-[#252528] px-4 text-[11px] font-bold tracking-[0.08em] uppercase text-[#333] dark:text-white hover:border-[#DF3131] transition-colors">Size Guide</button>
              <label className="flex items-center justify-center gap-3 text-[11px] font-bold tracking-[0.08em] uppercase text-[#555] dark:text-[#aaa]">
                Sort
                <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="min-h-11 border border-[#d9d6d3] dark:border-[#444] bg-white dark:bg-[#252528] px-3 text-[12px] text-[#333] dark:text-white focus:border-[#DF3131] focus:outline-none text-center">
                  {SORT_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
              </label>
            </div>
            <div className="mt-8">
              {catalogStatus === "loading" && <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">{Array.from({ length: 8 }, (_, index) => <div key={index} className="aspect-square animate-pulse bg-[#efedeb] dark:bg-[#252528]" />)}</div>}
              {catalogStatus === "error" && <p className="py-12 text-center text-[15px] text-[#555] dark:text-[#aaa]">The collection is unavailable right now. Please try again shortly.</p>}
              {catalogStatus === "loaded" && filteredProducts.length === 0 && <p className="py-12 text-center text-[15px] text-[#555] dark:text-[#aaa]">{activeCategory === "All" ? "New pieces are coming soon. Check back shortly." : "No pieces in this category yet."}</p>}
              {filteredProducts.length > 0 && <ProductGrid products={filteredProducts} onSelect={setSelectedProduct} />}
            </div>
          </div>
        </section>
                {/* 2026-12-10 (Claude): "Complete the Fit" turned off per direct
                    instruction -- auto-generated bundle combos kept looking
                    redundant against the current, still-limited catalog.
                    BundleSets itself is untouched; just restore this line once
                    there's enough diverse merch for the combos to feel distinct. */}
                {false && products.length > 0 && <BundleSets products={products} />}

        {/* Lookbook: archive strip, swipeable, hover zoom */}
        <section className="py-14 bg-[#0A0A0A] overflow-hidden">
          <div className="max-w-[82rem] mx-auto px-6 lg:px-12 mb-6 flex flex-col items-center justify-center gap-3 text-center">
            <div className="text-center">
              <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#FF6B6B] mb-2 text-center">Lookbook</p>
              <h2 className="max-w-full text-[clamp(1.4rem,5vw,2.5rem)] font-heading font-black text-white text-center leading-tight">DBC in the wild</h2>
            </div>
            <p className="hidden sm:block text-white/50 text-[13px] max-w-xs text-center mx-auto">Crew shots from the archive. Swipe through the full set.</p>
          </div>
          <div
            ref={dbcTrackRef}
            className="flex gap-4 overflow-x-auto no-scrollbar pb-2"
            tabIndex={0}
            role="region"
            aria-label="Dying Breed Crew lookbook"
            onMouseEnter={() => { dbcPaused.current = true; }}
            onMouseLeave={() => { dbcPaused.current = false; }}
            onTouchStart={() => { dbcPaused.current = true; }}
            onTouchEnd={() => { setTimeout(() => { dbcPaused.current = false; }, 2500); }}
          >
            {dbcDoubled.map((img, i) => (
              <div key={i} className="relative flex-none w-[62vw] sm:w-[300px] aspect-[4/5] overflow-hidden rounded-xl group bg-[#1C1C1E]">
                {/* 2026-12-19 (Claude): was loading="lazy" -- same bug as the
                    home page carousels and the photography NSFW rows (see
                    HomeCarousels.tsx / PhotographyCategoryRows.tsx): this
                    strip auto-scrolls on its own via scrollLeft, so most of
                    its 24 tiles start off-screen to the right and a lazy
                    tile just never loads until the animation happens to
                    scroll it into the browser's own lazy-load threshold --
                    visible as a trailing wave of pop-in/blank tiles. Eager,
                    since it's only 24 lightweight tiles total. */}
                <SafeImage src={img} alt={`Dying Breed Crew lookbook ${(i % archiveOrder.length) + 1}`} width={600} loading="eager" className="w-full h-full object-contain transition-transform duration-700 group-hover:scale-[1.02]" />
                <span className="absolute bottom-3 left-3 px-2 py-1 bg-black/70 text-white text-[10px] font-bold tracking-[0.1em] uppercase opacity-0 group-hover:opacity-100 transition-opacity">DBC Archive</span>
              </div>
            ))}
          </div>
        </section>

        <DynamicContentUnderHero />
        <section className="pb-16 pt-4 sm:pb-24"><SquareQuote /></section>
      </main>

      {sizeGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setSizeGuide(false)}>
          <div role="dialog" aria-modal="true" aria-label="Size guide" className="bg-white dark:bg-[#252528] max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 text-center" onClick={(e) => e.stopPropagation()}>
            <div className="relative flex items-start justify-center gap-4 mb-5">
              <h2 className="text-[1.25rem] font-heading font-black tracking-[0.06em] uppercase text-[#333] dark:text-white text-center">Size Guide</h2>
              <button type="button" onClick={() => setSizeGuide(false)} aria-label="Close size guide" className="absolute right-0 top-1/2 -translate-y-1/2 min-h-11 min-w-11 text-[#666] dark:text-[#aaa] hover:text-[#DF3131] text-xl leading-none"><GlX aria-hidden="true" /></button>
            </div>
            <h3 className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#DF3131] mb-2 text-center">Tops</h3>
            <table className="w-full text-[13px] text-[#444] dark:text-[#ccc] mb-6 border-collapse text-center">
              <thead>
                <tr className="text-center text-[11px] uppercase tracking-[0.08em] text-[#888] dark:text-[#999] border-b border-[#e5e2df] dark:border-[#444]">
                  <th className="py-2">Size</th><th className="py-2">Chest (in)</th><th className="py-2">Length (in)</th>
                </tr>
              </thead>
              <tbody>
                {[["S","34-36","27"],["M","38-40","28"],["L","42-44","29"],["XL","46-48","30"],["2XL","50-52","31"],["3XL","54-56","32"]].map((r) => (
                  <tr key={r[0]} className="border-b border-[#f0eeec] dark:border-[#333]">
                    <td className="py-2 font-bold">{r[0]}</td><td className="py-2">{r[1]}</td><td className="py-2">{r[2]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <h3 className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#DF3131] mb-2">Headwear</h3>
            <p className="text-[13px] text-[#444] dark:text-[#ccc] mb-6">One size fits most. Adjustable strap where applicable.</p>
            <h3 className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#DF3131] mb-2">Care</h3>
            <p className="text-[13px] text-[#444] dark:text-[#ccc]">Machine wash cold, inside out. No bleach. Tumble dry low or hang dry. Do not iron the print.</p>
            <p className="text-[11px] text-[#999] dark:text-[#888] mt-6">Measured flat, garment to garment. Allow about half an inch of variance.</p>
          </div>
        </div>
      )}

      <QuickViewModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </>
    </PageLoadGate>
  );

}
