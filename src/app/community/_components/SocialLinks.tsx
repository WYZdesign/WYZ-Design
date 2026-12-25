"use client";

import { themeText } from "@/lib/theme-colors";

export default function SocialLinks() {
  return (
    <>
      {/* Social Links - 3-col grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
        {[
          { name: "Instagram", url: "https://instagram.com/wyzdesign", color: "#C22E4E", desc: "Behind the scenes and latest work" },
          { name: "Facebook", url: "https://facebook.com/wyzdesign", color: "#145DBF", desc: "Events and community updates" },
          { name: "Email", url: "mailto:info@wyzdesign.com", color: "#DF3131", desc: "Direct inquiries and support" },
        ].map((s) => (
          <a
            key={s.name}
            href={s.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block p-6 bg-white dark:bg-[#252528] border border-[#E2E2E2] dark:border-[#333] hover:border-[#DF3131] transition-all group min-h-[44px] text-center"
          >
            <p className="font-heading font-bold text-[14px] tracking-[0.08em] mb-2 text-center" style={{ color: themeText(s.color) }}>
              {s.name}
            </p>
            <p className="text-[16px] text-[#666] dark:text-[#b0b0b0] text-center">{s.desc}</p>
          </a>
        ))}
      </div>
    </>
  );
}
