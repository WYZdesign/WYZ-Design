"use client";
import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { CheckIcon } from "@/components/icons";
import AutoFitText from "@/components/AutoFitText";
import { STICKER_TYPES } from "./print-data";

export default function StickerCard({ sticker }: { sticker: typeof STICKER_TYPES[0] }) {
 const [flipped, setFlipped] = useState(false);
 const canHover = useRef(false);
 // 2026-10-10 (Claude, full-site audit): a tap on a touch device fires focus
 // then click in the same interaction. onFocus used to unconditionally flip
 // true and onClick unconditionally toggled, so the toggle immediately
 // cancelled the flip the focus had just set -- the card never visibly
 // flipped on first tap, exactly matching "Hover or tap to see pricing" not
 // doing anything when tapped. justFocusedRef lets onClick skip its toggle
 // when it's the same interaction that just focused the card, so one tap
 // flips to the back and a second tap (no intervening focus event) flips
 // it back.
 const justFocusedRef = useRef(false);
 useEffect(() => { canHover.current = window.matchMedia("(hover: hover)").matches; }, []);

  return (
  <div className="group relative cursor-pointer w-full h-[520px] sm:h-[560px] lg:h-[600px]" style={{ perspective: "2200px" }}
  tabIndex={0}
  onFocus={(e) => { if (e.target === e.currentTarget) { justFocusedRef.current = true; setFlipped(true); } }}
  onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setFlipped(false); }}
  onMouseEnter={() => { if (canHover.current) setFlipped(true); }}
  onMouseLeave={() => { if (canHover.current) setFlipped(false); }}
  onClick={() => {
    if (justFocusedRef.current) { justFocusedRef.current = false; return; }
    setFlipped(f => !f);
  }}>
  <div
    className="relative w-full h-full transition-transform duration-700 ease-in-out"
    style={{ transformStyle: "preserve-3d", WebkitTransformStyle: "preserve-3d", transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)" } as React.CSSProperties}
  >
  {/* Front.
      2026-10-10 (Claude, full-site audit, board K5): this card already had
      transform-style:preserve-3d on the parent, but was missing the
      -webkit- prefixed variants of preserve-3d/backface-visibility that
      iOS Safari needs alongside the unprefixed properties -- without them
      the back face can still bleed through on some mobile Safari versions. */}
  <div className="absolute inset-0" style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" } as React.CSSProperties}>
  <div className="overflow-hidden bg-white dark:bg-[#252528] border border-[#E2E2E2] dark:border-[#444] hover:border-[#DF3131] transition-all duration-500 hover:shadow-2xl hover:shadow-[#DF3131]/10 h-full">
  <div className="aspect-[4/3] overflow-hidden relative">
   <Image src={sticker.img} alt={sticker.name} fill sizes="(max-width:640px) 50vw, (max-width:768px) 33vw, 25vw" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02]" />
  {/* 2026-12-10 (Claude): title strip base bumped 70->85% opaque so white text
      always clears the image regardless of its brightness/content. */}
  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
  <div className="absolute bottom-0 left-0 right-0 p-5 text-center">
  <h3 className="mb-3 text-center"><AutoFitText min={14} className="font-heading font-black text-white text-[22px] tracking-[0.05em]">{sticker.name}</AutoFitText></h3>
  </div>
  </div>
  <div className="p-5 text-center">
  <p className="text-[#666] dark:text-[#b0b0b0] text-[15px] leading-relaxed mb-4 text-center">{sticker.desc}</p>
  <div className="grid grid-cols-2 gap-2">
  {sticker.features.map((f) => (
  <div key={f} className="flex items-center justify-center gap-2 text-[13px] text-[#333] dark:text-[#e0e0e0] text-center">
  <span className="text-[#DF3131] font-bold"><CheckIcon /></span> {f}
  </div>
  ))}
  </div>
  </div>
  </div>
  </div>
   {/* Back */}
<div className="absolute inset-0" style={{ transform: "rotateY(180deg)", backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" } as React.CSSProperties}>
    <div className="w-full h-full bg-[#DF3131] text-white p-5 sm:p-6 lg:p-8 flex flex-col items-center justify-between gap-3 overflow-hidden relative">
    <div className="absolute inset-0 opacity-10">
      <Image src={sticker.img} alt={sticker.name} fill sizes="100vw" className="w-full h-full object-cover" />
    </div>
    <div className="relative z-10 text-center flex flex-col items-center justify-center w-full">
     <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-white/70 block text-center mb-2">Sticker Type</span>
     <h3 className="w-full text-center mb-3"><AutoFitText min={15} className="font-heading font-black text-white text-[24px] tracking-[0.03em]">{sticker.name}</AutoFitText></h3>
     <p className="text-white/80 text-[15px] leading-relaxed mb-4 text-center">{sticker.desc}</p>
     <div className="space-y-2 text-center w-full">
     {sticker.features.map((f) => (
     <div key={f} className="flex items-center justify-center gap-2 text-[14px] text-white/95 font-medium text-center">
     <span><CheckIcon /></span> {f}
     </div>
     ))}
     </div>
    </div>
    <div className="relative z-10 flex gap-2 justify-center mt-5 w-full max-w-xs">
     <Link href="/booking?service=custom-printing" className="flex-1 text-center py-3 px-4 bg-white text-[#111] text-[14px] font-bold tracking-[0.08em] hover:bg-[#DF3131] hover:text-white transition-all rounded-lg" onClick={(e) => e.stopPropagation()}>
     GET A QUOTE
    </Link>
    <Link href="/services#plans" className="flex-1 text-center py-3 px-4 border-2 border-white text-white text-[14px] font-bold tracking-[0.08em] hover:bg-white hover:text-[#DF3131] transition-all rounded-lg" onClick={(e) => e.stopPropagation()}>
     VIEW PLANS
    </Link>
    </div>
   </div>
   </div>
  </div>
  </div>
 );
}
