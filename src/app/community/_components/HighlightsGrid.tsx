"use client";

import { themeText, themeTint } from "@/lib/theme-colors";
import { COMMUNITY_HIGHLIGHTS } from "./highlights-data";
import { useState } from "react";

import { FiChevronDown as GlChevronDown } from "@/components/icons/wyz-icons";
export default function HighlightsGrid() {
  const [expandedCard, setExpandedCard] = useState<number | null>(null);
  return (
    <>
                {/* Community Highlights - 3-col grid */}
      <div className="mb-14">
                   <h2 className="font-heading font-bold text-[19px] tracking-[0.08em] text-[#333] dark:text-[#e0e0e0] text-center mb-6">WHAT HAPPENS HERE</h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {COMMUNITY_HIGHLIGHTS.map((h, i) => (
                      <div
                        key={h.name}
                        className={`bg-white dark:bg-[#252528] border transition-all duration-300 overflow-hidden cursor-pointer min-h-[44px] text-center ${
                          expandedCard === i
                            ? "border-[#DF3131] shadow-lg"
                            : "border-[#E2E2E2] dark:border-[#333] hover:border-[#DF3131] hover:shadow-sm"
                        }`}
                        role="button"
                        tabIndex={0}
                        aria-expanded={expandedCard === i}
                        aria-label={`${h.name} - ${h.short}`}
                        onClick={() => setExpandedCard(expandedCard === i ? null : i)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setExpandedCard(expandedCard === i ? null : i);
                          }
                        }}
                      >
                        <div className="p-5 sm:p-6 flex flex-col items-center text-center gap-3">
                          <div
                            className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors"
                            style={{ backgroundColor: themeTint(h.color, 8), color: themeText(h.color) }}
                          >
                            {h.icon}
                          </div>
                          <div className="flex-1 min-w-0 w-full text-center">
                            <div className="flex items-center justify-center gap-2 text-center">
                              <p className="font-heading font-bold text-[15px] tracking-[0.05em] text-[#333] dark:text-[#e0e0e0] mb-2 text-center">
                                {h.name}
                              </p>
                              <span
                                className={`text-[#666] dark:text-[#b0b0b0] transition-transform duration-300 text-[18px] ${
                                  expandedCard === i ? "rotate-180" : ""
                                }`}
                              >
                                <GlChevronDown aria-hidden="true" />
                              </span>
                            </div>
                            <p className="text-[16px] text-[#666] dark:text-[#b0b0b0] leading-relaxed mt-1 text-center">{h.short}</p>
                          </div>
                        </div>
                        {expandedCard === i && (
                          <div className="px-5 sm:px-6 pb-5 sm:pb-6 border-t border-[#E2E2E2] dark:border-[#333] pt-4 text-center">
                            <ul className="space-y-2.5">
                              {h.details.map((d, j) => (
                                <li key={j} className="flex items-start justify-center gap-3 text-[16px] text-[#666] dark:text-[#b0b0b0] leading-relaxed text-center">
                                  <span className="text-[#DF3131] mt-0.5 shrink-0">&#8226;</span>
                                  <span className="text-center">{d}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
    </>
  );
}
