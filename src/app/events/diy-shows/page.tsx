"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import ScrollReveal from "@/components/ScrollReveal";
import EnhancedMarquee from "@/components/EnhancedMarquee";
import TextSplit from "@/components/TextSplit";
import { VideoMuteProvider, VideoCarousel, VideoModal } from "@/components/events/EventsVideo";
import { VideoSources } from "@/lib/video-sources";
import { DIY_SHOWS_RAW, DIY_HERO_CLIPS } from "@/lib/data/events";
import { shuffleArray } from "@/lib/utils";
import PageLoadGate from "@/components/PageLoadGate";

export default function DIYShowsPage() {
  const [modalVideo, setModalVideo] = useState<{ video: string; title: string } | null>(null);
  const [shuffled, setShuffled] = useState(DIY_SHOWS_RAW);
  const [heroVideo, setHeroVideo] = useState<string | null>(null);
  const [heroReady, setHeroReady] = useState(false);

  useEffect(() => {
    setShuffled(shuffleArray(DIY_SHOWS_RAW));
    setHeroVideo(DIY_HERO_CLIPS[Math.floor(Math.random() * DIY_HERO_CLIPS.length)]);
  }, []);

  // 2026-12-20 (Claude): removed a `<link rel="preload" as="video">` effect
  // that used to live here -- as="video" was proposed in the Fetch spec but
  // Chrome and Safari both explicitly never implemented it (see
  // https://bugs.chromium.org/p/chromium/issues/detail?id=977033), so this
  // was doing nothing but logging "unsupported `as` value" to the console
  // on every page load. The hero <video> element's own `preload="metadata"`
  // already starts loading as soon as it mounts; heroReady (used for the
  // fade-in below) comes from its onCanPlay handler, not from this.

  // 2026-12-27 (Claude): removed dead `visibleCount`/`visibleEvents`/
  // `hasMore` pagination scaffolding here -- the grid below has always
  // rendered straight from DIY_SHOWS_RAW (all of it), never from the old
  // `visibleEvents`, so it was fully inert (eslint already flagged all
  // three as unused). Left in place, it was a latent trap: if this list
  // ever grows past 12 and someone later wires the grid to a sliced list
  // instead of the full one without also adding real pagination, items
  // past #12 would silently stop appearing with nothing erroring.

  return (
  <VideoMuteProvider>
  <PageLoadGate label="Loading DIY shows">
  <main className="pb-12 bg-white dark:bg-[#1C1C1E]">
  <script
    type="application/ld+json"
    dangerouslySetInnerHTML={{
      __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "WYZ Design DIY Shows",
        description: "DIY music shows and underground events hosted by WYZ Design in Los Angeles (roots in Chicago).",
        itemListElement: DIY_SHOWS_RAW.slice(0, 5).map((event, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: {
            "@type": "Event",
            name: event.title,
            organizer: { "@type": "Organization", name: "WYZ Design", url: "https://www.wyzdesign.com" },
            location: { "@type": "Place", name: "Chicago, IL / Los Angeles, CA" },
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
   <section className="relative -mt-20 lg:-mt-24 pt-20 lg:pt-24 min-h-screen overflow-hidden hero-banner hero-glow hero-particles">
      <div className="absolute inset-0 z-0">
        {heroVideo && (
        <video
         key={heroVideo}
         autoPlay
         muted
         loop
         playsInline
         preload="auto"
         style={{ opacity: heroReady ? 1 : 0, transition: "opacity 0.7s ease-in" }}
         className="absolute inset-0 w-full h-full object-cover md:[filter:saturate(1.2)_contrast(1.1)] z-[1]"
         /* 2026-12-10: removed a forced seek to 7s on load (task #92 asked this hero start at 0 immediately, not jump ahead) — same fix as the main /events hero. */
         onCanPlay={(e) => { void e.currentTarget.play().catch(() => {}); setHeroReady(true); }}
        ><VideoSources src={heroVideo} /></video>
        )}
        <div className="absolute inset-0 bg-black z-0" />
        <div className="absolute inset-0 bg-black/75 z-[2]" />
       </div>
      {/* Text overlay */}
      <div className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6 sm:px-10 lg:px-16 text-center">
        <div className="relative z-10">
          <h1 className="wz-stack text-[1.75rem] sm:text-[2.5rem] md:text-[3rem] lg:text-[4rem] font-heading font-black text-white tracking-[0.08em] mb-6 sm:mb-10 max-w-lg mx-auto" style={{ lineHeight: 0.9 }}>
         <span className="text-[#DF3131]"><TextSplit stagger={0.03} direction="up">DIY</TextSplit></span> <TextSplit stagger={0.03} direction="up">SHOWS</TextSplit><br />
         <TextSplit stagger={0.03} direction="up">RAW</TextSplit> <span className="text-[#DF3131]"><TextSplit stagger={0.03} direction="up">ENERGY</TextSplit></span>
        </h1>
        <p className="text-[16px] sm:text-[16px] lg:text-[17px] text-white/70 max-w-[calc(100vw-3rem)] sm:max-w-sm leading-relaxed mb-8 sm:mb-10 mx-auto">
        Underground. Unfiltered. Unforgettable. The DIY shows that built our community.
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
    {(["ACTION SACK","CREATIVE CLOUD","FREQUINOX","LOCAL LOVE","SECRET STASH","C.O. RELOADED"] as const).map((word, i) => {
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

  {/* ═══ DIY SHOWS CAROUSEL ═══ */}
  <ScrollReveal animation="fadeUp" delay={0.1}>
  <div className="mt-12 mb-6 max-w-[130rem] mx-auto px-6 lg:px-12">
  <div className="text-center mb-4">
   <h2 className="text-[1.5rem] sm:text-[1.75rem] md:text-[2rem] lg:text-[2.5rem] font-heading font-black text-[#333] dark:text-[#e0e0e0] tracking-[0.08em] mb-4">DIY SHOWS: RECAPS</h2>
  </div>
  </div>
  <VideoCarousel items={shuffled} onPlay={(v) => setModalVideo(v)} />
  </ScrollReveal>

  {/* ═══ FLYER GALLERY ═══ */}
  <ScrollReveal animation="fadeUp" delay={0.1}>
  <div className="mb-12 max-w-[130rem] mx-auto px-6 lg:px-12">
  <div className="text-center mb-4">
   <h2 className="text-[1.5rem] sm:text-[1.75rem] md:text-[2rem] lg:text-[2.5rem] font-heading font-black text-[#333] dark:text-[#e0e0e0] tracking-[0.08em] mb-4">DIY SHOWS: FLYERS</h2>
   <p className="text-[14px] text-[#666] dark:text-[#b0b0b0] mt-2 tracking-wider">ALL FLYERS DESIGNED BY WYZ DESIGN</p>
  </div>
  </div>
  <div className="max-w-[130rem] mx-auto px-6 lg:px-12">
  <div className="columns-2 sm:columns-3 md:columns-4 lg:columns-5 gap-2">
  {DIY_SHOWS_RAW.map((e) => {
  // 2026-12-20 (Claude): `flyer` is an explicit per-show override (see
  // events.ts) -- undefined means "use the derived path" (the common case,
  // where the flyer really is named after the video), null means "no real
  // flyer file was found for this one, show a placeholder instead of a
  // broken/blank image."
  const derivedFlyer = e.video.replace(".mp4", ".jpg").replace("/videos/diy-shows/", "/images/event-flyers/");
  const flyerSrc = "flyer" in e ? e.flyer : derivedFlyer;
  return (
  <div key={e.title} className="group cursor-pointer relative overflow-hidden bg-[#f5f5f5] dark:bg-[#252528] mb-2 break-inside-avoid aspect-[4/3]">
  {flyerSrc ? (
    <Image src={flyerSrc} alt={e.title} width={400} height={300} className="w-full h-full object-cover group-hover:scale-95 transition-transform duration-500" loading="lazy"
    onError={(ev) => { (ev.target as HTMLImageElement).style.display = 'none'; }} />
  ) : (
    <div className="w-full h-full flex items-center justify-center text-center px-3">
      <span className="text-[11px] tracking-[0.15em] uppercase text-[#999] dark:text-[#777] font-semibold">{e.title}</span>
    </div>
  )}
  <div className="absolute inset-0 bg-black/50 pointer-events-none" />
  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" style={{ background: "radial-gradient(circle at 50% 42%, rgba(255,255,255,0.28), rgba(0,0,0,0) 62%)" }} />
  </div>
  );
  })}
  </div>
  </div>
  </ScrollReveal>

  {modalVideo && <VideoModal video={modalVideo.video} title={modalVideo.title} onClose={() => setModalVideo(null)} />}
  </main>
  </PageLoadGate>
  </VideoMuteProvider>
  );
}