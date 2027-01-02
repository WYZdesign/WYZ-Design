"use client";
import ServiceForm from "@/components/ServiceForm";
import HeroDots from "@/components/HeroDots";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useShuffle } from "@/hooks/useShuffle";
import ScrollReveal from "@/components/ScrollReveal";
import EnhancedMarquee from "@/components/EnhancedMarquee";
import TextSplit from "@/components/TextSplit";
import { getSiteUrl } from "@/lib/site-url";
import { VideoMuteProvider, VideoCarousel, VideoModal } from "@/components/events/EventsVideo";
import { VideoSources } from "@/lib/video-sources";
import PageLoadGate from "@/components/PageLoadGate";

import YouTubeSection from "./_components/YouTubeSection";
import { ALL_EVENT_IMAGES, CLIENT_EVENTS_RAW, DIY_SHOWS_RAW, DIY_HERO_CLIPS, PHOTO_MIXERS_RAW } from "@/lib/data/events";

const ITEMS_PER_PAGE = 12;

export default function EventsPage() {
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);
  const [modalVideo, setModalVideo] = useState<{ video: string; title: string } | null>(null);
  const [shuffled, setShuffled] = useState(ALL_EVENT_IMAGES);
const [heroVideo, setHeroVideo] = useState<string | null>(null);
  const [heroReady, setHeroReady] = useState(false);

  useEffect(() => {
    setShuffled([...ALL_EVENT_IMAGES].sort(() => Math.random() - 0.5));
    // Random recap on every load; plays from 0 (see the hero <video>'s comment below).
    setHeroVideo(DIY_HERO_CLIPS[Math.floor(Math.random() * DIY_HERO_CLIPS.length)]);
  }, []);

  // 2026-12-20 (Claude): removed a `<link rel="preload" as="video">` effect
  // that used to live here -- as="video" was proposed in the Fetch spec but
  // Chrome and Safari both explicitly never implemented it (see
  // https://bugs.chromium.org/p/chromium/issues/detail?id=977033), so this
  // was doing nothing but logging "unsupported `as` value" to the console
  // on every page load. The hero <video> element's own `preload="metadata"`
  // below already starts loading as soon as it mounts; heroReady (used for
  // the fade-in above) comes from its onCanPlay handler, not from this.
 const visibleEvents = shuffled.slice(0, visibleCount);
 const hasMore = visibleCount < shuffled.length;

 const shuffledClientEvents = useShuffle(CLIENT_EVENTS_RAW);
 const shuffledDiYShows = useShuffle(DIY_SHOWS_RAW);
 const shuffledMixers = useShuffle(PHOTO_MIXERS_RAW);

 return (
  <VideoMuteProvider>
  <PageLoadGate label="Loading events">
  <main className="pb-12 bg-white dark:bg-[#1C1C1E]">
  <script
    type="application/ld+json"
    dangerouslySetInnerHTML={{
      __html: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "WYZ Design Events",
        description: "DIY music shows, art shows, live event coverage, and creative meetups hosted by WYZ Design.",
        itemListElement: [
          ...DIY_SHOWS_RAW.slice(0, 5).map((event, i) => ({
            "@type": "ListItem",
            position: i + 1,
            item: {
              "@type": "Event",
              name: event.title,
              organizer: { "@type": "Organization", name: "WYZ Design", url: getSiteUrl() },
              location: { "@type": "Place", name: "Chicago, IL" },
              eventStatus: "https://schema.org/EventCompleted",
              eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
            },
          })),
          ...CLIENT_EVENTS_RAW.slice(0, 3).map((event, i) => ({
            "@type": "ListItem",
            position: DIY_SHOWS_RAW.length + i + 1,
            item: {
              "@type": "Event",
              name: event.title,
              organizer: { "@type": "Organization", name: "WYZ Design", url: getSiteUrl() },
              location: { "@type": "Place", name: "Chicago, IL" },
              eventStatus: "https://schema.org/EventCompleted",
              eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
            },
          })),
        ],
      }),
    }}
  />
  <style>{`
 .hover-lift{transition:transform .3s ease,box-shadow .3s ease}
 .hover-lift:hover{transform:translateY(-4px);box-shadow:0 12px 24px rgba(0,0,0,.1)}
 .dark .hover-lift:hover{box-shadow:0 12px 24px rgba(0,0,0,.45)}
 @keyframes ytPulse{0%,100%{box-shadow:0 0 0 0 rgba(255,0,0,.4)}50%{box-shadow:0 0 0 20px rgba(255,0,0,0)}}
 .yt-pulse{animation:ytPulse 2s infinite}
 @keyframes ytFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
 .yt-float{animation:ytFloat 4s ease-in-out infinite}
 .ev-section{contain:layout style}
 .ev-video-card{contain:layout style paint}
 .ev-canvas-wrap{contain:layout size style}
 `}</style>

