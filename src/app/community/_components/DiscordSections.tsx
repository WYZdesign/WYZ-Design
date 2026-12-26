"use client";

import { FiUsers, FiExternalLink, FiHash } from "@/components/icons/wyz-icons";
import { DISCORD_CHANNELS, DISCORD_INVITE } from "@/lib/data/community";

export default function DiscordSections() {
  return (
    <>
      {/* Discord CTA - full width banner */}
      <div className="rounded-lg overflow-hidden border border-[#E2E2E2] dark:border-[#333] mb-10">
        <div className="bg-[#C9A227] p-8 text-center">
          <FiUsers className="w-12 h-12 text-[#111111]/80 mx-auto mb-4" />
          <h2 className="font-heading font-bold text-[24px] tracking-[0.06em] text-[#111111] mb-4">Join Our Discord</h2>
          <p className="text-[#111111] text-[16px] max-w-md mx-auto mb-6">
            Real-time chat, voice channels, event announcements, portfolio reviews, and creative collaborations.
          </p>
          <a
            href={DISCORD_INVITE}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-10 py-4 bg-[#111111] text-white font-heading font-bold tracking-[0.12em] uppercase text-[14px] hover:bg-black transition-colors"
          >
            JOIN THE SERVER <FiExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Discord Channel List - 4-col grid */}
      <div className="rounded-lg overflow-hidden border border-[#E2E2E2] dark:border-[#333] mb-10">
        <div className="bg-[#C9A227] px-6 py-4 flex flex-col items-center justify-center gap-2 text-center">
          <div className="flex items-center justify-center gap-3 min-w-0 text-center">
            <FiHash className="w-5 h-5 text-[#111111]/80 shrink-0" />
            <h3 className="font-heading font-bold text-[16px] leading-tight tracking-[0.06em] text-[#111111] break-normal text-center">WYZ DESIGN · CHANNELS</h3>
          </div>
        </div>
        <div className="bg-[#2B2D31] p-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
          {DISCORD_CHANNELS.map((ch) => (
            <div key={ch.name} className="flex flex-col items-center justify-center gap-1 px-3 py-2.5 rounded hover:bg-white/5 transition-colors text-center">
              <FiHash className="w-4 h-4 text-[#80848E] shrink-0" />
              <div className="flex-1 min-w-0 text-center">
                <p className="text-[14px] font-medium text-[#DBDEE1] truncate text-center">{ch.name}</p>
                <p className="text-[11px] text-[#949BA4] truncate text-center">{ch.topic}</p>
              </div>
            </div>
          ))}
        </div>
        <a
          href={DISCORD_INVITE}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 px-4 py-3 bg-[#C9A227] text-[#111111] font-heading font-bold tracking-[0.1em] uppercase text-[13px] hover:bg-[#4752C4] hover:text-white transition-colors"
        >
          Join to chat <FiExternalLink className="w-4 h-4" />
        </a>
      </div>
    </>
  );
}
