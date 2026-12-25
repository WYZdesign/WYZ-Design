"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { FiUsers, FiTarget, FiTrendingUp } from "@/components/icons/wyz-icons";
import { SUB_BRANDS, taglineColor } from "@/lib/brands";
import { themeColor, themeText } from "@/lib/theme-colors";

import { CheckIcon } from "@/components/icons";
interface LeaderEntry {
  name: string;
  conversions: number;
  earned: number;
}

interface LeaderboardData {
  leaders: LeaderEntry[];
  totals: { conversions: number; paid: number };
}

const TIERS = [
  {
    name: "Creative Partner",
    price: "Custom",
    desc: "For brands and studios looking for ongoing creative support.",
    perks: [
      "Dedicated creative direction",
      "Monthly content production",
      "Brand strategy sessions",
      "Priority booking and turnaround",
      "Co-branded marketing opportunities",
    ],
  },
  {
    name: "Event Partner",
    price: "Custom",
    desc: "For venues, promoters, and event organizers.",
    perks: [
      "Full event production support",
      "Photo/video coverage",
      "Promotional asset creation",
      "Social media rollout",
      "Recap content delivery",
    ],
  },
  {
    name: "Referral Partner",
    price: "Free",
    desc: "For anyone who wants to earn by sending clients our way.",
    perks: [
      "10% commission on referred clients",
      "No limits on referrals",
      "Quarterly payouts",
      "Co-branded referral materials",
      "Priority support for referred clients",
    ],
  },
];