{/* ═══ 1. HERO ═══ */}
  <ScrollReveal animation="fadeIn" duration={1.2}>
   <section className="relative -mt-20 lg:-mt-24 pt-20 lg:pt-24 min-h-screen overflow-hidden hero-banner">
      <HeroDots variant={3} />
{/* Single hero video - desktop and mobile previously rendered two separate
    <video autoPlay> elements of the same file (one hidden via `hidden md:block`,
    the other via `md:hidden`); both still downloaded/buffered regardless of
    which was visible, doubling the bandwidth cost of every hero load. The only
    real difference between them was the saturate/contrast filter, which now
    applies at the md breakpoint via a plain CSS class instead of a second
    element. */}
<div className="absolute inset-0 z-0">
      {/* 2026-12-09 (Claude): the opaque bg-black fallback below used to
          share the same z-0 stacking level as this video but came AFTER it
          in the DOM, so it painted on top and fully hid the video every
          time -- the video was actually loading and playing the whole
          time (confirmed live: readyState 4, not paused, currentTime
          advancing), it just could never be seen. Giving the video its own
          higher z-index (and bumping the dark tint above that) fixes the
          stacking without changing the fallback/tint behavior. */}
      {/* 2027-01-01: hero background video renders at full dimensions (contain, never cropped) */}
      {heroVideo && (
      <video
       key={heroVideo}
       autoPlay
       muted
       loop
       playsInline
       preload="metadata"
       style={{ opacity: heroReady ? 1 : 0, transition: "opacity 0.7s ease-in" }}
       className="absolute inset-0 w-full h-full object-contain md:[filter:saturate(1.2)_contrast(1.1)] z-[1]"
       /* 2026-12-10 (Claude): used to force-seek to the 7s mark on every
          load (onLoadedMetadata). On mobile this made the hero visibly
          jump/skip right as it appeared instead of just starting -- per
          direct instruction, the video now plays from 0 like any other
          autoplaying background video. */
       onCanPlay={(e) => { void e.currentTarget.play().catch(() => {}); setHeroReady(true); }}
      ><VideoSources src={heroVideo} /></video>
      )}
      <div className="absolute inset-0 bg-black z-0" />
      <div className="absolute inset-0 bg-black/75 z-[2]" />
     </div>
{/* Text overlay */}
<div className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6 sm:px-10 lg:px-16 text-center">
    <div className="relative z-10 w-full">
      <h1 className="wz-events-hero text-[1.75rem] sm:text-[2.5rem] md:text-[3rem] lg:text-[4rem] font-heading font-black text-white tracking-[0.08em] mb-6 sm:mb-10 mx-auto" style={{ lineHeight: 0.9 }}>
     <span className="block whitespace-nowrap"><span className="text-[#DF3131]"><TextSplit stagger={0.03} direction="up">SIMPLIFY</TextSplit></span>{" "}<TextSplit stagger={0.03} direction="up">YOUR</TextSplit></span>
     <span className="block whitespace-nowrap"><TextSplit stagger={0.03} direction="up">EVENT</TextSplit>{" "}<span className="text-[#DF3131]"><TextSplit stagger={0.03} direction="up">PLANNING</TextSplit></span></span>
    </h1>
   <p className="text-[16px] sm:text-[16px] lg:text-[17px] text-white/70 max-w-[calc(100vw-3rem)] sm:max-w-sm leading-relaxed mb-8 sm:mb-10 mx-auto">
   Let our team handle the planning, from the first idea to the final encore. You&apos;ll get an event that&apos;s easy, stress-free, and unforgettable.
   </p>
   {/* 2026-12-09 (Claude): these two were inline-block with ad-hoc
       margin-top/margin-left spacing -- on mobile, where they stack, that
       left only a 12px top margin between them (felt cramped), per the
       "make gap between buttons on event page hero section" request. A flex
       row with an explicit gap gives consistent, proper spacing on every
       screen size instead of relying on margins. */}
   <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mt-2 sm:mt-4">
   <Link href="/booking?service=event-photography" className="px-6 sm:px-10 py-3 sm:py-4 bg-white text-[#111] border-2 border-white text-[12px] sm:text-[15px] font-bold tracking-[0.12em] text-center hover:bg-[#DF3131] hover:text-white hover:border-[#DF3131] transition-all">
   BOOK NOW
    </Link>
   <Link href="/events/gallery" className="px-6 sm:px-10 py-3 sm:py-4 bg-transparent text-white border-2 border-white/60 text-[12px] sm:text-[15px] font-bold tracking-[0.12em] text-center hover:bg-white hover:text-[#111] transition-all">
   EVENT GALLERY
    </Link>
   </div>
    </div>
   </div>
   </section>
  </ScrollReveal>

