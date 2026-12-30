"use client";
import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { FiArrowRight } from "@/components/icons/wyz-icons";
import AutoFitText from "@/components/AutoFitText";
import { themeColor, themeOn, themeText } from "@/lib/theme-colors";

export default function AccordionServiceCard({ img, title, desc, accent = "#DF3131", isOpen, onToggle }: {
 img: string; title: string; desc: string; accent?: string; isOpen: boolean; onToggle: () => void;
}) {
 const contentRef = useRef<HTMLDivElement>(null);
 return (
  <div className="w-full overflow-hidden border-b border-[#E2E2E2] dark:border-[#444] last:border-b-0">
 <button
 onClick={onToggle}
 className="w-full flex items-center justify-between gap-4 py-5 px-6 lg:px-10 text-center hover:bg-gray-50 transition-colors group"
 >
 <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-300" style={{ background: isOpen ? themeColor(accent) : "transparent", border: isOpen ? "none" : `2px solid ${themeColor(accent)}` }}>
 <span className="text-[18px] font-bold transition-all duration-300" style={{ color: isOpen ? themeOn(accent) : themeText(accent), transform: isOpen ? "rotate(45deg)" : "rotate(0deg)" }}>+</span>
 </div>
 <div className="flex-1 text-center">
  <h3 className="mb-3 text-center"><AutoFitText min={14} className="font-heading font-black text-[#333] dark:text-[#e0e0e0] text-[20px] sm:text-[24px] tracking-[0.04em] leading-snug">{title}</AutoFitText></h3>
 </div>
  <div className="hidden sm:block w-[60px] h-[60px] relative rounded-lg overflow-hidden flex-shrink-0">
  <Image src={img} alt={title} fill sizes="60px" className="w-full h-full object-cover" />
   </div>
  </button>
  <div
   ref={contentRef}
 className="overflow-hidden transition-all duration-500 ease-in-out"
 style={{ maxHeight: isOpen ? `${contentRef.current?.scrollHeight || 500}px` : "0px" }}
 >
 <div className="flex flex-col sm:flex-row">
  <div className="w-full sm:w-[45%] h-[200px] sm:h-[250px] overflow-hidden relative">
  <Image src={img} alt={title} fill sizes="(max-width:640px) 100vw, 45vw" className="w-full h-full object-cover" />
   </div>
  <div className="w-full sm:w-[55%] px-6 lg:px-10 py-6 flex flex-col items-center justify-center text-center">
  <p className="text-[17px] text-[#666] dark:text-[#b0b0b0] leading-[1.7] mb-5 text-center">{desc}</p>
  <Link href="/booking?service=graphic-design" className="inline-flex items-center justify-center gap-2 px-6 py-3 text-[12px] sm:text-[15px] font-bold tracking-[0.08em] text-white text-center transition-all hover:scale-[1.02] mx-auto" style={{ background: themeColor(accent), color: themeOn(accent) }}>
  GET A QUOTE <FiArrowRight className="w-4 h-4" />
  </Link>
 </div>
 </div>
 </div>
 </div>
 );
}