export default function PartnershipsPage() {
  const [board, setBoard] = useState<LeaderboardData | null>(null);

  useEffect(() => {
    fetch("/api/referral/leaderboard")
      .then((r) => r.json())
      .then((d) => {
        if (d && Array.isArray(d.leaders)) setBoard(d as LeaderboardData);
      })
      .catch(() => {});
  }, []);

  const hasLeaders = (board?.leaders.length ?? 0) > 0;

  return (
    <section id="partnerships" className="pb-16 bg-white dark:bg-[#1C1C1E] scroll-mt-24">
      {/* Hero */}
      
      {/* Our Brands */}
      <section className="section-gap bg-white dark:bg-[#1C1C1E]">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-[1.5rem] sm:text-[2rem] lg:text-[2.5rem] font-heading font-black text-[#333] dark:text-white tracking-[0.08em] mb-4">
              THE <span className="text-[#DF3131]">BRANDS</span>
            </h2>
            <p className="text-[#666] dark:text-white/60 text-[15px] max-w-xl mx-auto">Under the WYZ Design umbrella, three distinct brands serve different parts of the creative ecosystem.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {SUB_BRANDS.map((p) => (
              <div key={p.name} className="bg-[#F5F5F3] dark:bg-[#252528] rounded-2xl p-8 text-center hover:shadow-xl transition-all duration-300 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1.5" style={{ background: themeColor(p.color) }} />
                <p className="text-[11px] font-heading font-bold tracking-[0.2em] uppercase mb-2" style={{ color: themeText(p.color) === p.color ? taglineColor(p.color) : themeText(p.color) }}>{p.tagline}</p>
                <h3 className="font-heading font-bold text-[20px] tracking-[0.06em] text-[#333] dark:text-white uppercase mb-3">{p.name}</h3>
                <p className="text-[15px] text-[#666] dark:text-white/60 leading-relaxed">{p.longDesc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Partner */}
      <section className="section-gap bg-[#F5F5F3] dark:bg-[#252528]">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-[1.5rem] sm:text-[2rem] lg:text-[2.5rem] font-heading font-black text-[#333] dark:text-white tracking-[0.08em] mb-4">
              WHY <span className="text-[#DF3131]">PARTNER</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            <div className="text-center min-w-0">
              <div className="w-14 h-14 mx-auto mb-4 bg-[#DF3131]/10 flex items-center justify-center rounded-xl">
                <FiUsers className="w-7 h-7 text-[#DF3131]" />
              </div>
              <h3 className="font-heading font-bold text-[15px] sm:text-[16px] tracking-[0.03em] sm:tracking-[0.05em] break-words text-[#333] dark:text-white uppercase mb-3">Expand Your Reach</h3>
              <p className="text-[15px] text-[#666] dark:text-white/60">Tap into our network of artists, brands, and creative communities across Chicago and Los Angeles.</p>
            </div>
            <div className="text-center min-w-0">
              <div className="w-14 h-14 mx-auto mb-4 bg-[#DF3131]/10 flex items-center justify-center rounded-xl">
                <FiTarget className="w-7 h-7 text-[#DF3131]" />
              </div>
              <h3 className="font-heading font-bold text-[15px] sm:text-[16px] tracking-[0.03em] sm:tracking-[0.05em] break-words text-[#333] dark:text-white uppercase mb-3">Professional Execution</h3>
              <p className="text-[15px] text-[#666] dark:text-white/60">Every project gets the full WYZ Design treatment, bold creative direction, professional production, zero shortcuts.</p>
            </div>
            <div className="text-center min-w-0">
              <div className="w-14 h-14 mx-auto mb-4 bg-[#DF3131]/10 flex items-center justify-center rounded-xl">
                <FiTrendingUp className="w-7 h-7 text-[#DF3131]" />
              </div>
              <h3 className="font-heading font-bold text-[15px] sm:text-[16px] tracking-[0.03em] sm:tracking-[0.05em] break-words text-[#333] dark:text-white uppercase mb-3">Mutual Growth</h3>
              <p className="text-[15px] text-[#666] dark:text-white/60">Partnerships are built on shared success. We invest in relationships that create real value for both sides.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Partnership Tiers */}
      <section className="section-gap bg-white dark:bg-[#1C1C1E]">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-[1.5rem] sm:text-[2rem] lg:text-[2.5rem] font-heading font-black text-[#333] dark:text-white tracking-[0.08em] mb-4">
              PARTNERSHIP <span className="text-[#DF3131]">TIERS</span>
            </h2>
            <p className="text-[#666] dark:text-white/60 text-[15px] max-w-xl mx-auto">Choose the partnership model that fits your goals.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {TIERS.map((tier) => (
              <div key={tier.name} className="border border-[#E2E2E2] dark:border-[#444] rounded-2xl p-8 hover:shadow-xl transition-all duration-300 relative overflow-hidden text-center">
                <h3 className="font-heading font-bold text-[18px] tracking-[0.06em] text-[#333] dark:text-white uppercase mb-3">{tier.name}</h3>
                <p className="text-[#DF3131] font-heading font-bold text-[14px] tracking-[0.1em] mb-2">{tier.price}</p>
                <p className="text-[15px] text-[#666] dark:text-white/60 mb-6">{tier.desc}</p>
                <ul className="space-y-3">
                  {tier.perks.map((perk) => (
                    <li key={perk} className="flex items-start justify-center gap-2 text-[14px] text-[#555] dark:text-white/50 text-center">
                      <span className="text-[#DF3131] mt-0.5 shrink-0"><CheckIcon /></span>
                      <span className="text-center">{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Referral Leaderboard */}
      <section className="section-gap bg-[#F5F5F3] dark:bg-[#252528]">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-[1.5rem] sm:text-[2rem] lg:text-[2.5rem] font-heading font-black text-[#333] dark:text-white tracking-[0.08em] mb-4">
              REFERRAL <span className="text-[#DF3131]">LEADERBOARD</span>
            </h2>
            <p className="text-[#666] dark:text-white/60 text-[15px] max-w-xl mx-auto">Our referral partners earn 10% on every client they send our way. Here is who is leading right now.</p>
          </div>

          {hasLeaders ? (
            <>
              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="border border-[#E2E2E2] dark:border-[#444] rounded-2xl p-6 text-center bg-white dark:bg-[#1C1C1E]">
                  <p className="font-heading font-black text-[2rem] text-[#DF3131] mb-1">{board?.totals.conversions.toLocaleString()}</p>
                  <p className="text-[12px] font-heading font-bold tracking-[0.15em] uppercase text-[#666] dark:text-white/60">Referrals Converted</p>
                </div>
                <div className="border border-[#E2E2E2] dark:border-[#444] rounded-2xl p-6 text-center bg-white dark:bg-[#1C1C1E]">
                  <p className="font-heading font-black text-[2rem] text-[#DF3131] mb-1">${board?.totals.paid.toLocaleString()}</p>
                  <p className="text-[12px] font-heading font-bold tracking-[0.15em] uppercase text-[#666] dark:text-white/60">Paid Out to Partners</p>
                </div>
              </div>

              <div className="border border-[#E2E2E2] dark:border-[#444] rounded-2xl overflow-hidden bg-white dark:bg-[#1C1C1E]">
                {board?.leaders.map((leader, i) => (
                  <div key={leader.name} className={`flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4 px-6 py-5 text-center ${i > 0 ? "border-t border-[#E2E2E2] dark:border-[#444]" : ""}`}>
                    <span className={`w-8 h-8 shrink-0 flex items-center justify-center rounded-full font-heading font-bold text-[14px] ${i === 0 ? "bg-[#DF3131] text-white" : "bg-[#DF3131]/10 text-[#DF3131]"}`}>
                      {i + 1}
                    </span>
                    <span className="min-w-0 font-heading font-bold text-[15px] tracking-[0.04em] text-[#333] dark:text-white text-center">{leader.name}</span>
                    <span className="text-[14px] text-[#666] dark:text-white/60 whitespace-nowrap text-center">{leader.conversions} {leader.conversions === 1 ? "referral" : "referrals"}</span>
                    <span className="font-heading font-bold text-[15px] text-[#DF3131] whitespace-nowrap text-center">${leader.earned.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="border border-[#E2E2E2] dark:border-[#444] rounded-2xl p-10 text-center bg-white dark:bg-[#1C1C1E]">
              <p className="text-[15px] text-[#666] dark:text-white/60 mb-6">The board resets every quarter. Be the first name on it.</p>
              <Link href="/loyalty#referral" className="inline-block px-6 py-3 bg-[#DF3131] text-white font-heading font-bold tracking-[0.12em] uppercase text-[13px] hover:opacity-90 transition-all">
                Join the Program
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="section-gap bg-[#DF3131]">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-[1.5rem] sm:text-[2rem] lg:text-[2.5rem] font-heading font-black text-white tracking-[0.08em] mb-4">
            READY TO BUILD?
          </h2>
          <p className="text-white/80 text-[16px] max-w-xl mx-auto mb-8">
            Whether you are an artist, brand, studio, or community, we are ready to partner with you. Let us talk about what we can create together.
          </p>
          <div className="flex flex-row flex-wrap gap-4 justify-center">
            <Link href="/contact" className="inline-block px-6 sm:px-8 py-3 bg-white text-[#111] font-heading font-bold tracking-[0.12em] uppercase text-[14px] hover:bg-[#DF3131] hover:text-white transition-all">
              Get In Touch
            </Link>
            <Link href="/services" className="inline-block px-6 sm:px-8 py-3 bg-white text-[#111] border-2 border-white font-heading font-bold tracking-[0.12em] uppercase text-[14px] hover:bg-[#DF3131] hover:text-white hover:border-[#DF3131] transition-all">
              View Services
            </Link>
          </div>
        </div>
      </section>
    </section>
  );
}
