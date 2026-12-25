"use client";

import { FiPlus, FiChevronDown } from "@/components/icons/wyz-icons";
import { CATEGORIES } from "@/lib/data/community";
import type { Thread, SortTab } from "./types";

export default function ThreadFilterBar({ sortTab, setSortTab, activeCat, setActiveCat, nsfwVerified, handleNsfwClick, visibleThreads, showComposer, setShowComposer }: {
  sortTab: SortTab;
  setSortTab: (v: SortTab) => void;
  activeCat: string;
  setActiveCat: (v: string) => void;
  nsfwVerified: boolean;
  handleNsfwClick: () => void;
  visibleThreads: Thread[];
  showComposer: boolean;
  setShowComposer: (v: boolean) => void;
}) {
  return (
    <>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4 mb-6 text-center">
                    <h2 className="font-heading font-bold text-[18px] tracking-[0.08em] text-[#333] dark:text-[#e0e0e0] mb-0 text-center">DISCUSSIONS</h2>
                    <span className="text-[12px] font-bold tracking-[0.12em] uppercase text-[#DF3131] mb-0 text-center">{visibleThreads.length} threads</span>
                  </div>

                  {/* Unified Dynamic Filter Bar */}
                  <div className="mb-6">
                    <div className="flex flex-col sm:flex-row gap-3 mb-4">
                      {/* Sort Dropdown */}
                      <div className="relative flex-1 sm:flex-[0_0_160px]">
                        <select
                          aria-label="Sort posts"
                          value={sortTab}
                          onChange={(e) => setSortTab(e.target.value as "hot" | "new" | "top")}
                          className="w-full appearance-none px-4 py-3 pr-10 bg-white dark:bg-[#252528] border border-[#E2E2E2] dark:border-[#333] text-[#333] dark:text-[#e0e0e0] text-[13px] font-bold tracking-[0.05em] uppercase text-center outline-none focus:border-[#DF3131] focus:ring-1 focus:ring-[#DF3131] rounded-lg cursor-pointer"
                        >
                          <option value="hot">Hot</option>
                          <option value="new">New</option>
                          <option value="top">Top</option>
                        </select>
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[#666]">
                          <FiChevronDown className="w-4 h-4" />
                        </div>
                      </div>

                      {/* Category Filter - Single Dynamic Dropdown */}
                      <div className="relative flex-1">
                        <select
                          aria-label="Filter by category"
                          value={activeCat}
                          onChange={(e) => {
                            const val = e.target.value;
                            if (val === "nsfw" && !nsfwVerified) {
                              handleNsfwClick();
                            } else {
                              setActiveCat(val);
                            }
                          }}
                          className="w-full appearance-none px-4 py-3 pr-10 bg-white dark:bg-[#252528] border border-[#E2E2E2] dark:border-[#333] text-[#333] dark:text-[#e0e0e0] text-[13px] font-bold tracking-[0.05em] uppercase text-center outline-none focus:border-[#DF3131] focus:ring-1 focus:ring-[#DF3131] rounded-lg cursor-pointer"
                        >
                          <option value="all">All Categories</option>
                          {CATEGORIES.map((c) => (
                            <option key={c.id} value={c.id} disabled={c.id === "nsfw" && !nsfwVerified}>
                              {c.label}{c.id === "nsfw" && !nsfwVerified ? " (18+)" : ""}
                            </option>
                          ))}
                        </select>
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[#666]">
                          <FiChevronDown className="w-4 h-4" />
                        </div>
                      </div>

                      {/* Quick Actions - Mobile Stack */}
                      <div className="flex gap-2 sm:hidden">
                        <button
                          onClick={() => setShowComposer(!showComposer)}
                          className="flex-1 px-4 py-3 bg-[#DF3131] text-white text-[12px] font-bold tracking-[0.08em] uppercase rounded-lg hover:bg-[#B82020] transition-all"
                        >
                          + Thread
                        </button>
                      </div>
                    </div>

                    {/* Desktop: Inline Composer Toggle + Quick Stats */}
                    <div className="hidden sm:flex flex-col items-center justify-center gap-3 text-center">
                      <div className="flex items-center justify-center gap-4 text-[12px] text-[#666] dark:text-[#b0b0b0] text-center">
                        <span>{visibleThreads.length} threads</span>
                        <span className="px-2 py-1 bg-[#DF3131]/10 text-[#B82020] rounded-full font-bold tracking-[0.05em] uppercase">
                          {activeCat === "all" ? "All" : CATEGORIES.find(c => c.id === activeCat)?.label}
                        </span>
                        <span className="px-2 py-1 bg-[#333]/10 text-[#333] dark:bg-white/10 dark:text-white rounded-full font-bold tracking-[0.05em] uppercase">
                          {sortTab}
                        </span>
                      </div>
                      <button
                        onClick={() => setShowComposer(!showComposer)}
                        className="px-6 py-2.5 bg-[#DF3131] text-white text-[12px] font-bold tracking-[0.08em] uppercase rounded-lg hover:bg-[#B82020] transition-all flex items-center gap-2"
                      >
                        <FiPlus className="w-4 h-4" /> Start Thread
                      </button>
                    </div>
      </div>

    </>
  );
}
