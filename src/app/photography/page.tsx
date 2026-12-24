"use client";
import ServiceForm from "@/components/ServiceForm";
import HeroDots from "@/components/HeroDots";

import { useState, useEffect, useRef } from "react";
import toast from "react-hot-toast";
import Image from "next/image";
import Link from "next/link";
import { FiChevronLeft, FiChevronRight, FiLock } from "@/components/icons/wyz-icons";
import ScrollReveal from "@/components/ScrollReveal";
import SuccessBurst from "@/components/SuccessBurst";
import EnhancedMarquee from "@/components/EnhancedMarquee";
import ScrollParallaxCard from "@/components/ScrollParallaxCard";
import ImageHoverReveal from "@/components/ImageHoverReveal";
import TextSplit from "@/components/TextSplit";
import { shuffleArray, useIsDesktopViewport } from "@/lib/utils";
import { NSFW_CATEGORIES } from "@/lib/nsfw-constants";
import { useNsfwSession } from "@/hooks/useNsfwSession";
import AgeGateModal from "@/components/AgeGateModal";
import { AlbumModal, AutoScrollRow } from "@/components/photography/PhotographyModals";

import PhotoFlipCard from "./_components/PhotoFlipCard";
import { ALBUM_COVERS_STATIC, ALBUM_DESC, ALBUMS } from "@/lib/data/photography";
import { LogoCarousel } from "@/components/home/HomeCarousels";
import { CLIENT_LOGOS_RAW } from "@/lib/data/home";
import { VideoCarousel, VideoModal } from "@/components/events/EventsVideo";
import { PHOTO_MIXERS_RAW } from "@/lib/data/events";
import { themeColor } from "@/lib/theme-colors";

 export default function PhotographyPage() {
 const [activeAlbum, setActiveAlbum] = useState<string | null>(null);
 const [modalVideo, setModalVideo] = useState<{ video: string; title: string } | null>(null);
  const [showModelForm, setShowModelForm] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);
  // 2026-12-20 (Claude): same fix as /printing -- the hero below mounted a
  // desktop video AND a mobile video of the same file at once; `hidden
  // md:grid` / `md:hidden` only hid one visually, both still downloaded and
  // played (confirmed live). Only mount the real <video> for whichever
  // side matches the actual viewport.
  const isDesktop = useIsDesktopViewport(768);
  const nsfwSession = useNsfwSession();
  const [nsfwTarget, setNsfwTarget] = useState<string | null>(null);

  const [archiveVis, setArchiveVis] = useState(false);
  const aVisRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = aVisRef.current;
    if (!el) return;
    const o = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setArchiveVis(true);
        o.disconnect();
      }
    }, { threshold: 0.1 });
    o.observe(el);
    return () => o.disconnect();
  }, []);

  // Dynamic model photos from GDrive, best image per model
  // Dynamic GDrive photos, deduplicated across all sections
 // Album covers + carousel fill images. These used to be refreshed from
 // /api/gdrive-photos on every page load, but that route requires admin
 // auth (src/app/api/gdrive-photos/route.ts calls requireAdmin()) and was
 // never going to succeed for a real visitor -- every load fired 6 doomed
 // requests (12 counting StrictMode's double-invoke) that always 403'd,
 // then silently fell back to these same static values anyway. Removed the
 // dead fetch; this is the value it always ended up using in production.
 const albumCovers = ALBUM_COVERS_STATIC;

const [featuredModels, setFeaturedModels] = useState([
  { name: "ADRIENNE", cover: "/images/photography/carousel_3/wix_0283.jpg", title: "Signed Model" },
  { name: "CAMILLE", cover: "/images/photography/carousel_3/wix_0285.jpg", title: "Professional" },
  { name: "CRISTINA", cover: "/images/photography/carousel_3/wix_0287.jpg", title: "Experienced" },
  { name: "DANIELLE", cover: "/images/photography/carousel_3/wix_0289.jpg", title: "Rising Star" },
  { name: "STAR", cover: "/images/photography/carousel_3/wix_0291.jpg", title: "Featured" },
  { name: "GRAYSON", cover: "/images/photography/carousel_3/wix_0296.jpg", title: "New Face" },
  { name: "WOLF", cover: "/images/photography/carousel_3/wix_0298.jpg", title: "Editorial" },
]);

