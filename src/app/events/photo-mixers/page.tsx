"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import ScrollReveal from "@/components/ScrollReveal";
import EnhancedMarquee from "@/components/EnhancedMarquee";
import TextSplit from "@/components/TextSplit";
import { VideoMuteProvider, VideoCarousel, VideoModal } from "@/components/events/EventsVideo";
import { PHOTO_MIXERS_RAW } from "@/lib/data/events";
import { shuffleArray } from "@/lib/utils";

export default function PhotoMixersPage() {
  const [modalVideo, setModalVideo] = useState<{ video: string; title: string } | null>(null);
  const [shuffled, setShuffled] = useState(PHOTO_MIXERS_RAW);

  useEffect(() => {
    setShuffled(shuffleArray(PHOTO_MIXERS_RAW));
  }, []);

  const hasContent = shuffled.length > 0;

  return (
  <VideoMuteProvider>
  <main className="pb-12 bg-white dark:bg-[#1C1C1E]">
  <script
    type="application/ld+json"
    dangerouslySetInnerHTML={{
      __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "WYZ Design Photo Mixers",
        description: "Photo mixers, creative meetups, and community gatherings by WYZ Design.",
        itemListElement: PHOTO_MIXERS_RAW.slice(0, 5).map((event, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: {
            "@type": "Event",
            name: event.title,
            organizer: { "@type": "Organization", name: "WYZ Design", url: "https://www.wyzdesign.com" },
            location: { "@type": "Place", name: "Los Angeles, CA" },
            eventStatus: "https://schema.org/EventCompleted",
            eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
          },
        })),
      }),
    }}
  />
  <style>{`
  .ev-section{contain:layout style}
  .ev-video-card{contain:layout style paint}
  .ev-canvas-wrap{contain:layout size style}
  `}</style>

  {/* ═══ HERO ═══ */}
  <ScrollReveal animation="fadeIn" duration={1.2}>
   <section className="relative -mt-20 lg:-mt-24 pt-20 lg:pt-24 min-h-[60vh] sm:min-h-[70vh] lg:min-h-screen overflow-hidden hero-banner hero-glow hero-particles">
      <div className="absolute inset-0 z-0 bg-black" />
      <div className="absolute inset-0 bg-black/75 z-[1]" />
      {/* Text overlay */}
      <div className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6 sm:px-10 lg:px-16 text-center">
        <div className="relative z-10">
          <h1 className="wz-stack text-[1.75rem] sm:text-[2.5rem] md:text-[3rem] lg:text-[4rem] font-heading font-black text-white tracking-[0.08em] mb-6 sm:mb-10 max-w-lg mx-auto" style={{ lineHeight: 0.9 }}>
         <span className="text-[#DF3131]"><TextSplit stagger={0.03} direction="up">PHOTO</TextSplit></span> <TextSplit stagger={0.03} direction="up">MIXERS</TextSplit><br />
         <TextSplit stagger={0.03} direction="up">CREATIVE</TextSplit> <span className="text-[#DF3131]"><TextSplit stagger={0.03} direction="up">COMMUNITY</TextSplit></span>
        </h1>
        <p className="text-[16px] sm:text-[16px] lg:text-[17px] text-white/70 max-w-[calc(100vw-3rem)] sm:max-w-sm leading-relaxed mb-8 sm:mb-10 mx-auto">
        Where photographers, models, and creatives connect. Shoot, share, grow.
        </p>
        <Link href="/events" className="inline-block px-6 sm:px-10 py-3 sm:py-4 bg-transparent text-white border-2 border-white/60 text-[12px] sm:text-[15px] font-bold tracking-[0.12em] text-center hover:bg-white hover:text-[#111] transition-all mt-3 sm:mt-4">
        ALL EVENTS
        </Link>
        </div>
      </div>
    </section>
  </ScrollReveal>

  {/* ═══ MARQUEE ═══ */}
  <section className="py-3 sm:py-6">
  <EnhancedMarquee speed="semislow" pauseOnHover gradientFade className="bg-white dark:bg-[#1C1C1E]">
    {(["PORTRAITS","STREET","STUDIO","COLLAB","NETWORK","CREATE"] as const).map((word, i) => {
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

  {/* ═══ CONTENT ═══ */}
  {hasContent ? (
  <>
  <ScrollReveal animation="fadeUp" delay={0.1}>
  <div className="mt-12 mb-6 max-w-[130rem] mx-auto px-6 lg:px-12">
  <div className="text-center mb-4">
   <h2 className="text-[1.5rem] sm:text-[1.75rem] md:text-[2rem] lg:text-[2.5rem] font-heading font-black text-[#333] dark:text-[#e0e0e0] tracking-[0.08em] mb-4">PHOTO MIXERS — RECAPS</h2>
  </div>
  </div>
  <VideoCarousel items={shuffled} onPlay={(v) => setModalVideo(v)} />
  </ScrollReveal>

  {modalVideo && <VideoModal video={modalVideo.video} title={modalVideo.title} onClose={() => setModalVideo(null)} />}
  </>
  ) : (
  <ScrollReveal animation="fadeUp" delay={0.1}>
  <div className="mt-12 mb-6 max-w-[130rem] mx-auto px-6 lg:px-12">
  <div className="text-center mb-4">
   <h2 className="text-[1.5rem] sm:text-[1.75rem] md:text-[2rem] lg:text-[2.5rem] font-heading font-black text-[#333] dark:text-[#e0e0e0] tracking-[0.08em] mb-4">PHOTO MIXERS</h2>
   <p className="text-[#666] dark:text-white/70 text-[15px] sm:text-base max-w-xl mx-auto leading-relaxed mt-4">
     Content coming soon. We&apos;re curating our best photo mixer recaps and community moments.
     Check back for videos from our creative meetups, portrait sessions, and collaborative shoots.
   </p>
  </div>
  </div>
  </ScrollReveal>
  )}

  </main>
  </VideoMuteProvider>
  );
}