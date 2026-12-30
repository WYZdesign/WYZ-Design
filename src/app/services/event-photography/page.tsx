"use client";

import Link from "next/link";

import { FiArrowRight as GlArrowRight } from "@/components/icons/wyz-icons";
export default function EventPhotography() {
  return (
    <>
<script
  type="application/ld+json"
  dangerouslySetInnerHTML={{
    __html: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Service",
      name: "Event Photography",
      description: "Expert event photography for concerts, showcases, and private events.",
      url: "https://www.wyzdesign.com/services/event-photography",
      image: "https://www.wyzdesign.com/wyz-og-image.png",
      provider: {
        "@type": "LocalBusiness",
        name: "WYZ Design",
        url: "https://www.wyzdesign.com",
      },
      areaServed: {
        "@type": "Country",
        name: "United States",
      },
      serviceType: "Event Photography",
      offers: {
        "@type": "Offer",
        price: "200",
        priceCurrency: "USD",
      },
    }),
  }}
/>
<script
  type="application/ld+json"
  dangerouslySetInnerHTML={{
    __html: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://www.wyzdesign.com" },
        { "@type": "ListItem", position: 2, name: "Event Photography", item: "https://www.wyzdesign.com/services/event-photography" },
      ],
    }),
  }}
/>
<main className="min-h-screen bg-white dark:bg-[#111] pb-20">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <p className="text-[#DF3131] font-heading font-bold tracking-[0.15em] uppercase text-sm mb-2">Photography Service</p>
          <h1 className="text-[clamp(1.5rem,7vw,4rem)] font-heading font-bold tracking-[0.06em] sm:tracking-[0.15em] uppercase text-[#333333] dark:text-[#e0e0e0] mb-6 sm:mb-8" style={{ overflowWrap: "anywhere" }}>
            Event Photography
          </h1>
          <p className="text-lg text-[#666665] dark:text-white/60 mb-12">Capture every moment of your event, conferences, parties, launches, mixers, and live performances.</p>

          {/* 2026-12-25 (Claude): this two-column block sits inside the page's
              outer text-center wrapper (the hero title/intro above are meant
              centered), but its own content -- a bulleted list and a
              pricing table using flex justify-between rows -- was always
              meant to read left-aligned, the way any list or price sheet
              does. Nothing here reset that inherited text-center back to
              left, so the left-aligned icon bullets/the pricing component
              themselves still visually landed left (thanks to flex), but
              their actual *text* inherited center alignment, and the two
              headings above them were forced to it a second time
              independently (h1-h6 are globally text-align:center in
              globals.css, which beats an inherited value regardless, so a
              plain text-left here wouldn't have fixed the headings alone).
              Live-confirmed on production: both headings centered, with a
              wrapped bullet line centering its second line under the first
              instead of staying flush left under the arrow icon. text-left
              here resets the whole block for every normal child; the two
              headings below carry their own text-left for the same reason
              the FAQ/footer fixes needed one. */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16 text-left">
            <div>
              <h2 className="text-[1.5rem] sm:text-[1.75rem] md:text-[2rem] lg:text-[2.5rem] font-heading font-bold tracking-[0.15em] uppercase text-[#333333] dark:text-[#e0e0e0] mb-4 text-left">Event Types</h2>
              <ul className="space-y-3 text-[#666665] dark:text-white/60">
                <li className="flex items-start gap-3"><span className="text-[#DF3131] mt-1"><GlArrowRight aria-hidden="true" /></span> Corporate events &amp; conferences</li>
                <li className="flex items-start gap-3"><span className="text-[#DF3131] mt-1"><GlArrowRight aria-hidden="true" /></span> Parties &amp; celebrations</li>
                <li className="flex items-start gap-3"><span className="text-[#DF3131] mt-1"><GlArrowRight aria-hidden="true" /></span> Product launches &amp; brand activations</li>
                <li className="flex items-start gap-3"><span className="text-[#DF3131] mt-1"><GlArrowRight aria-hidden="true" /></span> Concerts &amp; live performances</li>
                <li className="flex items-start gap-3"><span className="text-[#DF3131] mt-1"><GlArrowRight aria-hidden="true" /></span> Networking mixers &amp; community events</li>
                <li className="flex items-start gap-3"><span className="text-[#DF3131] mt-1"><GlArrowRight aria-hidden="true" /></span> Private functions &amp; intimate gatherings</li>
              </ul>
            </div>
            <div className="bg-[#333333] text-white p-8">
              <h3 className="text-[1.25rem] sm:text-[1.5rem] md:text-[1.75rem] lg:text-[2rem] font-heading font-bold tracking-[0.15em] uppercase mb-3 text-left">Pricing</h3>
              <div className="space-y-4">
                <div className="border-b border-gray-600 pb-4">
                  <div className="flex justify-between">
                    <span className="font-semibold">Standard Event</span>
                    <span className="text-[#DF3131] font-bold">$200/event</span>
                  </div>
                  <p className="text-sm text-[#666] mt-1">Up to 4 hours. Includes 50+ edited photos.</p>
                </div>
                <div className="border-b border-gray-600 pb-4">
                  <div className="flex justify-between">
                    <span className="font-semibold">Extended Event</span>
                    <span className="text-[#DF3131] font-bold">$350/event</span>
                  </div>
                  <p className="text-sm text-[#666] mt-1">4 - 8 hours. Includes 100+ edited photos.</p>
                </div>
                <div className="border-b border-gray-600 pb-4">
                  <div className="flex justify-between">
                    <span className="font-semibold">Multi-Day Event</span>
                    <span className="text-[#DF3131] font-bold">Custom Quote</span>
                  </div>
                  <p className="text-sm text-[#666] mt-1">Pricing based on scope and days.</p>
                </div>
                <div>
                  <div className="flex justify-between">
                    <span className="font-semibold">Add-On: Second Shooter</span>
                    <span className="text-[#DF3131] font-bold">+$150</span>
                  </div>
                  <p className="text-sm text-[#666] mt-1">Additional photographer for full coverage.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[#f5f5f5] dark:bg-[#252528] p-8 mb-16">
            <h2 className="text-[1.5rem] sm:text-[1.75rem] md:text-[2rem] lg:text-[2.5rem] font-heading font-bold tracking-[0.15em] uppercase text-[#333333] dark:text-[#e0e0e0] mb-4">What You Get</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-[#DF3131] mb-2">48hr</p>
                <p className="text-sm text-[#666665] dark:text-white/60">Sneak peek preview delivery</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-[#DF3131] mb-2">5 Days</p>
                <p className="text-sm text-[#666665] dark:text-white/60">Full gallery delivery</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-[#DF3131] mb-2">Online</p>
                <p className="text-sm text-[#666665] dark:text-white/60">Shareable gallery with downloads</p>
              </div>
            </div>
          </div>

          <div className="text-center">
            <Link href="/booking?service=event-photography" className="bg-[#DF3131] text-white w-full sm:w-auto max-w-full whitespace-normal text-center px-5 sm:px-8 py-3 text-[12px] sm:text-[15px] leading-snug font-heading font-bold tracking-[0.08em] sm:tracking-[0.15em] uppercase hover:bg-[#B82020] transition-colors inline-block">
              Book &amp; Pay for Event Photography
            </Link>
          </div>
        </div>
      </main>
</>
  );
}
