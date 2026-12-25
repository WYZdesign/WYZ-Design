"use client";
import { useState } from "react";
import { PAPER_TYPES } from "./print-data";

export default function PaperAccordion({ paper, index }: { paper: typeof PAPER_TYPES[0]; index: number }) {
 const [isOpen, setIsOpen] = useState(false);
 return (
 <div className="border border-[#E2E2E2] dark:border-[#444] hover:border-[#DF3131]/40 transition-all duration-300 overflow-hidden">
 <button onClick={() => setIsOpen(!isOpen)} className="w-full p-5 text-center group">
 <div className="flex items-center justify-center gap-3">
 <span className="w-8 h-8 bg-[#DF3131]/10 text-[#DF3131] font-bold text-[13px] flex items-center justify-center flex-shrink-0 group-hover:bg-[#DF3131] group-hover:text-white transition-all">
 {String(index + 1).padStart(2, "0")}
 </span>
  <h3 className="font-heading font-bold text-[#333] dark:text-[#e0e0e0] text-[14px] sm:text-[15px] tracking-[0.03em] group-hover:text-[#DF3131] transition-colors mb-3">{paper.name}</h3>
  </div>
  <div className={`w-6 h-6 mx-auto mt-2 flex items-center justify-center text-[#666] dark:text-[#aaa] group-hover:text-[#DF3131] transition-all duration-300 ${isOpen ? "rotate-45" : ""}`}>
 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
 </div>
 </button>
 <div className="overflow-hidden transition-all duration-500 ease-in-out" style={{ maxHeight: isOpen ? "400px" : "0px" }}>
 <div className="px-5 pb-5 text-center">
  <p className="text-[#666] dark:text-[#b0b0b0] text-[15px] leading-relaxed mb-4 text-center">{paper.desc}</p>
 <div className="grid grid-cols-2 gap-2">
 {paper.details.map((d) => (
  <div key={d} className="flex items-center justify-center gap-2 text-[13px] text-[#333] dark:text-[#e0e0e0] bg-[#f9f9f9] dark:bg-[#2a2a2a] px-3 py-2 text-center">
 <span className="w-1.5 h-1.5 bg-[#DF3131] rounded-full flex-shrink-0" />
 {d}
 </div>
 ))}
   </div>
    </div>
    </div>
    </div>
   );
}
