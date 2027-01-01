"use client";
import { useState, useCallback, useEffect } from "react";
import Image from "next/image";
import { staticSrc } from "@/lib/static-src";
import { FiX, FiChevronLeft, FiChevronRight } from "@/components/icons/wyz-icons";
import { useModalA11y } from "@/hooks/useModalA11y";

import { FiChevronLeft as GlChevronLeft, FiChevronRight as GlChevronRight } from "@/components/icons/wyz-icons";
export const ARTIST_GALLERY = [
 { src: "/images/featured-artist/artwork_1.jpg", label: "Artwork" },
 { src: "/images/featured-artist/artwork_2.jpg", label: "Bodypaint" },
 { src: "/images/faotm_1.jpg", label: "Artwork" },
 { src: "/images/danny-davis.png", label: "Danny Davis" },
];

export default function ArtistGallery() {
 const [current, setCurrent] = useState(0);
 const [flipping, setFlipping] = useState(false);
 const [dir, setDir] = useState(0);
 const [lbIdx, setLbIdx] = useState<number | null>(null);

 const flip = (d: 1 | -1) => {
 if (flipping) return;
 setDir(d);
 setFlipping(true);
 setTimeout(() => {
 setCurrent((prev) => (prev + d + ARTIST_GALLERY.length) % ARTIST_GALLERY.length);
 setFlipping(false);
 }, 350);
 };

 const rotateY = flipping ? (dir === 1 ? -90 : 90) : 0;
 const item = ARTIST_GALLERY[current];

 const openLb = useCallback((idx: number) => { setLbIdx(idx); }, []);

 useModalA11y(() => setLbIdx(null), { lockScroll: true, active: lbIdx !== null });

 useEffect(() => {
 if (lbIdx === null) return;
 const handler = (e: KeyboardEvent) => {
 if (e.key === "Escape") setLbIdx(null);
 if (e.key === "ArrowRight" && lbIdx < ARTIST_GALLERY.length - 1) setLbIdx(i => i! + 1);
 if (e.key === "ArrowLeft" && lbIdx > 0) setLbIdx(i => i! - 1);
 };
 window.addEventListener("keydown", handler);
 return () => window.removeEventListener("keydown", handler);
 }, [lbIdx]);

 return (
 <div className="sticky top-28">
 <div className="relative" style={{ perspective: "2200px" }}>
 <div
 className="relative w-full aspect-[3/4] overflow-hidden bg-[#f5f5f5] cursor-pointer"
 style={{
 transform: `rotateY(${rotateY}deg)`,
 transition: flipping ? "transform 350ms ease-in" : "transform 350ms ease-out",
 transformStyle: "preserve-3d",
 }}
 onClick={() => openLb(current)}
 >
 {!flipping && (
 item.src ? (
    <Image src={item.src} alt={item.label} fill sizes="(max-width:640px) 50vw, 33vw" className="w-full h-full object-contain" />
 ) : (
 <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#DF3131]/5 to-[#C9A227]/5">
 <span className="text-[#DF3131]/30 text-[13px] font-bold tracking-[0.1em] uppercase mb-2">{item.label}</span>
 </div>
 )
 )}
 <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
 <div className="absolute bottom-3 left-3 right-3 flex flex-col items-center justify-center gap-1 pointer-events-none text-center">
 <span className="text-white text-[12px] font-bold tracking-[0.15em] uppercase drop-shadow-md mb-0 text-center">{item.label}</span>
 <span className="text-white/60 text-[11px] font-mono text-center">{current + 1}/{ARTIST_GALLERY.length}</span>
 </div>
 </div>
 </div>
<button onClick={() => flip(-1)} aria-label="Previous artwork" className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-11 h-11 flex items-center justify-center bg-white/80 text-[#333] hover:bg-[#DF3131] hover:text-white transition-all shadow-lg rounded-full text-sm">{<><GlChevronLeft aria-hidden="true" /></>}</button>
  <button onClick={() => flip(1)} aria-label="Next artwork" className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-11 h-11 flex items-center justify-center bg-white/80 text-[#333] hover:bg-[#DF3131] hover:text-white transition-all shadow-lg rounded-full text-sm">{<><GlChevronRight aria-hidden="true" /></>}</button>
  <div className="mt-3 flex gap-2 justify-center">
  {ARTIST_GALLERY.map((_, i) => (
  <button key={i} onClick={() => { setDir(i > current ? 1 : -1); setFlipping(true); setTimeout(() => { setCurrent(i); setFlipping(false); }, 350); }}
  className="w-11 h-11 flex items-center justify-center" aria-label={`Go to artwork ${i + 1}`}>
  <span className={`w-[8px] h-[8px] sm:w-2 sm:h-2 lg:w-[10px] lg:h-[10px] rounded-full transition-all ${i === current ? "bg-[#DF3131] scale-125" : "bg-gray-300 hover:bg-gray-400"}`} />
  </button>
  ))}
 </div>
  {lbIdx !== null && ARTIST_GALLERY[lbIdx].src && (
  <div className="fixed inset-0 z-[200] bg-black/95 flex items-center justify-center" onClick={() => setLbIdx(null)} role="dialog" aria-modal="true" aria-label="Artwork preview">
 <button type="button" onClick={(e) => { e.stopPropagation(); setLbIdx(null); }} aria-label="Close artwork" className="absolute top-4 right-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/50 text-white/90 hover:bg-white/15 hover:text-white"><FiX className="w-6 h-6" /></button>
   {lbIdx > 0 && (
   <button onClick={(e) => { e.stopPropagation(); setLbIdx(i => i! - 1); }} aria-label="Previous artwork" className="absolute left-4 text-white/70 hover:text-white z-10">
   <FiChevronLeft className="w-10 h-10" />
   </button>
   )}
   {lbIdx < ARTIST_GALLERY.length - 1 && (
   <button onClick={(e) => { e.stopPropagation(); setLbIdx(i => i! + 1); }} aria-label="Next artwork" className="absolute right-4 text-white/70 hover:text-white z-10">
   <FiChevronRight className="w-10 h-10" />
   </button>
   )}
 <Image src={staticSrc(ARTIST_GALLERY[lbIdx].src)} alt={ARTIST_GALLERY[lbIdx].label}
 width={900} height={1200} sizes="90vw"
 className="max-h-[90vh] max-w-[90vw] object-contain" onClick={(e) => e.stopPropagation()} />
 <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/50 text-sm text-center">{lbIdx + 1} / {ARTIST_GALLERY.length}</div>
 </div>
 )}
 </div>
 );
}
