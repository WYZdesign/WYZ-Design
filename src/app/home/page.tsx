"use client";
import { useState, useEffect, useRef, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { FiCamera, FiMonitor, FiVideo, FiMessageCircle, FiGlobe, FiSearch, FiAward } from "@/components/icons/wyz-icons";
import ScrollReveal from "@/components/ScrollReveal";
import { SmoothCarousel, LogoCarousel, VideoPlaylist, CarouselFirstFewReadiness, HomeVideoReadiness } from "@/components/home/HomeCarousels";
import { MIXED_CAROUSEL_1, MIXED_CAROUSEL_2, MIXED_CAROUSEL_3, HOME_CAROUSEL_POOLS, makeRandomHomeCarousels, type MixedCarouselItem } from "@/lib/data/mixed-carousel";

const ALL_HOME_CAROUSEL_ITEMS = [...MIXED_CAROUSEL_1, ...MIXED_CAROUSEL_2, ...MIXED_CAROUSEL_3];
// Spare photo pool for swapping an unsafe tile in place (keeps 3+1 pattern
// and guarantees no repeat in any home carousel after a late NSFW flag).
const HOME_PHOTO_REPLACEMENTS: MixedCarouselItem[] = HOME_CAROUSEL_POOLS.photography.map((src) => ({ src, type: "photography" }));
import { LOGO_INTROS_RAW, CLIENT_LOGOS_RAW, FAQ_ITEMS } from "@/lib/data/home";

import Testimonials from "@/components/Testimonials";
import LeadMagnet from "@/components/LeadMagnet";
import GyroTilt from "@/components/GyroTilt";
import TextMaskReveal from "@/components/TextMaskReveal";
import MagneticElement from "@/components/MagneticElement";
import EnhancedMarquee from "@/components/EnhancedMarquee";
import CountUp from "@/components/CountUp";
import FirstShootPromo from "@/components/FirstShootPromo";

import TextSplit from "@/components/TextSplit";
import ImageReveal from "@/components/ImageReveal";
import { shuffleArray } from "@/lib/utils";

import { FiArrowRight as GlArrowRight } from "@/components/icons/wyz-icons";
const SERVICES = [
 { icon: <FiCamera />, name: "Artist Launch Kit", desc: "Creative direction, photoshoot, cover art, social graphics, landing page. For musicians, models, performers ready to level up.", href: "/services#plans", tab: "FOR ARTISTS" },
 { icon: <FiMonitor />, name: "Brand Identity System", desc: "Logo refresh, visual identity, web design, photo content, social kit. For businesses tired of looking forgettable.", href: "/services#plans", tab: "FOR BRANDS" },
 { icon: <FiVideo />, name: "Studio Growth System", desc: "Event programming, promotional assets, recap content, booking strategy. For studios and production spaces.", href: "/services#plans", tab: "FOR STUDIOS" },
 { icon: <FiMessageCircle />, name: "Event Production", desc: "Flyers, social rollout, Eventbrite setup, photo/video recap, artist coordination. From concept to curtains.", href: "/events", tab: "EVENTS" },
 { icon: <FiGlobe />, name: "WYZMiND Systems", desc: "AI intake bots, client portals, booking tools, and automated workflows. Systems that keep up as you grow.", href: "/services", tab: "SYSTEMS" },
 // 2026-10-10 (Claude, board K6): added so the ALL tab renders 6 cards
 // instead of 5 -- at lg:grid-cols-3 that fills two clean rows of 3
 // instead of a 3+2 orphan row, and at md:grid-cols-2 it fills three
 // clean rows of 2 instead of 2+2+1.
 { icon: <FiAward />, name: "Custom Print & Merch", desc: "Stickers, apparel, and branded merch printed to order. For artists and brands who want their identity on something real.", href: "/printing", tab: "PRINT & MERCH" },
];

export default function HomePage() {
  const [activeTab, setActiveTab] = useState("ALL");
  const [spTab, setSpTab] = useState<"services" | "plans">("services");
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [faqSearch, setFaqSearch] = useState("");
  const [faqCount, setFaqCount] = useState(4);
  const heroRef = useRef<HTMLDivElement>(null);
  const [heroVis, setHeroVis] = useState(false);
  const [logoIntros, setLogoIntros] = useState(LOGO_INTROS_RAW);
  const [clientLogos, setClientLogos] = useState(CLIENT_LOGOS_RAW);
  // 2027-01-01: fresh random selection + order across all 3 home carousels on
  // every refresh (disjoint, no repeated source anywhere on the page).
  const [homeCarousels, setHomeCarousels] = useState<[MixedCarouselItem[], MixedCarouselItem[], MixedCarouselItem[]]>([
    MIXED_CAROUSEL_1, MIXED_CAROUSEL_2, MIXED_CAROUSEL_3,
  ]);
  // Shared across all 3 home carousels: every src currently placed anywhere
  // on the page, so a replacement swap can never duplicate another row.
  const homeUsedSrcs = useMemo(() => {
    const used = new Set<string>();
    homeCarousels.forEach((row) => row.forEach((item) => used.add(item.src)));
    return used;
  }, [homeCarousels]);

  useEffect(() => {
  setLogoIntros(shuffleArray(LOGO_INTROS_RAW));
  setClientLogos(shuffleArray(CLIENT_LOGOS_RAW));
  setHomeCarousels(makeRandomHomeCarousels());
  }, []);

  useEffect(() => {
  const el = heroRef.current;
  if (!el) return;
  const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setHeroVis(true); obs.disconnect(); } }, { threshold: 0.1 });
  obs.observe(el);
  const t = setTimeout(() => setHeroVis(true), 1200);
  return () => { obs.disconnect(); clearTimeout(t); };
  }, []);

  const filteredFaq = FAQ_ITEMS.filter(f =>
  f.q.toLowerCase().includes(faqSearch.toLowerCase()) || f.a.toLowerCase().includes(faqSearch.toLowerCase())
  );

  return (
  <main className="pt-0">
  <HomeVideoReadiness items={ALL_HOME_CAROUSEL_ITEMS} readinessId="home-carousel-videos" />
  <FirstShootPromo />
  <script
   type="application/ld+json"
   dangerouslySetInnerHTML={{
     __html: JSON.stringify({
       "@context": "https://schema.org",
       "@type": "BreadcrumbList",
       itemListElement: [
         { "@type": "ListItem", position: 1, name: "Home", item: "https://www.wyzdesign.com" },
       ],
     }),
   }}
  />
  <script
   type="application/ld+json"
   dangerouslySetInnerHTML={{
     __html: JSON.stringify({
       "@context": "https://schema.org",
       "@type": "FAQPage",
       mainEntity: FAQ_ITEMS.map((item) => ({
         "@type": "Question",
         name: item.q,
         acceptedAnswer: {
           "@type": "Answer",
           text: item.a,
         },
       })),
     }),
   }}
  />
  <style>{`
  @keyframes heroSlideIn { from { opacity: 0; transform: translateX(-40px); } to { opacity: 1; transform: none; } }
  @keyframes heroSlideInR { from { opacity: 0; transform: translateX(40px); } to { opacity: 1; transform: none; } }
  @keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
  .animate-fadeIn { animation: fadeIn 0.5s ease-out forwards; }
  .backface-hidden { backface-visibility: hidden; -webkit-backface-visibility: hidden; }
  `}</style>

    <section ref={heroRef} className="relative -mt-20 lg:-mt-24 pt-20 lg:pt-24 min-h-[80vh] sm:min-h-[90vh] lg:min-h-screen flex items-center justify-center overflow-hidden hero-banner hero-glow hero-particles">
    {/* Single wrapper - keeps this the only direct child of .hero-banner so mobile padding-stripping CSS doesn't hit the text container */}
    <div className="absolute inset-0 flex items-center justify-center">
    {/* Background: video fills entire hero */}
    <div className="absolute inset-0 z-0 bg-black">
    <VideoPlaylist videos={logoIntros} readinessId="home-hero-video" />
    </div>
     {/* 80% + 30% black overlay (or overall opacity increase) between video and text */}
       <div className="absolute inset-0 bg-black/65 z-[1]" />
     {/* Text content on top */}
    {/* pt-14 (vs sm:pt-12/lg equivalents) clears the fixed header's real rendered
        height (~85px incl. safe-area min-height bump) at narrow-mobile widths --
        confirmed via live measurement the eyebrow text's top edge sat ~5-6px
        under the header before this; bumped with margin to spare. */}
    <div className="relative z-10 w-full max-w-2xl mx-auto flex flex-col items-center justify-center text-center px-6 sm:px-10 lg:px-16 pt-14 pb-8 sm:py-12 overflow-hidden"
    style={{ opacity: heroVis ? 1 : 0, transform: heroVis ? "none" : "translateY(24px)", transition: "all 0.8s ease-out" }}>
     <GyroTilt intensity={8} enableOnDesktop>
     <p className="text-white/70 text-[11px] sm:text-[13px] font-heading font-bold tracking-[0.1em] uppercase text-center mb-6 sm:mb-8 max-w-full">
        <TextSplit stagger={0.04} direction="up">Wild Vision. Zealous Execution.</TextSplit>
      </p>
<TextMaskReveal direction="up">
        {/* 2026-12-24 (Claude): the shared .wz-stack class (used sitewide for
             hero h1s, see globals.css) sets width:min-content, which for a
             multi-word phrase is -- by definition -- only as wide as its
             single widest WORD, since any inter-word space is a valid wrap
             point. That forced every word here onto its own line (WE /
             MAKE / WHAT / WORKS, 4 lines) regardless of the manual <br/>
             below. Torree asked for exactly "WE MAKE" / "WHAT WORKS" --
             2 lines. Overriding just this h1's width to max-content (wins
             over the class via inline style, same mx-auto/max-width:100%
             centering still applies) keeps every other page's wz-stack
             hero untouched and gives this one box enough room for each
             2-word line to render on a single line. */}
          <h1 className="wz-stack text-[2rem] sm:text-[2.5rem] md:text-[3rem] lg:text-[4rem] font-heading font-black text-white tracking-[0.08em] text-center mb-6 sm:mb-10 max-w-xl mx-auto" style={{ lineHeight: 0.9, width: "max-content" }}>
           <span><span className="text-[#DF3131]"><TextSplit stagger={0.03} direction="up">WE</TextSplit></span> <TextSplit stagger={0.03} direction="up">MAKE</TextSplit></span><br />
           <span><TextSplit stagger={0.03} direction="up">WHAT</TextSplit> <span className="text-[#DF3131]"><TextSplit stagger={0.03} direction="up">WORKS</TextSplit></span></span>
        </h1>
        </TextMaskReveal>
         <p className="text-white/70 text-[14px] sm:text-lg leading-relaxed mb-8 sm:mb-10 max-w-xs sm:max-w-sm mx-auto text-center">
       Photography and brand design in Los Angeles. Book a session or a project.
       </p>
       </GyroTilt>
<div className="flex flex-wrap gap-3 justify-center w-full px-2">
      <MagneticElement tag="div" strength={0.25}>
      <Link href="/booking?service=consultation"
       className="inline-block bg-[#DF3131] text-white border-2 border-[#DF3131] px-6 py-3 font-heading font-bold tracking-[0.15em] uppercase text-[12px] sm:text-[15px] text-center hover:bg-[#B82020] hover:border-[#B82020] transition-all ripple">
      BOOK A FREE CALL
      </Link>
      </MagneticElement>
      <MagneticElement tag="div" strength={0.25}>
      <Link href="/designs"
       className="inline-block bg-transparent text-white border-2 border-white px-6 py-3 font-heading font-bold tracking-[0.15em] uppercase text-[12px] sm:text-[15px] text-center hover:bg-white hover:text-[#111] transition-all ripple">
      SEE THE WORK
      </Link>
      </MagneticElement>
     </div>
   </div>
   </div>
    </section>

{/* ═══ TRUST SIGNALS ═══ */}
  <section aria-label="WYZ Design track record" data-chat-avoid className="bg-[#111] border-b border-[#333] py-6 sm:py-8">
    {/* 2026-12-21 (Claude): photo count here was 10,000+ while the photography
        page's own stat block said 11,000+ for the same catalog -- a lead
        comparing the two pages would notice they don't agree. Matched to the
        photography page's number since that's the dedicated source for it. */}
    <ul className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6 sm:gap-4 text-center list-none">
      {[
        { stat: "90+", label: "Events Produced" },
        { stat: "45+", label: "Clients Served" },
        { stat: "200k+", label: "Photos Delivered" },
        { stat: "13+", label: "Years Running" },
        { stat: "369", label: "Designs Shipped" },
        { stat: "300+", label: "Albums Delivered" },
      ].map((t) => (
        <li key={t.label} className="flex flex-col items-center">
          <CountUp value={t.stat} className="text-[#C9A227] font-heading font-black text-[26px] sm:text-[32px] leading-none" />
          <span className="text-white/60 text-[11px] sm:text-[11px] font-heading font-bold tracking-[0.15em] uppercase mt-2">{t.label}</span>
        </li>
      ))}
    </ul>
  </section>

{/* ═══ BRAND MARQUEE ═══ */}
  <section className="py-3 sm:py-6">
  <EnhancedMarquee speed="semislow" pauseOnHover className="bg-white dark:bg-[#1C1C1E]">
    {(["PHOTOGRAPHY","DESIGN","PRINT","WEB","VIDEO","EVENTS","BRANDING"] as const).map((word, i) => {
      const M = ["text-[#DF3131]", "text-[#111] dark:text-white", "marquee-outline", "text-[#6E6E6E] dark:text-[#666]"];
      return (
        <span key={i} className="inline-flex items-center">
          <span className={`inline-flex items-center text-[2.25rem] sm:text-[2rem] md:text-[2.5rem] font-heading font-black tracking-[0.08em] uppercase px-4 sm:px-6 ${M[i % 4]}`}>{word}</span>
          <span className="inline-flex items-center text-[2.25rem] sm:text-[2rem] md:text-[2.5rem] font-heading font-black tracking-[0.08em] uppercase px-4 sm:px-6 opacity-50 text-[#111] dark:text-white">&bull;</span>
        </span>
      );
    })}
  </EnhancedMarquee>
  </section>

{/* ═══ IMAGE GALLERY STRIP ═══ */}
<ScrollReveal animation="fadeIn" duration={1}>
   <ImageReveal direction="up">
   <section className="py-2 w-full relative overflow-hidden">
   <SmoothCarousel items={homeCarousels[0]} speed={0.9455875} direction="right" shuffleOnMount readinessId="home-carousel-1" replacementPool={HOME_PHOTO_REPLACEMENTS} usedSrcs={homeUsedSrcs} />
   </section>
   </ImageReveal>
   </ScrollReveal>

{/* ═══ SERVICES + PRICING PLANS ═══ */}
 <ScrollReveal animation="fadeUp" delay={0.1}>
 <section className="pt-8 sm:pt-12 lg:pt-16 pb-20 sm:pb-28 lg:pb-36 relative overflow-hidden wyz-gradient-flow">
 {/* Decorative background elements */}
 <div className="absolute top-0 right-0 w-96 h-96 bg-[#DF3131]/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
 <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#DF3131]/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2 pointer-events-none" />

  <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
<div className="text-center mb-12 sm:mb-16 md:mb-20">
      <h2 className="text-[1.25rem] sm:text-[2.3rem] md:text-[2.875rem] font-heading font-black text-[#333] dark:text-white tracking-[0.08em] mb-6">
      <TextSplit stagger={0.02} direction="up">WHAT</TextSplit> <span className="text-[#DF3131]"><TextSplit stagger={0.02} direction="up">WE DO</TextSplit></span>
     </h2>
     <p className="text-[#666] dark:text-white/70 text-[15px] sm:text-base max-w-xl mx-auto leading-relaxed mt-4">Every service we offer comes from one simple place: we make things that look good and actually work. WYZ Design started in Chicago&apos;s DIY art and music scene, making flyers for friends, shooting shows in basements, and learning every part of the creative process by doing it. Torre&eacute; Marcel built this from the ground up: 90+ events produced, 45+ clients served. Now based in Los Angeles, we help artists, brands, studios, and anyone with a creative vision turn scattered ideas into work that looks and feels like them.</p>
    </div>
  </div>
{/* Full-width carousel - full bleed stretching to both sides */}
    <div className="relative z-10 my-16 sm:my-24 w-full overflow-hidden">
       <SmoothCarousel items={homeCarousels[1]} speed={0.9455875} shuffleOnMount replacementPool={HOME_PHOTO_REPLACEMENTS} usedSrcs={homeUsedSrcs} />
      {/* 2026-12-25 (Claude): this carousel stays lazy (IntersectionObserver-gated,
          no readinessId) so bandwidth pacing is unchanged -- this sibling just
          preloads its first few tiles quietly and reports that to the splash gate. */}
      <CarouselFirstFewReadiness items={homeCarousels[1]} count={4} readinessId="home-carousel-2-first-few" />
    </div>
  <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
  {/* Animated tab switcher. data-chat-avoid (2026-10-10, Claude): this pair
     of buttons lands in ScrollToTop's fixed bottom-left corner at common
     scroll stop points, and ScrollToTop already dodges anything tagged
     data-chat-avoid (board #29/#52's clear-zone IntersectionObserver) --
     reusing that instead of inventing a new mechanism. */}
 <div className="flex flex-nowrap justify-center gap-2 sm:gap-4 mb-10" data-chat-avoid>
 <button onClick={() => setSpTab("services")}
 className={`flex-shrink-0 px-3.5 sm:px-8 py-3 font-heading font-bold tracking-[0.1em] sm:tracking-[0.15em] uppercase text-[11px] sm:text-sm border-2 transition-all duration-500 relative overflow-hidden group whitespace-nowrap ${
 spTab === "services" ? "bg-[#333] text-white border-[#333] shadow-lg shadow-[#333]/20" : "bg-white dark:bg-[#1C1C1E] text-[#333] dark:text-white border-[#ccc] dark:border-[#444] hover:border-[#DF3131] hover:text-[#DF3131]"
 }`}>
 <span className="relative z-10">Services</span>
 {spTab !== "services" && <div className="absolute inset-0 bg-[#DF3131]/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />}
 </button>
 <button onClick={() => setSpTab("plans")}
 className={`flex-shrink-0 px-3.5 sm:px-8 py-3 font-heading font-bold tracking-[0.1em] sm:tracking-[0.15em] uppercase text-[11px] sm:text-sm border-2 transition-all duration-500 relative overflow-hidden group whitespace-nowrap ${
 spTab === "plans" ? "bg-[#333] text-white border-[#333] shadow-lg shadow-[#333]/20" : "bg-white dark:bg-[#1C1C1E] text-[#333] dark:text-white border-[#ccc] dark:border-[#444] hover:border-[#DF3131] hover:text-[#DF3131]"
 }`}>
 <span className="relative z-10">Pricing Plans</span>
 {spTab !== "plans" && <div className="absolute inset-0 bg-[#DF3131]/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />}
 </button>
 </div>

 <div className="transition-[min-height] duration-500 ease-in-out" style={{ minHeight: spTab === "plans" ? "220px" : undefined }}>
  {/* ── SERVICES TAB ── */}
  {spTab === "services" && (
<div className="max-w-6xl mx-auto animate-fadeIn">
   <h2 className="text-[1.5rem] sm:text-[1.75rem] md:text-[2rem] lg:text-[2.5rem] font-heading font-black text-[#333] dark:text-white tracking-[0.1em] uppercase text-center mb-8">Services</h2>
   <div className="flex gap-3 overflow-x-auto pt-3 pb-4 scrollbar-hide mb-10 -mx-6 px-6 [&>:first-child]:ml-auto [&>:last-child]:mr-auto">
   <button onClick={() => setActiveTab("ALL")}
    className={`min-h-[44px] px-6 py-2.5 text-xs font-heading font-bold tracking-[0.1em] uppercase border transition-all duration-300 relative overflow-hidden group whitespace-nowrap flex-shrink-0 ${
   activeTab === "ALL"
   ? "bg-[#DF3131] text-white border-[#DF3131] shadow-md shadow-[#DF3131]/20"
   : "bg-white dark:bg-[#1C1C1E] text-[#333] dark:text-white border-[#ccc] dark:border-[#444] hover:border-[#DF3131] hover:text-[#DF3131]"
   }`}>
   <span className="relative z-10">ALL</span>
   </button>
   {SERVICES.map((s) => (
    <button key={s.tab} onClick={() => setActiveTab(s.tab)}
    className={`min-h-[44px] px-6 py-2.5 text-xs font-heading font-bold tracking-[0.1em] uppercase border transition-all duration-300 relative overflow-hidden group whitespace-nowrap flex-shrink-0 ${
   activeTab === s.tab
   ? "bg-[#DF3131] text-white border-[#DF3131] shadow-md shadow-[#DF3131]/20"
   : "bg-white dark:bg-[#1C1C1E] text-[#333] dark:text-white border-[#ccc] dark:border-[#444] hover:border-[#DF3131] hover:text-[#DF3131]"
   }`}>
   <span className="relative z-10">{s.tab}</span>
   </button>
   ))}
   </div>
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
   {SERVICES.filter(s => activeTab === "ALL" || s.tab === activeTab).map((s) => (
     <div key={s.name} className="group relative p-6 sm:p-7 lg:p-8 border border-[#E2E2E2] dark:border-[#444] hover:border-[#DF3131] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#DF3131]/10 bg-white dark:bg-[#252528] text-center shine-sweep glow-border">
       <div className="wz-svc-icon w-14 h-14 mx-auto flex items-center justify-center bg-[#DF3131]/10 text-[#DF3131] text-2xl mb-6 group-hover:bg-[#DF3131] group-hover:text-white transition-all duration-300 group-hover:scale-[1.02] group-hover:rotate-3">
         {s.icon}
       </div>
       <h3 className="font-heading font-bold text-[#333] dark:text-white text-[15px] tracking-[0.05em] uppercase mb-4">{s.name}</h3>
       <p className="text-[13px] text-[#666] dark:text-white/70 leading-relaxed mb-6 max-w-[22rem] mx-auto">{s.desc}</p>
       <Link href={s.href} className="inline-flex items-center gap-1 text-[#DF3131] text-sm font-bold tracking-[0.08em] uppercase hover:underline">
         Read More <span className="group-hover:translate-x-1 transition-transform"><GlArrowRight aria-hidden="true" /></span>
       </Link>
     </div>
   ))}
   </div>

     {/* ═══ MUSE BETA — Closed Beta Waitlist ═══ */}
     <div className="mt-16 relative z-10">
       <Link href="https://muse.wyzdesign.com/muse/landing" target="_blank" rel="noopener noreferrer"
         className="block max-w-2xl mx-auto group"
         aria-label="Join the MUSE closed beta waitlist"
       >
         <div className="relative overflow-hidden rounded-2xl border border-[#E2E2E2] dark:border-[#444] bg-white dark:bg-[#252528] p-6 sm:p-8 lg:p-10 text-center hover:border-[#DF3131] hover:shadow-xl hover:shadow-[#DF3131]/10 transition-all duration-500 shine-sweep glow-border">
           <div className="absolute inset-0 bg-gradient-to-br from-[#DF3131]/5 via-transparent to-[#C9A227]/5 pointer-events-none" />
           <div className="relative flex flex-col items-center gap-4">
             <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-[#DF3131]/10 text-[#DF3131] transition-all duration-300 group-hover:scale-[1.02] group-hover:rotate-3 group-hover:invert">
               {/* 2026-12-24 (Claude): was a solid group-hover:bg-[#DF3131] fill + white icon -- Torree reported it read as just "red with the circle" on hover and wanted the icon to stay visible via an invert instead, so swapped to group-hover:invert (flips the existing red-tint circle + red icon to their inverted colors, no new fill). */}
               <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
               </svg>
             </div>
             <div>
               <h3 className="font-heading font-black text-[#333] dark:text-white text-[1.125rem] sm:text-[1.375rem] tracking-[0.08em] uppercase mb-2">MUSE: Closed Beta</h3>
               <p className="text-[#666] dark:text-white/70 text-[14px] sm:text-[15px] leading-relaxed max-w-sm mx-auto mb-4">
                 The creative growth app for artists &amp; brands. AI-powered strategy, content planning, and fan engagement, built by WYZ Design.
               </p>
               <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#DF3131] text-white text-xs font-bold tracking-[0.15em] uppercase rounded-full group-hover:bg-[#B82020] transition-all">
                 <span className="relative w-1.5 h-1.5 rounded-full bg-white animate-pulse" aria-hidden="true" />
                 Join Waitlist
               </div>
             </div>
             <p className="text-white/50 dark:text-white/40 text-[10px] sm:text-[11px] font-bold tracking-[0.05em] sm:tracking-[0.1em] uppercase mt-2 break-all">
               muse.wyzdesign.com/muse/landing
             </p>
           </div>
         </div>
       </Link>
     </div>

     <div className="text-center mt-16 relative z-10">
     <Link href="/services" className="inline-block px-8 py-3 bg-[#333] text-white dark:bg-white dark:text-[#111] border-2 border-[#333] dark:border-white font-heading font-bold tracking-[0.12em] uppercase text-sm hover:bg-[#DF3131] hover:border-[#DF3131] hover:text-white dark:hover:bg-[#DF3131] dark:hover:text-white dark:hover:border-[#DF3131] transition-all duration-300 hover:shadow-lg hover:shadow-[#DF3131]/20 ripple">
     VIEW ALL SERVICES
     </Link>
     </div>
  </div>
  )}

  {/* ── PLANS TAB ── */}
  {spTab === "plans" && (
  <div className="max-w-2xl mx-auto text-center animate-fadeIn">
    <h2 className="text-[1.5rem] sm:text-[2rem] font-heading font-black text-[#333] dark:text-white tracking-[0.1em] uppercase mb-4">Pricing Plans</h2>
    <span className="wz-gold-rule" aria-hidden="true" />
    <p className="text-[#666] dark:text-white/60 text-[15px] mb-8 mt-4">Monthly plans from $250. Each plan includes design time, revisions, and priority booking.</p>
    <Link href="/services#plans" className="inline-block px-8 py-4 bg-[#DF3131] text-white font-heading font-bold tracking-[0.12em] uppercase text-[13px] hover:bg-[#B82020] transition-all ripple">See plans and prices</Link>
  </div>
  )}
  </div>
  </div>
  </section>
  </ScrollReveal>

<div className="h-12 sm:h-16 lg:h-20" />

{/* ═══ DIGITAL PRINTING BANNER ═══ */}
  <ScrollReveal animation="scaleIn" delay={0.1}>
  <section className="printing-banner relative py-8 sm:section-gap overflow-hidden bg-black hero-banner">
  <div className="absolute inset-0">
   {/* 2026-12-20 (Claude): was `priority` -- this section sits well below the
       fold (after the hero, services tabs, and plans tab), so marking it
       priority told the browser to fetch it eagerly at high priority,
       competing with the actual hero content for bandwidth on first load.
       This is the only <Image> on the whole home page, and nothing here
       needs priority since the hero itself is a <video>, not an <Image>.
       Plain lazy-by-default next/image loading is correct here. */}
   <Image src="/images/printing/wix_0164.jpg" alt="Digital Printing" fill sizes="100vw" className="w-full h-full object-cover opacity-60" />
  </div>
  <div className="absolute inset-0 bg-black/20 z-[1]" />
  <div className="printing-vignette-overlay absolute inset-0 z-[2] pointer-events-none" aria-hidden="true" />
  <div className="relative z-10 flex flex-col items-center justify-center h-full text-center">
{/* 2026-12-10 (Claude): title/subtitle were fixed breakpoint sizes that
      bottomed out at 0.78rem / 9px on small phones -- barely readable --
      because they also needed whitespace-nowrap to avoid wrapping. Switched
      both to vw-based clamp() so they scale continuously with the viewport
      (always legible, never tiny) while still guaranteed to fit one line at
      any width, so whitespace-nowrap stays safe to keep. */}
  <h2 className="text-[clamp(1.4rem,8vw,3rem)] font-heading font-black text-white tracking-[0.1em] sm:tracking-[0.15em] uppercase whitespace-nowrap mb-3 max-w-[calc(100vw-3rem)] mx-auto" style={{ textShadow: "0 2px 12px rgba(0,0,0,0.5)" }}>
  DIGITAL <span className="text-[#DF3131]">PRINTING</span>
  </h2>
  <p className="text-white/80 tracking-[0.04em] sm:tracking-[0.18em] xl:tracking-[0.3em] text-[clamp(0.65rem,3.2vw,0.95rem)] uppercase mb-3 whitespace-normal sm:whitespace-nowrap">Flyers | Stickers | Posters | Prints</p>
  <Link href="/printing" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-[#111] border-2 border-white text-[14px] font-bold tracking-[0.12em] hover:bg-[#DF3131] hover:text-white hover:border-[#DF3131] transition-all whitespace-nowrap mt-4">
  CUSTOM PRINTING <GlArrowRight aria-hidden="true" className="shrink-0" />
  </Link>
  </div>
  </section>
  </ScrollReveal>

{/* ═══ CLIENTS ═══ */}
  <ScrollReveal animation="fadeUp" delay={0.1}>
  <section className="section-gap bg-white dark:bg-[#1C1C1E] overflow-hidden">
   <div className="max-w-6xl mx-auto px-6 text-center mb-4">
   <h2 className="text-[1.5rem] sm:text-[1.75rem] md:text-[2rem] lg:text-[2.5rem] font-heading font-black text-[#333] dark:text-white tracking-[0.1em] uppercase mb-4">Clients</h2>
  </div>
  <LogoCarousel items={clientLogos} speed={0.859625} />
  </section>
  </ScrollReveal>

  {/* ═══ TESTIMONIALS ═══ */}
  <ScrollReveal animation="fadeUp" delay={0.1}>
    <Testimonials />
  </ScrollReveal>

  {/* ═══ FAQ ═══ */}
 <ScrollReveal animation="fadeUp" delay={0.1}>
 <section className="section-gap bg-white dark:bg-[#1C1C1E] border-t border-[#E2E2E2] dark:border-[#444]" data-chat-avoid>
  <div className="max-w-7xl mx-auto px-6">
  <div className="relative flex flex-col lg:flex-row gap-8">
  <div className="lg:w-1/3 lg:sticky lg:top-28 lg:self-start">
   {/* 2026-12-25 (Claude): this is the one heading on the page that sits
       beside left-aligned body copy (the intro paragraph + search box below
       it), not inside a text-center block like every other section heading
       -- but h2 is globally centered by default (globals.css), so with no
       override here "FAQ" rendered centered above flush-left text, and the
       accent bar's mx-auto centered it too, each landing at a different
       x-position. text-left overrides the global center rule; the bar
       drops mx-auto so it starts flush with the heading/paragraph instead
       of floating in the middle of the column. Live-confirmed broken on
       production before this fix. */}
   <h2 className="text-[1.5rem] sm:text-[1.75rem] md:text-[2rem] lg:text-[3rem] xl:text-[3.5rem] font-heading font-black text-[#333] dark:text-white tracking-[0.08em] uppercase mb-4 text-left">FAQ</h2>
   <div className="w-16 h-1 bg-[#DF3131] mb-3"></div>
  <p className="text-[#666] dark:text-white/70 text-[15px] leading-relaxed mb-4">Have questions? We have answers. If you can&apos;t find what you&apos;re looking for, reach out to our team.</p>
  <div className="relative mb-4">
  <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[#666] dark:text-white/50 w-5 h-5" />
   <input
   type="text"
   placeholder="Search questions..."
   value={faqSearch}
   onChange={(e) => setFaqSearch(e.target.value)}
   aria-label="Search frequently asked questions"
   className="w-full pl-10 pr-4 py-3 border-2 border-[#E2E2E2] dark:border-[#444] bg-white dark:bg-[#252528] text-sm text-[#333] dark:text-white outline-none focus:border-[#DF3131] transition-colors rounded-lg"
   />
  </div>
  <p className="text-[13px] text-[#666] dark:text-white/50">{filteredFaq.length} question{filteredFaq.length !== 1 ? "s" : ""} found</p>
  </div>
  <div className="lg:w-2/3 pr-2">
  <div className="space-y-3">
  {filteredFaq.slice(0, faqCount).map((faq, i) => (
  <div key={i}
   className="border border-[#E2E2E2] dark:border-[#444] rounded-lg overflow-hidden transition-all duration-300"
  style={{
  boxShadow: openFaq === i ? "0 4px 20px rgba(0,0,0,0.08)" : "none",
  }}>
  <button
  onClick={() => setOpenFaq(openFaq === i ? null : i)}
  aria-expanded={openFaq === i}
  aria-controls={`home-faq-answer-${i}`}
   className="w-full text-left px-4 sm:px-6 py-3 sm:py-4 flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
  <span className={`w-8 h-8 flex items-center justify-center text-sm font-bold transition-all duration-300 flex-shrink-0 ${
  openFaq === i ? "bg-[#DF3131] text-white rotate-45" : "bg-[#F5F5F3] dark:bg-[#252528] text-[#333] dark:text-white"
  }`}>+</span>
   <span className={`font-heading font-bold text-[13px] sm:text-sm tracking-[0.02em] transition-colors whitespace-normal min-w-0 leading-tight ${
  openFaq === i ? "text-[#DF3131]" : "text-[#333] dark:text-white"
  }`}>
    {faq.q}
  </span>
  </button>
 <div id={`home-faq-answer-${i}`} className="grid transition-[grid-template-rows,opacity] duration-300" style={{ gridTemplateRows: openFaq === i ? "1fr" : "0fr", opacity: openFaq === i ? 1 : 0 }} aria-hidden={openFaq !== i}>
 <div className="overflow-hidden">
 <div className="px-6 pb-4 pl-14 sm:pl-[4.5rem]">
 <p className="text-[15px] text-[#666] dark:text-white/70 leading-relaxed">{faq.a}</p>
 </div>
 </div>
 </div>
 </div>
 ))}
 </div>
 {faqCount < filteredFaq.length && (
 <button
 onClick={() => setFaqCount(prev => Math.min(prev + 7, filteredFaq.length))}
 data-chat-avoid
   className="mt-6 w-full py-3 border-2 border-[#E2E2E2] dark:border-[#444] text-[#333] dark:text-white text-sm font-bold tracking-[0.08em] hover:border-[#DF3131] hover:text-[#DF3131] transition-all rounded-lg text-center shine-sweep glow-border">
  Load More ({filteredFaq.length - faqCount} remaining)
 </button>
 )}
 {filteredFaq.length === 0 && (
 <div className="text-center py-12">
 <p className="text-[#666] dark:text-white/50 text-[15px]">No questions match your search. Try different keywords.</p>
 </div>
 )}
 </div>
 </div>
 </div>
 </section>
 </ScrollReveal>

{/* DESIGN SHOWCASE CAROUSEL ═══ */}
  <ScrollReveal animation="fadeIn" duration={1}>
  <section className="py-6">
  <SmoothCarousel items={homeCarousels[2]} speed={0.9455875} shuffleOnMount replacementPool={HOME_PHOTO_REPLACEMENTS} usedSrcs={homeUsedSrcs} />
 <CarouselFirstFewReadiness items={homeCarousels[2]} count={4} readinessId="home-carousel-3-first-few" />
   </section>
   </ScrollReveal>

  <LeadMagnet />
  </main>
  );
}