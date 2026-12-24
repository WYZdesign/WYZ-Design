"use client";
import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import AutoFitText from "@/components/AutoFitText";

export default function PhotoFlipCard({ s }: { s: { name: string; price: string; dur: string; cat: string; desc: string; bookLink: string; img: string } }) {
  const [flipped, setFlipped] = useState(false);
  const canHover = useRef(false);
  const justFocusedRef = useRef(false);
  useEffect(() => { canHover.current = window.matchMedia("(hover: hover)").matches; }, []);

  return (
    <div
      className="group relative cursor-pointer min-h-[430px] sm:min-h-[590px] lg:min-h-[730px]"
      style={{ perspective: "2200px", transformStyle: "preserve-3d", WebkitTransformStyle: "preserve-3d" } as React.CSSProperties}
      tabIndex={0}
      onFocus={() => { justFocusedRef.current = true; setFlipped(true); }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setFlipped(false); }}
      onClick={() => {
        if (justFocusedRef.current) { justFocusedRef.current = false; return; }
        setFlipped(f => !f);
      }}
      onMouseEnter={() => { if (canHover.current) setFlipped(true); }}
      onMouseLeave={() => { if (canHover.current) setFlipped(false); }}
    >
  {/* Front */}
  <div className="absolute inset-0 transition-all duration-700 ease-in-out" style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", transform: flipped ? "rotateY(-180deg)" : "rotateY(0deg)" }}>
  <div className="bg-white dark:bg-[#252528] overflow-hidden border border-[#E2E2E2] dark:border-[#444] hover:border-[#DF3131] transition-all duration-300 shadow-sm hover:shadow-xl hover:shadow-[#DF3131]/10 h-full">
   <div className="absolute inset-0 overflow-hidden">
  <Image src={s.img} alt={s.name} fill sizes="(max-width:640px) 50vw, (max-width:768px) 33vw, 25vw" className="w-full h-full object-cover object-top group-hover:scale-[1.02] transition-transform duration-700" />
  <div className="absolute inset-0 bg-black/80" />
  <div className="absolute inset-0 flex items-center justify-center z-10">
  <h3 className="w-full px-4 text-center"><AutoFitText min={15} className="font-heading font-black text-white text-[1.5rem] sm:text-[2rem] md:text-[2.25rem] tracking-[0.06em] drop-shadow-lg uppercase">{s.name}</AutoFitText></h3>
  </div>
  </div>
  </div>
  </div>
  {/* Back */}
  <div
  className="absolute inset-0 transition-all duration-700 ease-in-out"
  style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", transform: flipped ? "rotateY(0deg)" : "rotateY(180deg)" }}
  >
   <div className="w-full h-full bg-[#DF3131] text-white p-5 sm:p-6 flex flex-col items-center justify-center gap-4 overflow-y-auto relative">
   <div className="absolute inset-0 opacity-10">
     <Image src={s.img} alt={s.name} fill sizes="100vw" className="w-full h-full object-cover object-top" />
    </div>
    <div className="relative z-10 text-center flex flex-col items-center justify-center w-full">
   <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-white mb-2 block">{s.cat}</span>
   <h3 className="w-full mb-3"><AutoFitText min={14} className="font-heading font-black text-white text-[1.3rem] sm:text-[1.6rem] tracking-[0.03em] uppercase">{s.name}</AutoFitText></h3>
   <p className="text-white text-[14px] sm:text-[15px] leading-relaxed mb-5 max-w-xs">{s.desc}</p>
   <div className="flex flex-col items-center justify-center gap-0 mb-5">
   <span className="text-[42px] sm:text-[48px] font-black leading-none">{s.price}</span>
   <span className="text-white text-[14px] mt-1">{s.dur}</span>
   </div>
   </div>
   <div className="relative z-10 flex gap-2 shrink-0 w-full max-w-xs">
   <Link href={s.bookLink} className="flex-1 text-center py-2.5 sm:py-3 bg-white text-[#111] text-[14px] font-bold tracking-[0.08em] hover:bg-[#333] hover:text-white transition-all" onClick={(e) => e.stopPropagation()}>
    BOOK NOW
   </Link>
   <Link href="/services#plans" className="flex-1 text-center py-2.5 sm:py-3 border-2 border-white text-white text-[14px] font-bold tracking-[0.08em] hover:bg-white hover:text-[#DF3131] transition-all" onClick={(e) => e.stopPropagation()}>
    VIEW PLANS
   </Link>
   </div>
  </div>
  </div>
  </div>
  );
 }