{/* ═══ EVENTS MARQUEE ═══ */}
  <section className="py-3 sm:py-6">
  <EnhancedMarquee speed="semislow" pauseOnHover className="bg-white dark:bg-[#1C1C1E]">
    {(["CONCERTS","DIY SHOWS","MIXERS","ART SHOWS","RECAPS","LIVE COVERAGE"] as const).map((word, i) => {
      const M = ["text-[#DF3131]", "text-[#111] dark:text-white", "marquee-outline", "text-[#6E6E6E] dark:text-[#666]"];
      return (
        <span key={i} className="inline-flex items-center">
          <span className={`inline-flex items-center text-[1.25rem] sm:text-[1.75rem] font-heading font-black tracking-[0.08em] uppercase px-4 sm:px-6 ${M[(i + 1) % 4]}`}>{word}</span>
          <span className="inline-flex items-center text-[1.25rem] sm:text-[1.75rem] font-heading font-black tracking-[0.08em] uppercase px-4 sm:px-6 opacity-50 text-[#111] dark:text-white">&bull;</span>
        </span>
      );
    })}
  </EnhancedMarquee>
  </section>

{/* ═══ 2. Sign-Up ═══ */}
 <ScrollReveal animation="foldDown" duration={1.0}>
 <div className="relative overflow-hidden bg-black">
   {/* 2026-12-20 (Claude): was `priority` -- this is the second section on
       the page, below the hero video and the marquee, so it's not the LCP
       element and doesn't need eager high-priority fetch. */}
   <Image src="/concert-crowd.jpg" alt="Concert Crowd" fill sizes="100vw" className="absolute inset-0 w-full h-full object-cover" style={{ opacity: 0.7 }} />
   <div className="absolute inset-0 bg-black/30 z-[1]" />
  <div className="relative z-10 flex flex-col items-center justify-center py-12 sm:py-16 px-6 text-center">
 <h2 className="text-[1.5rem] sm:text-[1.75rem] md:text-[2rem] lg:text-[3rem] xl:text-[4rem] font-heading font-black text-white tracking-[0.08em] leading-tight mb-4">
 SIGN-UP FOR<br />
 <span className="text-[#DF3131]">FUTURE</span> EVENTS
 </h2>
 <p className="text-white/80 text-base sm:text-lg lg:text-xl max-w-2xl leading-relaxed mb-4">
 Stay up to date with all our future DIY music events and art shows.
 </p>
 <Link href="/booking?service=event-photography" className="inline-block px-8 sm:px-14 py-3 sm:py-5 bg-[#DF3131] text-white text-base sm:text-xl font-bold tracking-[0.12em] hover:bg-white hover:text-[#111] transition-all">
 STAY IN THE LOOP
 </Link>
 </div>
 </div>
 </ScrollReveal>

 {/* ═══ 3. DIY Shows Carousel ═══ */}
 <ScrollReveal animation="fadeUp" delay={0.1}>
 <div className="mt-12 mb-6 max-w-[130rem] mx-auto px-6 lg:px-12">
 <div className="text-center mb-4">
  <h2 className="text-[1.5rem] sm:text-[1.75rem] md:text-[2rem] lg:text-[2.5rem] font-heading font-black text-[#333] dark:text-[#e0e0e0] tracking-[0.08em] mb-2">DIY SHOWS</h2>
  <Link href="/events/diy-shows" className="inline-block text-[11px] sm:text-[12px] font-bold tracking-[0.15em] uppercase text-[#DF3131] hover:underline mb-2">
   View All DIY Shows &rarr;
  </Link>
 </div>
 </div>
 <VideoCarousel items={shuffledDiYShows} onPlay={(v) => setModalVideo(v)} />
 </ScrollReveal>

  {/* ═══ 5. Client Events Carousel ═══ */}
  <ScrollReveal animation="fadeUp" delay={0.1}>
  <div className="mt-16 sm:mt-24 mb-12 max-w-[130rem] mx-auto px-6 lg:px-12">
  <div className="text-center mb-4">
   <h2 className="text-[1.5rem] sm:text-[1.75rem] md:text-[2rem] lg:text-[2.5rem] font-heading font-black text-[#333] dark:text-[#e0e0e0] tracking-[0.08em] mb-2">CLIENT EVENTS</h2>
   <Link href="/events/client-events" className="inline-block text-[11px] sm:text-[12px] font-bold tracking-[0.15em] uppercase text-[#DF3131] hover:underline mb-2">
    View All Client Events &rarr;
   </Link>
  </div>
  </div>
  <VideoCarousel items={shuffledClientEvents} onPlay={(v) => setModalVideo(v)} direction="right" />
  </ScrollReveal>

  {/* ═══ 5b. Photo Mixers Carousel (renders once PHOTO_MIXERS_RAW has entries) ═══ */}
  {shuffledMixers.length > 0 && (
  <ScrollReveal animation="fadeUp" delay={0.1}>
  <div className="mt-16 sm:mt-24 mb-12 max-w-[130rem] mx-auto px-6 lg:px-12">
  <div className="text-center mb-4">
   <h2 className="text-[1.5rem] sm:text-[1.75rem] md:text-[2rem] lg:text-[2.5rem] font-heading font-black text-[#333] dark:text-[#e0e0e0] tracking-[0.08em] mb-2">PHOTO MIXERS</h2>
   <Link href="/events/photo-mixers" className="inline-block text-[11px] sm:text-[12px] font-bold tracking-[0.15em] uppercase text-[#DF3131] hover:underline mb-2">
    View All Photo Mixers &rarr;
   </Link>
  </div>
  </div>
  <VideoCarousel items={shuffledMixers} onPlay={(v) => setModalVideo(v)} />
  </ScrollReveal>
  )}

  {/* ═══ 6. YouTube Section ═══ */}
  <ScrollReveal animation="fadeUp" delay={0.1}>
  <div className="mt-10 sm:mt-16 mb-12">
  <YouTubeSection />
  </div>
  </ScrollReveal>

 <div className="max-w-[130rem] mx-auto px-6 lg:px-12">
 {/* ═══ 7. Previous Events ═══ */}
 <ScrollReveal animation="fadeUp" delay={0.1}>
 <div>
 <div className="text-center mb-4">
  <h2 className="text-[1.05rem] sm:text-[1.225rem] md:text-[1.4rem] lg:text-[1.75rem] font-heading font-black text-[#333] dark:text-[#e0e0e0] tracking-[0.08em] mb-4">PREVIOUS EVENTS</h2>
  <p className="text-[14px] text-[#666] dark:text-[#b0b0b0] mt-2 tracking-wider">ALL FLYERS/EVENTS DESIGNED BY WYZ DESIGN</p>
 </div>
  <div className="columns-2 sm:columns-3 md:columns-4 lg:columns-5 gap-2">
  {visibleEvents.map((e) => (
  <div key={e.title} className="group cursor-pointer relative overflow-hidden bg-[#f5f5f5] dark:bg-[#252528] mb-2 break-inside-avoid">
  <Image src={e.img} alt={e.title} width={400} height={300} className="w-full h-full object-cover group-hover:scale-95 transition-transform duration-500" loading="lazy"
  onError={(ev) => { (ev.target as HTMLImageElement).style.display = 'none'; }} />
  <div className="absolute inset-0 bg-black/50 pointer-events-none" />
  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" style={{ background: "radial-gradient(circle at 50% 42%, rgba(255,255,255,0.28), rgba(0,0,0,0) 62%)" }} />
  </div>
 ))}
 </div>
 {hasMore && (
 <div className="text-center mt-8">
 <button
 onClick={() => setVisibleCount(prev => prev + ITEMS_PER_PAGE)}
  className="px-6 py-3 bg-[#333] text-white dark:bg-white dark:text-[#111] border-2 border-[#333] dark:border-white text-[16px] font-bold tracking-[0.12em] hover:bg-[#DF3131] hover:text-white hover:border-[#DF3131] dark:hover:bg-[#DF3131] dark:hover:text-white dark:hover:border-[#DF3131] transition-all"
 >
  LOAD MORE +{shuffled.length - visibleCount}
 </button>
 </div>
 )}
 </div>
 </ScrollReveal>
 </div>
 {modalVideo && <VideoModal video={modalVideo.video} title={modalVideo.title} onClose={() => setModalVideo(null)} />}
 <ServiceForm
  services={["Event Coverage", "Event Photography", "Recap Video", "Full Event Production", "Artist Coordination"]}
  formType="booking"
  title="Book Event Coverage"
  subtitle="Tell us the event, the date, and what you need covered."
  submitLabel="REQUEST COVERAGE"
 />
 </main>
 </PageLoadGate>
 </VideoMuteProvider>
 );
}
