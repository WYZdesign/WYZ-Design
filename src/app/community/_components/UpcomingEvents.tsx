"use client";

import { FiCalendar } from "@/components/icons/wyz-icons";
import { UPCOMING_EVENTS } from "@/lib/data/community";

export default function UpcomingEvents() {
  return (
    <>
      {/* Upcoming Events - 3-col grid */}
      <div className="mb-12">
        <h2 className="font-heading font-bold text-[19px] tracking-[0.08em] text-[#333] dark:text-[#e0e0e0] text-center mb-6">UPCOMING</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {UPCOMING_EVENTS.map((ev) => (
            <div
              key={ev.title}
              className="group flex flex-col items-center text-center gap-3 p-5 bg-white dark:bg-[#252528] border border-[#E2E2E2] dark:border-[#333] hover:border-[#DF3131] transition-all min-h-[44px]"
            >
              {/* 2026-12-10 (Claude): icon badge now inverts on card hover
                  (solid red box, white icon) instead of sitting static while
                  only the border reacted -- matches the house hover-invert
                  pattern used on the other icon badges sitewide. */}
              <div className="w-10 h-10 rounded-full bg-[#DF3131]/10 flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-[#DF3131] transition-all duration-300">
                <FiCalendar className="w-4 h-4 text-[#DF3131] group-hover:text-white transition-colors duration-300" />
              </div>
              <div className="min-w-0 text-center">
                <div className="flex items-center justify-center gap-3 mb-1 flex-wrap text-center">
                  <p className="font-heading font-bold text-[14px] tracking-[0.05em] text-[#333] dark:text-[#e0e0e0] mb-2 text-center">
                    {ev.title}
                  </p>
                  <span className="text-[11px] font-bold tracking-[0.1em] text-[#DF3131] uppercase mb-2 text-center">
                    {ev.date}
                  </span>
                </div>
                <p className="text-[16px] text-[#666] dark:text-[#b0b0b0] leading-relaxed text-center">{ev.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
