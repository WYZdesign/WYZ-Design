"use client";

import Link from "next/link";
import ScrollReveal from "@/components/ScrollReveal";
import TextMaskReveal from "@/components/TextMaskReveal";

// 2026-12-25 (Claude): per direct instruction, the "TOP-QUALITY GUARANTEED"
// benefits tile on /photography (and anywhere else reusing the same
// three-tile benefits block) now links here instead of generically to
// /services#plans, matching the /gear pattern already set for the
// "PROFESSIONAL EQUIPMENT" tile. Kept brief and only states what's already
// true elsewhere on the site -- the plan cancellation/refund window is the
// real, concrete policy (restated from /plans), everything else here is the
// general satisfaction commitment also shown on the benefits tile itself.
const POINTS = [
  {
    title: "Satisfaction, Every Project",
    desc: "Satisfaction is 100% the goal on every shoot, no matter how big or small the project is.",
  },
  {
    title: "Real Equipment, Tested Results",
    desc: "Every shoot runs on gear that's been tested and proven, not whatever's cheapest or closest to hand.",
  },
  {
    title: "A Real Cancellation Window",
    desc: "On monthly plans, cancel within your first 14 days with no work started and get that first charge refunded in full.",
  },
];

export default function GuaranteePage() {
  return (
    <main className="min-h-screen bg-white dark:bg-[#111] pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: "Top-Quality Guaranteed",
            description:
              "What WYZ Design's quality guarantee actually covers -- tested equipment, a real cancellation window on plans, and satisfaction as the goal on every project.",
            url: "https://www.wyzdesign.com/guarantee",
            isPartOf: { "@type": "WebSite", name: "WYZ Design", url: "https://www.wyzdesign.com" },
          }),
        }}
      />

      <div className="max-w-5xl mx-auto px-6 pt-20 sm:pt-28 lg:pt-32">
        <ScrollReveal animation="fadeUp">
          <div className="text-center mb-14 sm:mb-20">
            <p className="text-[#DF3131] font-heading font-bold tracking-[0.15em] uppercase text-sm mb-3">
              Our Commitment
            </p>
            <TextMaskReveal direction="up">
              <h1
                className="text-[2rem] sm:text-[2.5rem] md:text-[3rem] lg:text-[3.6rem] font-heading font-black tracking-[0.1em] uppercase text-[#333333] dark:text-[#e0e0e0] mb-6"
                style={{ lineHeight: 0.95 }}
              >
                Top-Quality Guaranteed
              </h1>
            </TextMaskReveal>
            <p className="text-lg text-[#666665] dark:text-white/60 max-w-2xl mx-auto">
              Satisfaction is the goal on every project, big or small.
            </p>
          </div>
        </ScrollReveal>

        <ScrollReveal animation="fadeUp">
          <section className="mb-16 grid grid-cols-1 md:grid-cols-3 gap-5">
            {POINTS.map((p) => (
              <div key={p.title} className="h-full bg-white dark:bg-[#1a1a1a] border border-[#E2E2E2] dark:border-white/10 p-5 sm:p-6 text-center">
                <h3 className="text-[13px] font-heading font-bold tracking-[0.14em] uppercase text-[#DF3131] mb-3 text-center">
                  {p.title}
                </h3>
                <p className="text-[14px] leading-relaxed text-[#555] dark:text-white/70 text-center">{p.desc}</p>
              </div>
            ))}
          </section>
        </ScrollReveal>

        <ScrollReveal animation="fadeUp">
          <div className="text-center border-t border-[#E2E2E2] dark:border-white/10 pt-12">
            <p className="text-[15px] text-[#666665] dark:text-white/60 mb-6">
              See the gear behind the work, or the full terms behind the policy.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/gear"
                className="inline-block px-8 py-3 bg-[#DF3131] text-white text-[13px] font-heading font-bold tracking-[0.14em] uppercase hover:bg-[#c52828] transition-colors"
              >
                View Gear &amp; Equipment
              </Link>
              <Link
                href="/legal/terms"
                className="inline-block px-8 py-3 border-[1.5px] border-[#DF3131] text-[#DF3131] text-[13px] font-heading font-bold tracking-[0.14em] uppercase hover:bg-[#DF3131] hover:text-white transition-colors"
              >
                Full Terms
              </Link>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </main>
  );
}