useEffect(() => {
  setFeaturedModels(shuffleArray([
  { name: "ADRIENNE", cover: "/images/photography/carousel_3/wix_0283.jpg", title: "Signed Model" },
  { name: "CAMILLE", cover: "/images/photography/carousel_3/wix_0285.jpg", title: "Professional" },
  { name: "CRISTINA", cover: "/images/photography/carousel_3/wix_0287.jpg", title: "Experienced" },
  { name: "DANIELLE", cover: "/images/photography/carousel_3/wix_0289.jpg", title: "Rising Star" },
  { name: "STAR", cover: "/images/photography/carousel_3/wix_0291.jpg", title: "Featured" },
  { name: "GRAYSON", cover: "/images/photography/carousel_3/wix_0296.jpg", title: "New Face" },
  { name: "WOLF", cover: "/images/photography/carousel_3/wix_0298.jpg", title: "Editorial" },
  ]));
}, []);
 const [modelIdx, setModelIdx] = useState(0);
 const [modelAutoPlay, setModelAutoPlay] = useState(true);
  const [applicationSubmitted, setApplicationSubmitted] = useState(false);
  const [applicationSubmitting, setApplicationSubmitting] = useState(false);

 useEffect(() => {
 if (!modelAutoPlay) return;
 const t = setInterval(() => setModelIdx(i => (i + 1) % featuredModels.length), 2500);
 return () => clearInterval(t);
  }, [modelAutoPlay, featuredModels.length]);

 // 2026-12-23 (Claude): was a plain const falling back to this same static
 // list every time (the "carousel1.length > 0" branch was dead -- carousel1
 // was always an empty array left over from a removed GDrive fetch, see
 // albumCovers above), so this row never shuffled between page loads.
 // Matches the carouselImages3 shuffle-on-mount pattern below.
 const [CAROUSEL_IMAGES_1, setCarouselImages1] = useState<string[]>([
 "/images/photography/carousel_1/wix_0216.jpg",
 "/images/photography/carousel_1/wix_0166.jpg",
 "/images/photography/carousel_1/wix_0168.jpg",
 "/images/photography/carousel_1/wix_0169.jpg",
 "/images/photography/carousel_1/wix_0174.jpg",
 "/images/photography/carousel_1/wix_0176.jpg",
 "/images/photography/carousel_1/wix_0181.jpg",
 "/images/photography/carousel_1/wix_0184.jpg",
 "/images/photography/carousel_1/wix_0188.jpg",
 "/images/photography/carousel_1/wix_0192.jpg",
 "/images/photography/carousel_1/wix_0195.jpg",
 "/images/photography/carousel_1/wix_0198.jpg",
 "/images/photography/carousel_1/wix_0199.jpg",
 "/images/photography/carousel_1/wix_0200.jpg",
 "/images/photography/carousel_1/wix_0201.jpg",
 "/images/photography/carousel_1/wix_0203.jpg",
 "/images/photography/carousel_1/wix_0207.jpg",
 "/images/photography/carousel_1/wix_0210.jpg",
 "/images/photography/carousel_1/wix_0212.jpg",
 "/images/photography/carousel_1/wix_0213.jpg",
 "/images/photography/carousel_1/wix_0429.jpg",
 "/images/photography/carousel_1/wix_0431.jpg",
 "/images/photography/carousel_1/wix_0432.jpg",
 "/images/photography/carousel_1/wix_0434.jpg",
 "/images/photography/carousel_1/wix_0438.jpg",
 "/images/photography/carousel_1/wix_0440.jpg",
 "/images/photography/carousel_1/wix_0444.jpg",
 "/images/photography/carousel_1/wix_0445.jpg",
 "/images/photography/carousel_1/wix_0446.jpg",
 ]);

 useEffect(() => {
  setCarouselImages1((prev) => shuffleArray(prev));
 }, []);

 // Same dead-fallback issue as CAROUSEL_IMAGES_1 above -- never shuffled.
 const [CAROUSEL_IMAGES_2, setCarouselImages2] = useState<string[]>([
 "/images/photography/carousel_2/wix_0281.jpg",
 "/images/photography/carousel_2/wix_0219.jpg",
 "/images/photography/carousel_2/wix_0222.jpg",
 "/images/photography/carousel_2/wix_0224.jpg",
 "/images/photography/carousel_2/wix_0225.jpg",
 "/images/photography/carousel_2/wix_0227.jpg",
 "/images/photography/carousel_2/wix_0231.jpg",
 "/images/photography/carousel_2/wix_0234.jpg",
 "/images/photography/carousel_2/wix_0235.jpg",
 "/images/photography/carousel_2/wix_0240.jpg",
 "/images/photography/carousel_2/wix_0242.jpg",
 "/images/photography/carousel_2/wix_0243.jpg",
 "/images/photography/carousel_2/wix_0245.jpg",
 "/images/photography/carousel_2/wix_0257.jpg",
 "/images/photography/carousel_2/wix_0259.jpg",
 "/images/photography/carousel_2/wix_0261.jpg",
 "/images/photography/carousel_2/wix_0264.jpg",
 "/images/photography/carousel_2/wix_0266.jpg",
 "/images/photography/carousel_2/wix_0273.jpg",
 "/images/photography/carousel_2/wix_0278.jpg",
 "/images/photography/carousel_2/wix_0447.jpg",
 "/images/photography/carousel_2/wix_0448.jpg",
 "/images/photography/carousel_2/wix_0331.jpg",
 "/images/photography/carousel_2/wix_0333.jpg",
 "/images/photography/carousel_2/wix_0334.jpg",
 "/images/photography/carousel_2/wix_0338.jpg",
 "/images/photography/carousel_2/wix_0341.jpg",
 "/images/photography/carousel_2/wix_0348.jpg",
 "/images/photography/carousel_2/wix_0350.jpg",
 ]);

 useEffect(() => {
  setCarouselImages2((prev) => shuffleArray(prev));
 }, []);

 const [carouselImages3, setCarouselImages3] = useState<string[]>([
  "/images/photography/carousel_3/wix_0329.jpg",
  "/images/photography/carousel_3/wix_0283.jpg",
  "/images/photography/carousel_3/wix_0285.jpg",
  "/images/photography/carousel_3/wix_0287.jpg",
  "/images/photography/carousel_3/wix_0289.jpg",
  "/images/photography/carousel_3/wix_0291.jpg",
  "/images/photography/carousel_3/wix_0294.jpg",
  "/images/photography/carousel_3/wix_0296.jpg",
  "/images/photography/carousel_3/wix_0298.jpg",
  "/images/photography/carousel_3/wix_0299.jpg",
  "/images/photography/carousel_3/wix_0303.jpg",
  "/images/photography/carousel_3/wix_0305.jpg",
  "/images/photography/carousel_3/wix_0308.jpg",
  "/images/photography/carousel_3/wix_0309.jpg",
  "/images/photography/carousel_3/wix_0311.jpg",
  "/images/photography/carousel_3/wix_0319.jpg",
  "/images/photography/carousel_3/wix_0321.jpg",
  "/images/photography/carousel_3/wix_0324.jpg",
  "/images/photography/carousel_3/wix_0326.jpg",
  "/images/photography/carousel_3/wix_0328.jpg",
  "/images/photography/carousel_3/wix_0352.jpg",
  "/images/photography/carousel_3/wix_0353.jpg",
  "/images/photography/carousel_3/wix_0355.jpg",
  "/images/photography/carousel_3/wix_0356.jpg",
  "/images/photography/carousel_3/wix_0360.jpg",
  "/images/photography/carousel_3/wix_0361.jpg",
  "/images/photography/carousel_3/wix_0366.jpg",
  "/images/photography/carousel_3/wix_0369.jpg",
  "/images/photography/carousel_3/wix_0371.jpg",
 ]);

 useEffect(() => {
  setCarouselImages3(shuffleArray([
  "/images/photography/carousel_3/wix_0329.jpg",
  "/images/photography/carousel_3/wix_0283.jpg",
  "/images/photography/carousel_3/wix_0285.jpg",
  "/images/photography/carousel_3/wix_0287.jpg",
  "/images/photography/carousel_3/wix_0289.jpg",
  "/images/photography/carousel_3/wix_0291.jpg",
  "/images/photography/carousel_3/wix_0294.jpg",
  "/images/photography/carousel_3/wix_0296.jpg",
  "/images/photography/carousel_3/wix_0298.jpg",
  "/images/photography/carousel_3/wix_0299.jpg",
  "/images/photography/carousel_3/wix_0303.jpg",
  "/images/photography/carousel_3/wix_0305.jpg",
  "/images/photography/carousel_3/wix_0308.jpg",
  "/images/photography/carousel_3/wix_0309.jpg",
  "/images/photography/carousel_3/wix_0311.jpg",
  "/images/photography/carousel_3/wix_0319.jpg",
  "/images/photography/carousel_3/wix_0321.jpg",
  "/images/photography/carousel_3/wix_0324.jpg",
  "/images/photography/carousel_3/wix_0326.jpg",
  "/images/photography/carousel_3/wix_0328.jpg",
  "/images/photography/carousel_3/wix_0352.jpg",
  "/images/photography/carousel_3/wix_0353.jpg",
  "/images/photography/carousel_3/wix_0355.jpg",
  "/images/photography/carousel_3/wix_0356.jpg",
  "/images/photography/carousel_3/wix_0360.jpg",
  "/images/photography/carousel_3/wix_0361.jpg",
  "/images/photography/carousel_3/wix_0366.jpg",
  "/images/photography/carousel_3/wix_0369.jpg",
  "/images/photography/carousel_3/wix_0371.jpg",
  ]));
 }, []);

