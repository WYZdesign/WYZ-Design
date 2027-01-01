"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import ScrollReveal from "@/components/ScrollReveal";
import EnhancedMarquee from "@/components/EnhancedMarquee";
import TextSplit from "@/components/TextSplit";
import { FiX } from "@/components/icons/wyz-icons";
import PageLoadGate from "@/components/PageLoadGate";

const GALLERY_IMAGES = [
  "/images/photo-mixers/FD_ART_1_001.webp",
  "/images/photo-mixers/FD_ART_1_005.webp",
  "/images/photo-mixers/FD_ART_1_008.webp",
  "/images/photo-mixers/FD_ART_2_002.webp",
  "/images/photo-mixers/FD_ART_2_005.webp",
  "/images/photo-mixers/FD_ART_2_009.webp",
  "/images/photo-mixers/FD_ART_3_001.webp",
  "/images/photo-mixers/FD_ART_3_004.webp",
  "/images/photo-mixers/FD_ART_3_007.webp",
  "/images/photo-mixers/FD_HILL_1_001.webp",
  "/images/photo-mixers/FD_HILL_1_004.webp",
  "/images/photo-mixers/FD_HILL_1_008.webp",
  "/images/photo-mixers/FD_HILL_2_001.webp",
  "/images/photo-mixers/FD_HILL_2_005.webp",
  "/images/photo-mixers/FD_HILL_2_009.webp",
  "/images/photo-mixers/FD_HILL_3_001.webp",
  "/images/photo-mixers/FD_HILL_3_004.webp",
  "/images/photo-mixers/FD_HILL_3_008.webp",
];

