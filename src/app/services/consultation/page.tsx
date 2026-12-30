"use client";

import Link from "next/link";

import { FiArrowRight as GlArrowRight } from "@/components/icons/wyz-icons";
export default function CreativeConsultation() {
  return (
    <>
<script
  type="application/ld+json"
  dangerouslySetInnerHTML={{
    __html: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Service",
      name: "Creative Consultation",
      description: "Free creative consultation to unleash your brand's potential.",
      url: "https://www.wyzdesign.com/services/consultation",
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
      serviceType: "Consultation",
      offers: {
        "@type": "Offer",
        price: "0",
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
        { "@type": "ListItem", position: 2, name: "Creative Consultation", item: "https://www.wyzdesign.com/services/consultation" },
      ],
    }),
  }}
/>
<main className="min-h-screen bg-white dark:bg-[#111] pb-20">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <p className="text-[#DF3131] font-heading font-bold tracking-[0.15em] uppercase text-sm mb-2">Free Service</p>
          <h1 className="text-[clamp(1.5rem,7vw,4rem)] font-heading font-bold tracking-[0.06em] sm:tracking-[0.15em] uppercase text-[#333333] dark:text-[#e0e0e0] mb-6 sm:mb-8" style={{ overflowWrap: "anywhere" }}>
            Creative Consultation
          </h1>
          <p className="text-lg text-[#666665] dark:text-white/60 mb-12">A free 30-minute session to explore your vision, define your brand, and map out a creative strategy, no strings attached.</p>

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
              <h2 className="text-[1.5rem] sm:text-[1.75rem] md:text-[2rem] lg:text-[2.5rem] font-heading font-bold tracking-[0.15em] uppercase text-[#333333] dark:text-[#e0e0e0] mb-4 text-left">What to Expect</h2>
              <ul className="space-y-4 text-[#666665] dark:text-white/60">
                <li className="flex items-start gap-3">
                  <span className="text-[#DF3131] mt-1 text-xl"><GlArrowRight aria-hidden="true" /></span>
                  <div>
                    <strong className="text-[#333333] dark:text-[#e0e0e0]">Brand Review</strong>
                    <p className="text-sm mt-1">We look at your current branding, assets, and online presence to identify strengths and gaps.</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-[#DF3131] mt-1 text-xl"><GlArrowRight aria-hidden="true" /></span>
                  <div>
                    <strong className="text-[#333333] dark:text-[#e0e0e0]">Project Scoping</strong>
                    <p className="text-sm mt-1">Define deliverables, timelines, and budget so you know exactly what to expect.</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-[#DF3131] mt-1 text-xl"><GlArrowRight aria-hidden="true" /></span>
                  <div>
                    <strong className="text-[#333333] dark:text-[#e0e0e0]">Creative Direction</strong>
                    <p className="text-sm mt-1">Get professional insight on what will work best for your audience and goals.</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-[#DF3131] mt-1 text-xl"><GlArrowRight aria-hidden="true" /></span>
                  <div>
                    <strong className="text-[#333333] dark:text-[#e0e0e0]">Action Plan</strong>
                    <p className="text-sm mt-1">Walk away with a clear next steps, whether you book with us or not.</p>
                  </div>
                </li>
              </ul>
            </div>
            <div className="bg-[#f5f5f5] dark:bg-[#252528] p-8">
              <h3 className="text-[1.25rem] sm:text-[1.5rem] md:text-[1.75rem] lg:text-[2rem] font-heading font-bold tracking-[0.15em] uppercase text-[#333333] dark:text-[#e0e0e0] mb-3 text-left">Session Details</h3>
              <div className="space-y-3 text-[#666665] dark:text-white/60">
                <div className="flex justify-between border-b border-gray-200 dark:border-[#444] pb-3">
                  <span>Duration</span>
                  <span className="font-semibold text-[#333333] dark:text-[#e0e0e0]">30 minutes</span>
                </div>
                <div className="flex justify-between border-b border-gray-200 dark:border-[#444] pb-3">
                  <span>Format</span>
                  <span className="font-semibold text-[#333333] dark:text-[#e0e0e0]">Video call or phone</span>
                </div>
                <div className="flex justify-between border-b border-gray-200 dark:border-[#444] pb-3">
                  <span>Cost</span>
                  <span className="font-bold text-[#DF3131]">FREE</span>
                </div>
                <div className="flex justify-between border-b border-gray-200 dark:border-[#444] pb-3">
                  <span>Availability</span>
                  <span className="font-semibold text-[#333333] dark:text-[#e0e0e0]">Mon - Sat, 10AM - 7PM PT</span>
                </div>
              </div>
              <Link href="/booking?service=consultation" className="mt-8 bg-[#DF3131] text-white w-full max-w-full px-5 sm:px-8 py-3 text-[12px] sm:text-[15px] leading-snug font-heading font-bold tracking-[0.08em] sm:tracking-[0.15em] uppercase hover:bg-[#B82020] transition-colors inline-block text-center whitespace-normal">
                Book Free Consultation
              </Link>
            </div>
          </div>
        </div>
      </main>
</>
  );
}