return (
  <main className="pb-0 bg-white dark:bg-[#111]">
  {/* Structured data for this route now lives in layout.tsx, merged with
      the offer catalog that used to be duplicated here as a second,
      conflicting Service schema (different name, different areaServed
      format, a fully-inlined Organization instead of the site's one
      canonical #organization node) - Google was seeing two Service
      entities for the same URL. */}
  <style>{`
  @keyframes slideInLeft{from{opacity:0;transform:translateX(-80px)}to{opacity:1;transform:translateX(0)}}
  @keyframes slideInRight{from{opacity:0;transform:translateX(80px)}to{opacity:1;transform:translateX(0)}}
  .animate-slideInLeft{animation:slideInLeft .8s ease-out forwards}
  .animate-slideInRight{animation:slideInRight .8s ease-out forwards}
  .album-card { perspective: 1000px; }
   .album-card img {
   transition: transform 0.6s cubic-bezier(0.2, 0, 0.2, 1),
   filter 0.6s cubic-bezier(0.2, 0, 0.2, 1);
   filter: saturate(0.15);
   }
   .album-card:hover img {
   transform: scale(1.1);
   filter: saturate(1.2);
   }
  .hover-lift{transition:transform .3s ease,box-shadow .3s ease}
  .hover-lift:hover{transform:translateY(-8px);box-shadow:0 20px 40px rgba(0,0,0,.15)}
  .dark .hover-lift:hover{box-shadow:0 20px 40px rgba(0,0,0,.5)}
  .model-polaroid {
  transform-style: preserve-3d;
  }
  .model-polaroid:hover {
  transform: rotateY(-5deg) rotateX(3deg) translateY(-12px) scale(1.05);
  }
  @keyframes polaroidEntrance {
  0% { opacity: 0; transform: translateY(40px) rotate(0deg) scale(0.8); }
  60% { transform: translateY(-10px) rotate(var(--rot, 0deg)) scale(1.05); }
  100% { opacity: 1; transform: translateY(0) rotate(var(--rot, 0deg)) scale(1); }
  }
  `}</style>

{/* HERO */}
   <section ref={heroRef} className="relative -mt-20 lg:-mt-24 pt-20 lg:pt-24 min-h-screen overflow-hidden hero-banner">
      <HeroDots variant={5} className="md:right-1/2" />
    {/* Desktop split: text left, video right */}
    <div className="hidden md:grid md:grid-cols-2 absolute inset-0">
    <div className="relative w-full md:col-span-1 flex items-center justify-center z-10 overflow-hidden">
    <div className="absolute inset-0 hero-grad-design z-0" />
    <div className="absolute inset-0 bg-black/20 z-[1]" />
    <div className="relative z-10 text-center px-4 sm:px-10 lg:px-16 pt-32 lg:pt-40 pb-16 lg:pb-20">
    <h1 className="wz-stack text-[2rem] sm:text-[2.5rem] md:text-[3rem] lg:text-[4rem] font-heading font-black text-white tracking-[0.08em] mb-6 sm:mb-10 max-w-lg mx-auto" style={{ lineHeight: 0.9 }}><TextSplit stagger={0.03} direction="up">CAPTURING</TextSplit> <span className="text-[#DF3131]"><TextSplit stagger={0.03} direction="up">MOMENTS</TextSplit></span></h1>
     <p className="text-white/80 text-[16px] sm:text-[17px] leading-relaxed mb-8 sm:mb-10 mx-auto max-w-lg">Our custom photography services bring your vision to life. We specialize in creative, brand-focused images.</p>
      <Link href="/booking-calendar/photoshoot" className="inline-block px-6 md:px-10 py-3 md:py-4 bg-[#DF3131] text-white text-[12px] md:text-[15px] font-bold tracking-[0.12em] text-center hover:bg-[#B82020] transition-all mt-4 md:mt-8">BOOK A SHOOT</Link>
</div>
    </div>
    {/* Right half: video */}
    <div className="relative h-full overflow-hidden">
    <div className="absolute inset-0 z-0">
    {isDesktop === true ? (
      <video
       src="/videos/hero-banners/photography.mp4"
       autoPlay muted loop playsInline
       className="absolute inset-0 w-full h-full object-cover"
       style={{ filter: "saturate(1.2) contrast(1.1)" }}
       />
    ) : (
      // Shown until isDesktop is confirmed true -- see note above.
      <Image src="/images/hero-photography.jpg" alt="" fill sizes="50vw" className="object-cover" style={{ filter: "saturate(1.2) contrast(1.1)" }} />
    )}
    <div className="absolute inset-0 bg-black/20 z-[1]" />
    </div>
    </div>
    </div>
    {/* Mobile merged */}
    <div className="md:hidden absolute inset-0 z-0">
     {isDesktop === false ? (
       <video
        src="/videos/hero-banners/photography.mp4"
        poster="/images/hero-photography.jpg"
        autoPlay muted loop playsInline preload="metadata"
        className="absolute inset-0 w-full h-full object-cover"
        style={{ filter: "saturate(1.2) contrast(1.1)" }}
        />
     ) : (
       // Shown until isDesktop is confirmed false -- see note above.
       <Image src="/images/hero-photography.jpg" alt="" fill sizes="100vw" className="object-cover" style={{ filter: "saturate(1.2) contrast(1.1)" }} />
     )}
     <div className="absolute inset-0 bg-black/65 z-[1]" />
    </div>
    <div className="md:hidden absolute inset-0 z-10 flex items-center justify-center">
     <div className="text-center px-6 sm:px-10 lg:px-16 pt-20 pb-12">
    <h1 className="text-[2rem] sm:text-[2.5rem] md:text-[3rem] lg:text-[4rem] font-heading font-black text-white tracking-[0.08em] mb-4 sm:mb-9" style={{ lineHeight: 0.9 }}>
      <span className="text-[#DF3131]">CAPTURING</span> MOMENTS<br />
      <span className="text-[#DF3131]">CREATING</span> MEMORIES
      </h1>
      <p className="text-[16px] sm:text-[16px] text-white/70 max-w-sm leading-relaxed mb-6 sm:mb-9 mx-auto">
       Our custom photography services bring your vision to life. We specialize in creative, brand-focused images.
       </p>
       <Link href="/booking-calendar/photoshoot" className="inline-block px-6 md:px-10 py-3 md:py-4 bg-white text-[#111] border-2 border-white text-[12px] font-bold tracking-[0.12em] text-center hover:bg-[#DF3131] hover:text-white hover:border-[#DF3131] transition-all">
        BOOK A SHOOT
        </Link>
    </div>
     </div>
    </section>

{/* ═══ BRAND MARQUEE ═══ */}
  <section className="py-3 sm:py-6">
  <EnhancedMarquee speed="semislow" pauseOnHover gradientFade className="bg-white dark:bg-[#1C1C1E]">
    {/* 2026-12-19 (Claude): was missing BOUDOIR (had the stale "INTIMATE"
        name instead -- see ALBUMS in src/lib/data/photography.ts for the
        same bug) and 5 whole categories (PORTRAITS, CONCERTS, STREET,
        EDITORIAL, COMMERCIAL) that this purely decorative marquee just
        never had. Kept in sync with the real 13-category list now. */}
    {(["EVENTS","OUTDOORS","STUDIO","BOUDOIR","BODYPAINT","URBEX","PRODUCTS","CONCEPTUAL","PORTRAITS","CONCERTS","STREET","EDITORIAL","COMMERCIAL"] as const).map((word, i) => {
      const M = ["text-[#DF3131]", "text-[#111] dark:text-white", "marquee-outline", "text-[#6E6E6E] dark:text-[#666]"];
      return (
        <span key={i} className="inline-flex items-center">
          <span className={`inline-flex items-center text-[1.25rem] sm:text-[1.75rem] font-heading font-black tracking-[0.08em] uppercase px-4 sm:px-6 ${M[(i + 3) % 4]}`}>{word}</span>
          <span className="inline-flex items-center text-[1.25rem] sm:text-[1.75rem] font-heading font-black tracking-[0.08em] uppercase px-4 sm:px-6 opacity-50 text-[#111] dark:text-white">&bull;</span>
        </span>
      );
    })}
  </EnhancedMarquee>
  </section>
  {/* IMAGE CAROUSEL 1 */}
 <section className="py-2">
  <AutoScrollRow items={CAROUSEL_IMAGES_1} />
 </section>

{/* MODEL ARCHIVE */}
  <ScrollReveal animation="fadeUp" delay={0.1}>
  <section ref={aVisRef} className="py-12 lg:py-20 bg-[#F5F5F3] dark:bg-[#252528]">
  <div className="max-w-[130rem] mx-auto px-6 lg:px-12">
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
  {/* Left: Info + Buttons */}
  <div className={`flex flex-col items-center justify-center text-center h-full ${archiveVis ? "animate-slideInLeft" : "opacity-0"}`}>
<h2 className="text-[1.75rem] sm:text-[2.25rem] md:text-[2.875rem] lg:text-[3.5rem] xl:text-[4.5rem] font-heading font-black text-[#333] dark:text-[#e0e0e0] tracking-[0.08em] leading-tight mb-6">
   <TextSplit stagger={0.03} direction="up">MODEL</TextSplit><br /><TextSplit stagger={0.03} direction="up">ARCHIVE</TextSplit>
   </h2>
   <p className="text-[16px] lg:text-[18px] text-[#666] dark:text-white/60 max-w-md leading-relaxed mb-8 mx-auto">
   Our model archive has 90+ models and client albums to browse. Explore our diverse range of talent, from inexperienced to professional.
  </p>
          <div className="wz-hscroll mb-8 justify-start sm:justify-center">

   <Link href="/model-archive" className="inline-block px-8 py-4 border-2 border-[#333] text-[#333] text-[12px] font-bold tracking-[0.12em] text-center hover:bg-[#333] hover:text-white transition-all hover:scale-[1.02]">
  ARCHIVE
  </Link>
   <Link href="/photography/archive" className="inline-block px-8 py-4 border-2 border-[#333] text-[#333] text-[12px] font-bold tracking-[0.12em] text-center hover:bg-[#333] hover:text-white transition-all hover:scale-[1.02]">
  BY DATE
  </Link>
 <button
   onClick={() => setShowModelForm(!showModelForm)}
   className={`hidden lg:inline-block px-8 py-4 text-[12px] font-bold tracking-[0.12em] text-center transition-all border-2 ${
  showModelForm 
  ? "bg-[#333] text-white border-[#333]" 
  : "bg-[#DF3131] text-white border-[#DF3131] hover:bg-[#B82020]"
  } hover:scale-[1.02] hover:shadow-lg`}
 >
   {showModelForm ? "BACK" : "BECOME A MODEL"}
  </button>
 </div>
{/* Model Count Stats */}
  <div className="flex flex-wrap gap-x-5 sm:gap-x-8 gap-y-3 justify-center">
  <div className="text-center">
  <p className="text-[2.5rem] font-heading font-black text-[#DF3131]">90+</p>
  <p className="text-[14px] text-[#666] tracking-[0.1em] uppercase">Models</p>
  </div>
  <div className="text-center">
  <p className="text-[2.5rem] font-heading font-black text-[#DF3131]">300+</p>
  <p className="text-[14px] text-[#666] tracking-[0.1em] uppercase">Albums</p>
  </div>
  <div className="text-center">
  <p className="text-[2.5rem] font-heading font-black text-[#DF3131]">200k+</p>
  <p className="text-[14px] text-[#666] tracking-[0.1em] uppercase">Photos</p>
  </div>
  </div>
 </div>

 {/* Right: Interactive Content */}
 <div className={`relative ${archiveVis ? "animate-slideInRight" : "opacity-0"}`} style={{ transitionDelay: "0.3s" }}>
 {/* Card Carousel View */}
 {!showModelForm && (
 <div 
 className="relative h-[400px] lg:h-[480px] overflow-hidden rounded-lg"
 onMouseEnter={() => setModelAutoPlay(false)}
 onMouseLeave={() => setModelAutoPlay(true)}
 onTouchStart={() => setModelAutoPlay(false)}
 onTouchEnd={() => { setTimeout(() => setModelAutoPlay(true), 3000); }}
 >
 {/* Main Featured Card */}
 <div className="absolute inset-0 flex items-center justify-center">
 <div className="relative w-64 h-80 lg:w-72 lg:h-96">
 {featuredModels.map((m, i) => {
 const offset = (i - modelIdx + featuredModels.length) % featuredModels.length;
 const isActive = offset === 0;
 const isPrev = offset === featuredModels.length - 1;
 const isNext = offset === 1;
 const isHidden = offset > 1 && offset < featuredModels.length - 1;
 
 if (isHidden) return null;
 
 return (
 <div
 key={m.name}
 className="absolute inset-0 transition-all duration-700 ease-out cursor-pointer"
 style={{
 transform: `translateX(${isActive ? 0 : isPrev ? -120 : isNext ? 120 : 0}%) scale(${isActive ? 1 : 0.85}) rotate(${isActive ? 0 : isPrev ? -8 : 8}deg)`,
 opacity: isActive ? 1 : 0.6,
 zIndex: isActive ? 10 : isPrev ? 5 : 3,
 filter: isActive ? "none" : "blur(2px)",
 }}
 onClick={() => { if (isNext) setModelIdx((modelIdx + 1) % featuredModels.length); if (isPrev) setModelIdx((modelIdx - 1 + featuredModels.length) % featuredModels.length); }}
 >
 <div className={`w-full h-full bg-white dark:bg-[#252528] rounded-lg overflow-hidden shadow-2xl ${isActive ? "ring-2 ring-[#DF3131] ring-offset-4 dark:ring-offset-[#252528]" : ""}`}>
 <div className="aspect-[3/4] overflow-hidden relative">
    <Image src={m.cover} alt={m.name} fill sizes="(max-width:768px) 80vw, 40vw" className="w-full h-full object-cover object-top" />
  </div>
 <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-4 pt-12">
 <p className="text-white font-heading font-black text-lg tracking-[0.08em] uppercase">{m.name}</p>
 <p className="text-[#DF3131] text-[12px] tracking-[0.1em] uppercase mt-1">{m.title}</p>
 </div>
 </div>
 </div>
 );
 })}
 </div>
 </div>
  {/* Nav Arrows */}
<button onClick={() => setModelIdx((modelIdx - 1 + featuredModels.length) % featuredModels.length)} aria-label="Previous model" className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-10 h-10 min-w-[44px] min-h-[44px] flex items-center justify-center bg-white/80 hover:bg-white rounded-full shadow-lg text-[#333] transition-all hover:scale-[1.02]">
  <FiChevronLeft className="w-5 h-5" />
  </button>
  <button onClick={() => setModelIdx((modelIdx + 1) % featuredModels.length)} aria-label="Next model" className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-10 h-10 min-w-[44px] min-h-[44px] flex items-center justify-center bg-white/80 hover:bg-white rounded-full shadow-lg text-[#333] transition-all hover:scale-[1.02]">
  <FiChevronRight className="w-5 h-5" />
  </button>
 </div>
 )}

  {/* Mobile only: Become a Model under the slideshow (desktop keeps it in the left button row). */}
  {!showModelForm && (
  <div className="lg:hidden mt-8 text-center">
    <button
      onClick={() => setShowModelForm(true)}
      className="inline-block px-8 py-4 text-[12px] font-bold tracking-[0.12em] text-center transition-all border-2 bg-[#DF3131] text-white border-[#DF3131] hover:bg-[#B82020] hover:scale-[1.02] hover:shadow-lg"
    >
      BECOME A MODEL
    </button>
  </div>
  )}

   {/* Navigation Dots */}

  {!showModelForm && (

  <div className="mt-5 flex items-center justify-center gap-1.5">

  {featuredModels.map((_, i) => (

    <button

      key={i}

      onClick={() => setModelIdx(i)}

      className="p-1 border-0 bg-transparent flex items-center justify-center min-w-[36px] min-h-[36px] sm:min-w-[44px] sm:min-h-[44px] cursor-pointer"

      aria-label={`Model ${i + 1}`}

    >

    <span className={`rounded-full transition-all duration-300 ${i === modelIdx ? "bg-[#DF3131] w-4 h-1.5" : "bg-white/50 dark:bg-white/40 w-1.5 h-1.5"}`} />

  </button>

  ))}

  </div>

  )}

{/* Become A Model Form */}
  {showModelForm && (
  <div className="bg-white dark:bg-[#252528] p-6 lg:p-8 shadow-xl rounded-lg border border-[#E2E2E2] dark:border-[#444]">
  <h3 className="font-heading font-black text-[#333] dark:text-[#e0e0e0] text-xl tracking-[0.05em] mb-3">APPLY TO BE A MODEL</h3>
  <form onSubmit={async (e) => {
  e.preventDefault();
  if (applicationSubmitting) return;
  const fd = new FormData(e.currentTarget as HTMLFormElement);
  const data = Object.fromEntries(fd.entries());
  setApplicationSubmitting(true);
  try {
  const res = await fetch("/api/forms", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ formType: "model-application", data }),
  });
  const result = await res.json();
  if (!res.ok || !result.success) { toast.error(result.error || "Submission failed. Please try again."); return; }
  setApplicationSubmitted(true);
  } catch { toast.error("Submission failed. Please try again."); }
  finally { setApplicationSubmitting(false); }
  }} className="space-y-4">
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
   <input name="fullName" placeholder="Full Name *" aria-label="Full name" required className="px-4 py-3 bg-[#F5F5F3] dark:bg-[#252528] border border-[#E2E2E2] dark:border-[#444] text-[14px] placeholder:text-[#757575] dark:placeholder:text-white/40 focus:border-[#DF3131] outline-none transition-colors" />
   <input name="email" placeholder="Email *" type="email" aria-label="Email address" required className="px-4 py-3 bg-[#F5F5F3] dark:bg-[#252528] border border-[#E2E2E2] dark:border-[#444] text-[14px] placeholder:text-[#757575] dark:placeholder:text-white/40 focus:border-[#DF3131] outline-none transition-colors" />
   </div>
   <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
   <input name="phone" placeholder="Phone" type="tel" aria-label="Phone number" className="px-4 py-3 bg-[#F5F5F3] dark:bg-[#252528] border border-[#E2E2E2] dark:border-[#444] text-[14px] placeholder:text-[#757575] dark:placeholder:text-white/40 focus:border-[#DF3131] outline-none transition-colors" />
   <select name="experience" aria-label="Experience level" className="px-4 py-3 bg-[#F5F5F3] dark:bg-[#252528] border border-[#E2E2E2] dark:border-[#444] text-[14px] text-[#666] dark:text-white/60 focus:border-[#DF3131] outline-none transition-colors">
  <option>Experience Level</option>
  <option>No Experience</option>
  <option>Beginner (1-2 shoots)</option>
  <option>Intermediate (3-10 shoots)</option>
  <option>Experienced (10+ shoots)</option>
  <option>Professional</option>
  </select>
  </div>
   <textarea name="about" placeholder="Tell us about yourself and your modeling goals..." aria-label="About yourself" rows={3} className="w-full px-4 py-3 bg-[#F5F5F3] dark:bg-[#252528] border border-[#E2E2E2] dark:border-[#444] text-[14px] placeholder:text-[#757575] dark:placeholder:text-white/40 focus:border-[#DF3131] outline-none resize-none transition-colors" />
   <div className="relative">
   <button type="submit" disabled={applicationSubmitting} className="w-full py-4 bg-[#DF3131] text-white font-heading font-bold tracking-[0.12em] uppercase text-[14px] hover:bg-[#B82020] transition-all hover:shadow-lg text-center disabled:opacity-50 disabled:cursor-not-allowed">
   {applicationSubmitted ? "SUBMITTED" : applicationSubmitting ? "SUBMITTING..." : "SUBMIT"}
   </button>
   <SuccessBurst show={applicationSubmitted} />
   </div>
  </form>
  </div>
  )}
 </div>
 </div>
 </div>
 </section>
 </ScrollReveal>

