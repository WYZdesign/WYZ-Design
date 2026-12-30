"use client";
import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import AutoFitText from "@/components/AutoFitText";

export default function FlipCardInline({ title, subtitle, img, backTitle, backContent, backNote, backBg, orderLink, orderLabel, orderClass }: {
  title: string; subtitle: string; img?: string; backTitle: string; backContent: React.ReactNode; backNote: string; backBg: string; orderLink: string; orderLabel: string; orderClass: string;
}) {
  const [flipped, setFlipped] = useState(false);
  const canHover = useRef(false);
  // 2026-10-10 (Claude, full-site audit): see the matching note on
  // StickerCard above -- same onFocus/onClick race made tapping
  // "Hover or tap to see pricing" do nothing on touch devices.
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
      {/* Front -- see K5 note on StickerCard above re: -webkit- prefixes */}
      <div className="absolute inset-0" style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" } as React.CSSProperties}>
        {img ? (
        <div className="relative w-full h-full overflow-hidden border border-[#E2E2E2] dark:border-[#444] hover:border-[#DF3131] transition-all hover:shadow-xl hover:shadow-[#DF3131]/10">
          <Image src={img} alt={title} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover" />
          {/* 2026-12-10 (Claude): bumped to a flat 80%-opaque scrim (was a
              gradient dipping to 35% in the middle) per direct instruction
              that every image-front flip card keep its white text readable
              over the photo no matter how bright/busy the image is. */}
          <div className="absolute inset-0 bg-black/80" />
          <div className="absolute inset-0 flex flex-col items-center justify-center z-10 px-6 text-center">
            <h2 className="w-full text-center"><AutoFitText min={15} className="text-[1.5rem] sm:text-[1.75rem] md:text-[2rem] lg:text-[2.5rem] font-heading font-black tracking-[0.15em] uppercase text-white drop-shadow-lg">{title}</AutoFitText></h2>
            <p className="text-white/80 text-[15px] tracking-[0.1em] uppercase mt-3">{subtitle}</p>
          </div>
        </div>
        ) : (
        <div className="border border-[#E2E2E2] dark:border-[#444] bg-white dark:bg-[#252528] p-8 lg:p-10 text-center hover:border-[#DF3131] transition-all hover:shadow-xl hover:shadow-[#DF3131]/10 h-full flex flex-col justify-center">
          <h2 className="w-full text-center mb-4"><AutoFitText min={15} className="text-[1.5rem] sm:text-[1.75rem] md:text-[2rem] lg:text-[2.5rem] font-heading font-black tracking-[0.15em] uppercase text-[#333] dark:text-[#e0e0e0] group-hover:text-[#DF3131] transition-colors">{title}</AutoFitText></h2>
          <p className="text-[#DF3131] text-[16px] tracking-[0.1em] uppercase opacity-80 group-hover:opacity-100 transition-opacity">{subtitle}</p>
          <div className="mt-6 flex items-center justify-center gap-2 text-[13px] text-[#666] dark:text-[#aaa]">
            <span>Hover or tap to see pricing</span>
            <svg className="w-4 h-4 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </div>
        </div>
        )}
      </div>
      {/* Back */}
      <div className="absolute inset-0" style={{ transform: "rotateY(180deg)", backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" } as React.CSSProperties}>
        <div className={`w-full h-full ${backBg} text-white p-5 sm:p-8 lg:p-12 flex flex-col justify-between overflow-hidden relative`}>
          <div className="relative z-10 text-center">
            <h2 className="w-full text-center mb-4"><AutoFitText min={14} className="font-heading font-black text-white text-[1.5rem] tracking-[0.1em] uppercase">{backTitle}</AutoFitText></h2>
            {backContent}
            <p className="text-white/60 text-[11px] mt-2">{backNote}</p>
          </div>
          <div className="relative z-10 flex justify-center">
            <Link href={orderLink} className={orderClass} onClick={(e) => e.stopPropagation()}>{orderLabel}</Link>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
