"use client";

import Link from "next/link";

import { FiArrowRight as GlArrowRight } from "@/components/icons/wyz-icons";
export default function PhotoRetouching() {
  return (
    <>
<script
  type="application/ld+json"
  dangerouslySetInnerHTML={{
    __html: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Service",
      name: "Photo Retouching",
      description: "Professional photo retouching from basic cleanup to advanced editing.",
      url: "https://www.wyzdesign.com/services/photo-retouching",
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
      serviceType: "Photo Editing",
      offers: {
        "@type": "Offer",
        price: "50",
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
        { "@type": "ListItem", position: 2, name: "Photo Retouching", item: "https://www.wyzdesign.com/services/photo-retouching" },
      ],
    }),
  }}
/>
<main className="min-h-screen bg-white dark:bg-[#111] pb-20">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <p className="text-[#DF3131] font-heading font-bold tracking-[0.15em] uppercase text-sm mb-2">Photography Service</p>
          <h1 className="text-[clamp(1.5rem,7vw,4rem)] font-heading font-bold tracking-[0.06em] sm:tracking-[0.15em] uppercase text-[#333333] dark:text-[#e0e0e0] mb-6 sm:mb-8" style={{ overflowWrap: "anywhere" }}>
            Photo Retouching
          </h1>
          <p className="text-lg text-[#666665] dark:text-white/60 mb-12">Professional retouching and editing to make every image look its best, skin smoothing, color correction, background removal, and more.</p>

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
              <h2 className="text-[1.5rem] sm:text-[1.75rem] md:text-[2rem] lg:text-[2.5rem] font-heading font-bold tracking-[0.15em] uppercase text-[#333333] dark:text-[#e0e0e0] mb-4 text-left">Services</h2>
              <ul className="space-y-3 text-[#666665] dark:text-white/60">
                <li className="flex items-start gap-3"><span className="text-[#DF3131] mt-1"><GlArrowRight aria-hidden="true" /></span> Skin smoothing &amp; blemish removal</li>
                <li className="flex items-start gap-3"><span className="text-[#DF3131] mt-1"><GlArrowRight aria-hidden="true" /></span> Color correction &amp; grading</li>
                <li className="flex items-start gap-3"><span className="text-[#DF3131] mt-1"><GlArrowRight aria-hidden="true" /></span> Background removal &amp; replacement</li>
                <li className="flex items-start gap-3"><span className="text-[#DF3131] mt-1"><GlArrowRight aria-hidden="true" /></span> Object removal &amp; cleanup</li>
                <li className="flex items-start gap-3"><span className="text-[#DF3131] mt-1"><GlArrowRight aria-hidden="true" /></span> Teeth whitening &amp; eye enhancement</li>
                <li className="flex items-start gap-3"><span className="text-[#DF3131] mt-1"><GlArrowRight aria-hidden="true" /></span> Body contouring (subtle, natural)</li>
                <li className="flex items-start gap-3"><span className="text-[#DF3131] mt-1"><GlArrowRight aria-hidden="true" /></span> Composite &amp; manipulation work</li>
              </ul>
            </div>
            <div className="bg-[#f5f5f5] dark:bg-[#252528] p-8">
              <h3 className="text-[1.25rem] sm:text-[1.5rem] md:text-[1.75rem] lg:text-[2rem] font-heading font-bold tracking-[0.15em] uppercase text-[#333333] dark:text-[#e0e0e0] mb-3 text-left">Pricing</h3>
              <div className="space-y-4">
                <div className="pb-4 border-b border-gray-200 dark:border-[#444]">
                  <div className="flex justify-between">
                    <span className="font-semibold text-[#333333] dark:text-[#e0e0e0]">Individual Retouch</span>
                    <span className="text-[#DF3131] font-bold">$5/photo</span>
                  </div>
                  <p className="text-sm text-[#666665] dark:text-white/60 mt-1">Skin smoothing, blemish removal, color correction. Basic edits across a whole shoot album are free.</p>
                </div>
                <p className="text-[12px] font-bold tracking-[0.12em] uppercase text-[#666665] dark:text-white/50 pt-1">Advanced work</p>
                <div className="border-b border-gray-200 dark:border-[#444] pb-4">
                  <div className="flex justify-between">
                    <span className="font-semibold text-[#333333] dark:text-[#e0e0e0]">Advanced Retouch</span>
                    <span className="text-[#DF3131] font-bold">$35/photo</span>
                  </div>
                  <p className="text-sm text-[#666665] dark:text-white/60 mt-1">Full retouching including background, objects, and body.</p>
                </div>
                <div className="border-b border-gray-200 dark:border-[#444] pb-4">
                  <div className="flex justify-between">
                    <span className="font-semibold text-[#333333] dark:text-[#e0e0e0]">Extra batches (after first 10)</span>
                    <span className="text-[#DF3131] font-bold">$40 per 10</span>
                  </div>
                  <p className="text-sm text-[#666665] dark:text-white/60 mt-1">Retouches are $5 each for up to 10 photos. More than 10 drops to a flat $40 per extra batch of 10.</p>
                </div>
                <div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-[#333333] dark:text-[#e0e0e0]">Composite / Manipulation</span>
                    <span className="text-[#DF3131] font-bold">Custom Quote</span>
                  </div>
                  <p className="text-sm text-[#666665] dark:text-white/60 mt-1">Complex creative work, pricing depends on scope.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[#333333] text-white p-12 text-center">
            <h2 className="text-[1.5rem] sm:text-[1.75rem] md:text-[2rem] lg:text-[2.5rem] font-heading font-bold tracking-[0.15em] uppercase mb-4">Upload Your Photos</h2>
            <p className="mb-6">Send us your images and we will provide a free estimate before any work begins.</p>
            <Link href="/booking?service=photo-retouching" className="bg-[#DF3131] text-white w-full sm:w-auto max-w-full whitespace-normal text-center px-5 sm:px-8 py-3 text-[12px] sm:text-[15px] leading-snug font-heading font-bold tracking-[0.08em] sm:tracking-[0.15em] uppercase hover:bg-[#B82020] transition-colors inline-block">
              Book &amp; Pay for Retouching
            </Link>
          </div>
        </div>
      </main>
</>
  );
}
