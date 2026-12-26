"use client";

import Link from "next/link";
import ScrollReveal from "@/components/ScrollReveal";
import TextMaskReveal from "@/components/TextMaskReveal";

// 2026-12-25 (Claude): per direct instruction, the "FLAT-RATE PRICING"
// benefits tile on /photography (and anywhere else that reuses the same
// three-tile benefits block) now links here instead of generically to
// /services#plans, matching the pattern already set by /gear for the
// "PROFESSIONAL EQUIPMENT" tile. Kept deliberately brief -- the actual
// numbers live on /services (per-service pricing) and /plans (recurring
// plans), this page just explains the flat-rate approach and sends people
// there rather than duplicating or re-stating specific rates here.
const POINTS = [
  {
    title: "No Surprise Add-Ons",
    desc: "The rate you're quoted is the rate you pay. No hidden fees tacked on after the shoot.",
  },
  {
    title: "Published Rates Upfront",
    desc: "Hourly and flat rates are listed before you book, so you can compare services without waiting on a custom quote.",
  },
  {
    title: "Plans for Repeat Work",
    desc: "Need ongoing content? Monthly plans bundle multiple services at one fixed rate instead of billing project by project.",
  },
];

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-white dark:bg-[#111] pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: "Flat-Rate Pricing",
            description:
              "How WYZ Design's flat-rate pricing works -- fixed rates with no surprise add-ons, plus monthly plans for ongoing work.",
            url: "https://www.wyzdesign.com/pricing",
            isPartOf: { "@type": "WebSite", name: "WYZ Design", url: "https://www.wyzdesign.com" },
          }),
        }}
      />

      <div className="max-w-5xl mx-auto px-6 pt-20 sm:pt-28 lg:pt-32">
        <ScrollReveal animation="fadeUp">
          <div className="text-center mb-14 sm:mb-20">
            <p className="text-[#DF3131] font-heading font-bold tracking-[0.15em] uppercase text-sm mb-3">
              No Surprises
            </p>
            <TextMaskReveal direction="up">
              <h1
                className="text-[2rem] sm:text-[2.5rem] md:text-[3rem] lg:text-[3.6rem] font-heading font-black tracking-[0.1em] uppercase text-[#333333] dark:text-[#e0e0e0] mb-6"
                style={{ lineHeight: 0.95 }}
              >
                Flat-Rate Pricing
              </h1>
            </TextMaskReveal>
            <p className="text-lg text-[#666665] dark:text-white/60 max-w-2xl mx-auto">
              Flat hourly and project rates so you know what a service costs before you book.
              Quoted rates don&apos;t change once the work is confirmed.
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
              See exact rates by service, or compare the monthly plans.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/services"
                className="inline-block px-8 py-3 bg-[#DF3131] text-white text-[13px] font-heading font-bold tracking-[0.14em] uppercase hover:bg-[#c52828] transition-colors"
              >
                View Services &amp; Rates
              </Link>
              <Link
                href="/services#plans"
                className="inline-block px-8 py-3 border-[1.5px] border-[#DF3131] text-[#DF3131] text-[13px] font-heading font-bold tracking-[0.14em] uppercase hover:bg-[#DF3131] hover:text-white transition-colors"
              >
                Compare Plans
              </Link>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </main>
  );
}