export default function PhotoMixersPage() {
  const [lightbox, setLightbox] = useState<number | null>(null);

  return (
  <PageLoadGate label="Loading photo mixers">
  <main className="pb-12 bg-white dark:bg-[#1C1C1E]">
  <script
    type="application/ld+json"
    dangerouslySetInnerHTML={{
      __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "WYZ Design Photo Mixers",
        description: "Photo mixers, creative meetups, and community gatherings by WYZ Design at FD Photo Studio.",
        itemListElement: GALLERY_IMAGES.slice(0, 5).map((_, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: {
            "@type": "Event",
            name: `FD Photo Mixer ${i + 1}`,
            organizer: { "@type": "Organization", name: "WYZ Design", url: "https://www.wyzdesign.com" },
            location: { "@type": "Place", name: "FD Photo Studio, Los Angeles, CA" },
            eventStatus: "https://schema.org/EventScheduled",
            eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
          },
        })),
      }),
    }}
  />

  {/* HERO */}
  <ScrollReveal animation="fadeIn" duration={1.2}>
   {/* pt-28 (vs the usual pt-20): this hero's heading is short enough that
       flex-centering inside min-h-[60vh] left it floating close to the top
       of the section, and the fixed header's real height (~85px, via the
       global safe-area-inset-top min-height bump) clipped into it -- confirmed
       live, h1 top sat at 67px against an 85px-tall header. Bumping the base
       top padding gives the centered content enough of a floor to clear it. */}
   <section className="relative -mt-20 lg:-mt-24 pt-28 lg:pt-24 min-h-[60vh] sm:min-h-[70vh] lg:min-h-screen overflow-hidden hero-banner hero-glow hero-particles">
      <div className="absolute inset-0 z-0 bg-black" />
      <div className="absolute inset-0 bg-black/75 z-[1]" />
      <div className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6 sm:px-10 lg:px-16 text-center">
        <div className="relative z-10">
          <h1 className="wz-stack text-[1.75rem] sm:text-[2.5rem] md:text-[3rem] lg:text-[4rem] font-heading font-black text-white tracking-[0.08em] mb-6 sm:mb-10 max-w-lg mx-auto" style={{ lineHeight: 0.9 }}>
         <span className="text-[#DF3131]"><TextSplit stagger={0.03} direction="up">FD PHOTO</TextSplit></span> <TextSplit stagger={0.03} direction="up">MIXERS</TextSplit><br />
         <TextSplit stagger={0.03} direction="up">CREATE</TextSplit> <span className="text-[#DF3131]"><TextSplit stagger={0.03} direction="up">TOGETHER</TextSplit></span>
        </h1>
        <p className="text-[16px] sm:text-[16px] lg:text-[17px] text-white/70 max-w-[calc(100vw-3rem)] sm:max-w-sm leading-relaxed mb-8 sm:mb-10 mx-auto">
        A creative meetup at FD Photo Studio where photographers, models, and artists connect, shoot, and build.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mt-3 sm:mt-4">
          <Link href="/events" className="px-6 sm:px-10 py-3 sm:py-4 bg-white text-[#111] border-2 border-white text-[12px] sm:text-[15px] font-bold tracking-[0.12em] text-center hover:bg-[#DF3131] hover:text-white hover:border-[#DF3131] transition-all">
            ALL EVENTS
          </Link>
          <Link href="/booking?service=event-photography" className="px-6 sm:px-10 py-3 sm:py-4 bg-transparent text-white border-2 border-white/60 text-[12px] sm:text-[15px] font-bold tracking-[0.12em] text-center hover:bg-white hover:text-[#111] transition-all">
            BOOK A SESSION
          </Link>
        </div>
        </div>
      </div>
    </section>
  </ScrollReveal>

  {/* MARQUEE */}
  <section className="py-3 sm:py-6">
  <EnhancedMarquee speed="semislow" pauseOnHover gradientFade className="bg-white dark:bg-[#1C1C1E]">
    {(["FD MIXERS","PORTRAITS","STUDIO","COLLAB","NETWORK","CREATE"] as const).map((word, i) => {
      const M = ["text-[#DF3131]", "text-[#111] dark:text-white", "marquee-outline", "text-[#6E6E6E] dark:text-[#666]"];
      return (
        <span key={i} className="inline-flex items-center">
          <span className={`inline-flex items-center text-[1.25rem] sm:text-[1.75rem] font-heading font-black tracking-[0.08em] uppercase px-4 sm:px-6 ${M[i % 4]}`}>{word}</span>
          <span className="inline-flex items-center text-[1.25rem] sm:text-[1.75rem] font-heading font-black tracking-[0.08em] uppercase px-4 sm:px-6 opacity-50 text-[#111] dark:text-white">&bull;</span>
        </span>
      );
    })}
  </EnhancedMarquee>
  </section>

  {/* GALLERY */}
  <ScrollReveal animation="fadeUp" delay={0.1}>
  <div className="mt-12 mb-6 max-w-[130rem] mx-auto px-6 lg:px-12">
    <div className="text-center mb-8">
      <p className="text-[11px] sm:text-[12px] font-bold tracking-[0.2em] uppercase text-[#DF3131] mb-3">FD Photo Studio</p>
      <h2 className="text-[1.5rem] sm:text-[1.75rem] md:text-[2rem] lg:text-[2.5rem] font-heading font-black text-[#333] dark:text-[#e0e0e0] tracking-[0.08em] mb-4">MIXER MOMENTS</h2>
      <p className="text-[#666] dark:text-white/70 text-[15px] sm:text-base max-w-2xl mx-auto leading-relaxed">
        Real moments from FD Photo Mixers. A space for creatives to experiment, collaborate, and leave with portfolio-ready work.
      </p>
    </div>

    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
      {GALLERY_IMAGES.map((src, i) => (
        <button
          key={src}
          type="button"
          onClick={() => setLightbox(i)}
          className="group relative aspect-[3/4] overflow-hidden rounded-sm bg-[#111] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DF3131]"
          aria-label={`Open photo mixer image ${i + 1}`}
        >
          <Image
            src={src}
            alt={`FD Photo Mixer studio moment ${i + 1}`}
            fill
            sizes="(max-width:640px) 50vw, (max-width:1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
        </button>
      ))}
    </div>
  </div>
  </ScrollReveal>

  {/* INFO + CTA */}
  <ScrollReveal animation="fadeUp" delay={0.1}>
  <div className="mt-16 mb-6 max-w-[130rem] mx-auto px-6 lg:px-12">
    <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
      <div className="p-6 border border-[#E2E2E2] dark:border-white/10 rounded-sm text-center">
        <p className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#DF3131] mb-2 text-center">Who</p>
        <p className="text-[15px] sm:text-base text-[#333] dark:text-[#e0e0e0] leading-relaxed text-center">Photographers, models, stylists, and creatives looking to build real work together.</p>
      </div>
      <div className="p-6 border border-[#E2E2E2] dark:border-white/10 rounded-sm text-center">
        <p className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#DF3131] mb-2 text-center">Where</p>
        <p className="text-[15px] sm:text-base text-[#333] dark:text-[#e0e0e0] leading-relaxed text-center">FD Photo Studio, Los Angeles. Professional sets, controlled lighting, ready to shoot.</p>
      </div>
      <div className="p-6 border border-[#E2E2E2] dark:border-white/10 rounded-sm text-center">
        <p className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#DF3131] mb-2 text-center">Why</p>
        <p className="text-[15px] sm:text-base text-[#333] dark:text-[#e0e0e0] leading-relaxed text-center">Leave with content, connections, and momentum. No gatekeeping, just work.</p>
      </div>
    </div>
    <div className="text-center mt-10">
      <Link href="/contact" className="inline-block px-8 sm:px-10 py-3 sm:py-4 bg-[#DF3131] text-white text-[12px] sm:text-[14px] font-bold tracking-[0.12em] hover:bg-[#c42a2a] transition-colors">
        GET INVOLVED
      </Link>
    </div>
  </div>
  </ScrollReveal>

  {lightbox !== null && (
    <div className="fixed inset-0 z-[9999] bg-black/95 flex items-center justify-center p-4" onClick={() => setLightbox(null)}>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); setLightbox(null); }}
        className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20 flex h-12 w-12 min-w-[48px] min-h-[48px] items-center justify-center rounded-full border border-white/25 bg-black/50 text-white/90 hover:bg-white/15 hover:text-white"
        aria-label="Close image"
      >
        <FiX className="w-6 h-6" />
      </button>
      <div className="relative w-full max-w-5xl h-[80vh]" onClick={(e) => e.stopPropagation()}>
        <Image
          src={GALLERY_IMAGES[lightbox]}
          alt={`FD Photo Mixer studio moment ${lightbox + 1}`}
          fill
          sizes="100vw"
          className="object-contain"
          priority
        />
      </div>
    </div>
  )}
  </main>
  </PageLoadGate>
  );
}