{/* ALBUM CATEGORIES */}
  <ScrollReveal animation="fadeUp" delay={0.05}>
  <section className="py-6 sm:py-8 lg:section-gap">
  <div className="max-w-[130rem] mx-auto px-6 lg:px-12">
{/* 2026-10-10 (Claude, board K8): ALBUMS has exactly 6 categories. The
       old grid-cols-2 sm:grid-cols-3 md:grid-cols-4 step broke evenness
       right at md -- 6 items in 4 columns leaves an orphan row of 2. Both 2
       and 3 columns divide 6 evenly (3 rows / 2 rows), so the 4-column step
       is dropped and the grid now stays even at every breakpoint from
       mobile through desktop. */}
  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6">
  {ALBUMS.map((a, i) => {
    const isNsfw = NSFW_CATEGORIES.some(c => c.toLowerCase() === a.toLowerCase());
    const handleClick = (e: React.MouseEvent) => {
      if (isNsfw && !nsfwSession.ageVerified) {
        e.preventDefault();
        setNsfwTarget(a);
        nsfwSession.requestVerification();
        return;
      }
    };
    return (
    <ScrollParallaxCard key={a} tiltAmount={5} scaleAmount={1.02}>
    <ImageHoverReveal>
    <Link href={`/photography/${encodeURIComponent(a)}`}
     onClick={handleClick}
     className="album-card group relative overflow-hidden aspect-square cursor-pointer block"
     style={{ opacity: archiveVis ? 1 : 0, transform: archiveVis ? "translateY(0)" : "translateY(20px)", transition: `all .5s ease ${i * 0.06}s` }}>
      <Image src={albumCovers[a]} alt={a} fill sizes="(max-width:640px) 50vw, (max-width:768px) 33vw, 25vw"
        className={`w-full h-full object-cover object-top transition-all duration-500 group-hover:scale-[1.02] ${
          isNsfw && !nsfwSession.ageVerified ? "blur-xl scale-110" : ""
        }`} />
      <div className="absolute inset-0 z-10 bg-black/30" />
<div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none px-4 text-center">
       <p className="text-white text-[clamp(0.85rem,4.2vw,2rem)] leading-[1.05] font-heading font-black tracking-[0.08em] uppercase dark:drop-shadow-none drop-shadow-lg transition-all duration-500 group-hover:opacity-0 absolute" style={{ overflowWrap: "anywhere" }}>{a}</p>
       <p className="text-white/90 text-[12px] sm:text-[13px] md:text-[14px] leading-snug dark:drop-shadow-none drop-shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-500">{ALBUM_DESC[a]}</p>
      </div>
{isNsfw && !nsfwSession.ageVerified && (
          <div className="absolute top-2 right-2 z-30 bg-black/20 pointer-events-none">
            <div className="bg-[#DF3131]/80 text-white px-3 py-1.5 text-[11px] font-heading font-bold tracking-[0.1em] uppercase flex items-center gap-1.5">
              <FiLock className="w-3 h-3" /> 18+
            </div>
          </div>
        )}
      </Link>
    </ImageHoverReveal>
    </ScrollParallaxCard>
    );
  })}
  </div>
  </div>
  </section>
  </ScrollReveal>

  <AgeGateModal
    open={nsfwSession.showModal}
    onClose={nsfwSession.closeModal}
    onVerified={nsfwSession.onVerified}
    categoryLabel={nsfwTarget || undefined}
  />

 {/* BENEFITS CARDS */}
 <ScrollReveal animation="fadeUp" delay={0.1}>
 <section className="py-6 sm:py-8 lg:section-gap">
 <div className="max-w-[130rem] mx-auto px-6 lg:px-12">
 <div className="grid grid-cols-1 md:grid-cols-3 gap-0">
 {[
 { title: "FLAT-RATE\nPRICING", desc: "All pricing rates are fixed so you never pay more than you actually need.", icon: "$", bg: "#DF3131" },
 { title: "PROFESSIONAL\nEQUIPMENT", desc: "All equipment used has been tested and approved for top-tier performance every time.", icon: "\u25C6", bg: "#333" },
 { title: "TOP-QUALITY\nGUARANTEED", desc: "Satisfaction is 100% guaranteed no matter how big or small your project may be.", icon: "\u2605", bg: "#DF3131" },
 ].map((b, i) => (
 <div key={b.title} className={`p-10 text-center group ${i === 1 ? "bg-white dark:bg-[#252528]" : "bg-[#F5F5F3] dark:bg-[#DF3131]"}`}>
 <div className="w-16 h-16 mx-auto flex items-center justify-center text-white text-2xl font-bold mb-4" style={{ backgroundColor: themeColor(b.bg) }}>
 {b.icon}
 </div>
 <h3 className="font-heading font-black text-[#333] dark:text-white text-[22px] tracking-[0.06em] whitespace-pre-line leading-tight mb-3">{b.title}</h3>
   <p className="text-[15px] text-[#333] dark:text-[#aaa] leading-relaxed mb-4 text-center">{b.desc}</p>
   <Link href="/services#plans" className="inline-block text-[#B82020] text-[17px] font-bold tracking-[0.08em] hover:underline border-b-2 border-[#DF3131] pb-0.5 hover:text-[#B82020] transition-colors">READ MORE +</Link>
 </div>
 ))}
 </div>
 </div>
 </section>
 </ScrollReveal>

 {/* IMAGE CAROUSEL 2 */}
 <section className="py-6">
  <AutoScrollRow items={CAROUSEL_IMAGES_2} />
 </section>

 {/* VIDEO RECAPS — outreach says photo/video; surface the recaps here */}
 <ScrollReveal animation="fadeUp" delay={0.05}>
 <section className="py-12 lg:py-16 bg-[#F5F5F3] dark:bg-[#252528]">
  <div className="max-w-[130rem] mx-auto px-6 lg:px-12 text-center mb-6">
   <h2 className="text-[1.75rem] sm:text-[2.25rem] lg:text-[2.75rem] font-heading font-black text-[#333] dark:text-[#e0e0e0] tracking-[0.08em] uppercase mb-2">VIDEO</h2>
   <p className="text-[15px] text-[#666] dark:text-white/60">Event recaps and mixer highlights. Same-day photo, edits for video.</p>
  </div>
  <VideoCarousel items={PHOTO_MIXERS_RAW} onPlay={(v) => setModalVideo(v)} />
 </section>
 </ScrollReveal>

 {/* CLIENT LOGOS */}
 <ScrollReveal animation="fadeUp" delay={0.05}>
 <section className="py-10 bg-white dark:bg-[#111]">
  <div className="max-w-6xl mx-auto px-6 text-center mb-4">
   <h2 className="text-[1.5rem] sm:text-[1.75rem] md:text-[2rem] lg:text-[2.5rem] font-heading font-black text-[#333] dark:text-white tracking-[0.1em] uppercase mb-4">Clients</h2>
  </div>
  <LogoCarousel items={CLIENT_LOGOS_RAW} speed={0.575} />
 </section>
 </ScrollReveal>

 {/* BOOK TODAY */}
  <ScrollReveal animation="fadeUp" delay={0.1}>
 <section className="section-gap bg-white dark:bg-[#111]">
 <div className="max-w-[130rem] mx-auto px-6 lg:px-12">
 <h2 className="text-[2.25rem] sm:text-[2rem] md:text-[2.5rem] lg:text-[3rem] xl:text-[3.5rem] font-heading font-black text-[#333] tracking-[0.1em] text-center mb-8">BOOK TODAY</h2>
 <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
 {[
 { name: "PHOTOSHOOT", price: "$100", dur: "1 HR", cat: "Photography", desc: "Capture authentic moments with sleek, professional photography.", bookLink: "/booking-calendar/photoshoot", img: "/images/photography/photoshoot_camera.jpg" },
 { name: "PHOTO RETOUCHING", price: "from $5", dur: "PER PHOTO", cat: "Photography", desc: "Individual retouches $5 each. Basic edits across the whole album are free.", bookLink: "/booking", img: "/images/photography/retouching_camera.jpg" },
 { name: "EVENT PHOTOGRAPHY", price: "$200", dur: "3 HR", cat: "Photography", desc: "Expertly capturing every moment, from public showcases to private events.", bookLink: "/booking-calendar/event-photography", img: "/images/events/event_0002.jpg" },
 ].map((s) => (
 <PhotoFlipCard key={s.name} s={s} />
 ))}
 </div>
 </div>
 </section>
 </ScrollReveal>

 {/* IMAGE CAROUSEL 3 - bottom above footer */}
 <section className="py-6">
   <AutoScrollRow items={carouselImages3} />
 </section>

  {activeAlbum && <AlbumModal album={activeAlbum} onClose={() => setActiveAlbum(null)} />}
  {modalVideo && <VideoModal video={modalVideo.video} title={modalVideo.title} onClose={() => setModalVideo(null)} />}
  <ServiceForm
    services={["Photoshoot", "Event Photography", "Product Photography", "Headshots", "Photo Retouching", "Behind the Scenes"]}
    formType="photoshoot-booking"
    title="Book a Shoot"
    subtitle="Tell us the shoot type, the date you have in mind, and what the images are for."
    submitLabel="REQUEST A SHOOT"
  />
  </main>
 );
}
