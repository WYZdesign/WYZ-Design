"use client";
import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import AutoFitText from "@/components/AutoFitText";

export default function PhotoFlipCard({ s }: { s: { name: string; price: string; dur: string; cat: string; desc: string; bookLink: string; detailLink: string; img: string } }) {
  const [flipped, setFlipped] = useState(false);
  const canHover = useRef(false);
  const justFocusedRef = useRef(false);
  useEffect(() => { canHover.current = window.matchMedia("(hover: hover)").matches; }, []);

  return (
    <div
      className="group relative cursor-pointer w-full h-[500px] sm:h-[560px] lg:h-[620px]"
      style={{ perspective: "2200px" }}
      tabIndex={0}
      role="group"
      aria-label={`${s.name} service`}
      onFocus={(e) => { if (e.target === e.currentTarget) { justFocusedRef.current = true; setFlipped(true); } }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setFlipped(false); }}
      onMouseEnter={() => { if (canHover.current) setFlipped(true); }}
      onMouseLeave={() => { if (canHover.current) setFlipped(false); }}
      onClick={() => {
        if (justFocusedRef.current) { justFocusedRef.current = false; return; }
        setFlipped(f => !f);
      }}
    >
      {/* Front */}
      <div className="absolute inset-0 transition-all duration-700 ease-in-out" style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", transformStyle: "preserve-3d", WebkitTransformStyle: "preserve-3d", transform: flipped ? "rotateY(-180deg)" : "rotateY(0deg)" } as React.CSSProperties}>
        <div className="relative w-full h-full overflow-hidden border border-[#E2E2E2] dark:border-[#444] hover:border-[#DF3131] transition-all duration-300 shadow-sm hover:shadow-xl hover:shadow-[#DF3131]/10 bg-white dark:bg-[#252528]">
          <Image src={s.img} alt={s.name} fill sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 33vw" className="w-full h-full object-cover object-top group-hover:scale-[1.02] transition-transform duration-700" />
          <div className="absolute inset-0 bg-black/80" />
          <div className="absolute inset-0 flex items-center justify-center z-10 px-5 text-center">
            <h3 className="w-full"><AutoFitText min={15} className="font-heading font-black text-white text-[1.5rem] sm:text-[2rem] md:text-[2.25rem] tracking-[0.06em] drop-shadow-lg uppercase">{s.name}</AutoFitText></h3>
          </div>
        </div>
      </div>
      {/* Back */}
      <div className="absolute inset-0 transition-all duration-700 ease-in-out" style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", transformStyle: "preserve-3d", WebkitTransformStyle: "preserve-3d", transform: flipped ? "rotateY(0deg)" : "rotateY(180deg)" } as React.CSSProperties}>
        <div className="relative w-full h-full bg-[#DF3131] text-white p-5 sm:p-6 flex flex-col items-center justify-between gap-3 overflow-hidden">
          <div className="absolute inset-0 opacity-10 pointer-events-none">
            <Image src={s.img} alt="" fill sizes="(max-width:1024px) 100vw, 33vw" className="w-full h-full object-cover object-top" />
          </div>
          <div className="relative z-10 flex-1 min-h-0 w-full flex flex-col items-center justify-center text-center overflow-hidden">
            <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-white/90 mb-2 block shrink-0">{s.cat}</span>
            <h3 className="w-full mb-3 shrink-0"><AutoFitText min={14} className="font-heading font-black text-white text-[1.3rem] sm:text-[1.6rem] tracking-[0.03em] uppercase">{s.name}</AutoFitText></h3>
            <p className="text-white/95 text-[14px] sm:text-[15px] leading-relaxed mb-4 max-w-[280px] line-clamp-3">{s.desc}</p>
            <div className="flex flex-col items-center justify-center gap-0 shrink-0">
              <span className="text-[40px] sm:text-[46px] font-black leading-none">{s.price}</span>
              <span className="text-white/90 text-[14px] mt-1">{s.dur}</span>
            </div>
          </div>
          <div className="relative z-10 w-full max-w-[300px] shrink-0 grid grid-cols-2 gap-2">
            <Link href={s.bookLink} className="text-center py-3 px-2 bg-white text-[#111] text-[14px] font-bold tracking-[0.08em] hover:bg-[#111] hover:text-white transition-all" onClick={(e) => e.stopPropagation()}>
              BOOK NOW
            </Link>
            <Link href={s.detailLink} className="text-center py-3 px-2 border-2 border-white text-white text-[14px] font-bold tracking-[0.08em] hover:bg-white hover:text-[#DF3131] transition-all" onClick={(e) => e.stopPropagation()}>
              DETAILS
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
