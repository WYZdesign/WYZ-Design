"use client";
import { SmoothCarousel } from "@/components/home/HomeCarousels";
import HeroDots from "@/components/HeroDots";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { FiArrowRight, FiSearch } from "@/components/icons/wyz-icons";
import ScrollReveal from "@/components/ScrollReveal";
import ParallaxVideo from "@/components/ParallaxVideo";
import { LOGOS_IMAGES, COVER_ART_WYZ, FLYERS_IMAGES } from "@/data/designs-data";
import EnhancedMarquee from "@/components/EnhancedMarquee";
import ScrollParallaxCard from "@/components/ScrollParallaxCard";
import ImageHoverReveal from "@/components/ImageHoverReveal";
import TextSplit from "@/components/TextSplit";
import { shuffleArray, useIsDesktopViewport } from "@/lib/utils";
import { usePrintfulCatalog } from "@/hooks/usePrintfulCatalog";
import SimpleLightbox from "./_components/SimpleLightbox";
import AccordionServiceCard from "./_components/AccordionServiceCard";
import { CASE_STUDIES } from "./_components/case-studies";
import { QuickViewModal } from "@/components/merch/MerchSections";
import { type Product, fmt } from "@/lib/data/merch";
import { StarIcon } from "@/components/icons";
import { optimizedImageUrl } from "@/lib/optimized-image";
import { VideoSources } from "@/lib/video-sources";
import PageLoadGate from "@/components/PageLoadGate";

function Carousel({ images, direction = "left", onOpen }: { images: string[]; direction?: "left" | "right"; scrollRef?: React.RefObject<HTMLDivElement | null>; onOpen?: (src: string) => void }) {
  // Shared carousel: uniform height, natural width, preloaded before it shows, seamless loop.
  // 2027-01-01: cover art, flyers and logos carousels +15% speed (1.068925 -> 1.22926375)
  return <SmoothCarousel items={images} direction={direction} speed={1.22926375} onItemClick={onOpen} />;
}

export default function DesignsPage() {
  // 2026-12-20 (Claude): same fix as /printing and /photography -- the hero
  // below mounted a desktop video (ParallaxVideo) AND a mobile video of the
  // same file at once; `hidden md:flex` / `md:hidden` only hid one
  // visually, both still downloaded and played. Only mount the real
  // <video> for whichever side matches the actual viewport.
  const isDesktop = useIsDesktopViewport(768);
 const [conceptText, setConceptText] = useState("");
 const [conceptLoading, setConceptLoading] = useState(false);
 const [conceptResponse, setConceptResponse] = useState("");
 const [lbSrc, setLbSrc] = useState<string | null>(null);
 const [openService, setOpenService] = useState(-1);
 const coverArtScrollRef = useRef<HTMLDivElement>(null);
  const flyersScrollRef = useRef<HTMLDivElement>(null);
  const logosScrollRef = useRef<HTMLDivElement>(null);
  const merchScrollRef = useRef<HTMLDivElement>(null);
  // Real, order-able catalog -- same live Printful feed the /merch page uses --
  // instead of the old static archive-photo mock strip with fake prices.
  const { products: merchProducts } = usePrintfulCatalog();
  const [selectedMerchProduct, setSelectedMerchProduct] = useState<Product | null>(null);

 const [shuffledLogos, setShuffledLogos] = useState(LOGOS_IMAGES);
 const [shuffledCovers, setShuffledCovers] = useState(COVER_ART_WYZ);
 const [shuffledFlyers, setShuffledFlyers] = useState(FLYERS_IMAGES);

 useEffect(() => {
  setShuffledLogos(shuffleArray(LOGOS_IMAGES));
  setShuffledCovers(shuffleArray(COVER_ART_WYZ));
  setShuffledFlyers(shuffleArray(FLYERS_IMAGES));
 }, []);

 useEffect(() => {
 const hk = (e: Event) => setLbSrc((e as CustomEvent).detail);
 window.addEventListener("open-lightbox", hk);
 return () => window.removeEventListener("open-lightbox", hk);
 }, []);

 const generateConcept = async () => {
 if (!conceptText.trim() || conceptLoading) return;
 setConceptLoading(true);
 setConceptResponse("");
 try {
 const res = await fetch("/api/concept-generate", {
 method: "POST",
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify({ text: conceptText }),
 });
 const data = await res.json();
 setConceptResponse(data.content || "Concept generation requires local AI. Try again when connected to WYZMIND.");
 } catch (err) {
 setConceptResponse("AI concept generator is currently offline. Contact us directly for creative direction.");
 } finally {
 setConceptLoading(false);
 }
 };

 return (
  <PageLoadGate label="Loading design work">
  <main className="pb-0 bg-white dark:bg-[#1C1C1E]">
 <style>{[
 "@keyframes fadeInUp{from{opacity:0;transform:translateY(40px)}to{opacity:1;transform:translateY(0)}}",
 "@keyframes slideInLeft{from{opacity:0;transform:translateX(-80px)}to{opacity:1;transform:translateX(0)}}",
 "@keyframes slideInRight{from{opacity:0;transform:translateX(80px)}to{opacity:1;transform:translateX(0)}}",
 "@keyframes pulse3131{0%,100%{box-shadow:0 0 0 0 rgba(var(--wyz-primary-rgb),.35)}50%{box-shadow:0 0 0 10px rgba(var(--wyz-primary-rgb),0)}}",
 ".animate-fadeInUp{animation:fadeInUp .8s ease-out forwards}",
 ".animate-slideInLeft{animation:slideInLeft .8s ease-out forwards}",
 ".animate-slideInRight{animation:slideInRight .8s ease-out forwards}",
 ".hover-lft{transition:transform .3s ease,box-shadow .3s ease}",
 ".hover-lft:hover{transform:translateY(-8px);box-shadow:0 20px 40px rgba(0,0,0,.15)}",
 ".pulse3131{animation:pulse3131 2s infinite}"
 ].join("\n")}</style>

{/* ═══ HERO ═══ */}
  <ScrollReveal animation="fadeIn" duration={1.2}>
    <section className="relative -mt-20 lg:-mt-24 pt-20 lg:pt-24 min-h-screen overflow-hidden bg-black flex items-center hero-banner">
  {/* Mobile: full video background */}
  <div className="md:hidden absolute inset-0 z-0">
    {isDesktop === false ? (
      <video
       poster={optimizedImageUrl("/images/hero-designs.jpg", 1200)}
       autoPlay muted loop playsInline
       className="absolute inset-0 w-full h-full object-cover"
       ><VideoSources src="/videos/hero-banners/designs.mp4" /></video>
    ) : (
      // Shown until isDesktop is confirmed false -- see note above.
      <Image src="/images/hero-designs.jpg" alt="" fill sizes="100vw" className="object-cover" />
    )}
    <div className="absolute inset-0 bg-black/65 z-[1]" />
  </div>
  {/* Desktop: split layout */}
  <div className="hidden md:flex absolute inset-0 flex flex-col md:flex-row">
  {/* Left half: text with gradient */}
    <div className="relative w-full md:w-1/2 flex items-center justify-center z-10 overflow-hidden">
    <div className="absolute inset-0 hero-grad-design z-0" />
    <div className="absolute inset-0 bg-black/20 z-[1]" />
    <HeroDots variant={2} />
      <div className="relative z-10 text-center w-full px-4 sm:px-6 lg:px-8 xl:px-16 pt-32 lg:pt-40 pb-12 md:py-0">
  <h1 className="wz-designs-hero text-[2rem] sm:text-[2.5rem] md:text-[2.5rem] lg:text-[3.5rem] xl:text-[4rem] font-heading font-black text-white tracking-[0.08em] mb-6 sm:mb-10 mx-auto" style={{ lineHeight: 0.9 }}><span className="block whitespace-nowrap"><TextSplit stagger={0.03} direction="up">DESIGNING</TextSplit></span><span className="block whitespace-nowrap"><TextSplit stagger={0.03} direction="up">THE</TextSplit>{" "}<span className="text-[#DF3131]"><TextSplit stagger={0.03} direction="up">FUTURE</TextSplit></span></span></h1>
    <p className="text-[16px] sm:text-[17px] text-white/80 max-w-xs sm:max-w-sm leading-relaxed mb-8 sm:mb-10 mx-auto">Our creative design services blend bold style with smart strategy to build brands that dominate.</p>
     <Link href="/booking?service=graphic-design" className="inline-block px-6 sm:px-10 py-3 sm:py-4 bg-[#DF3131] text-white text-[12px] sm:text-[15px] font-bold tracking-[0.12em] text-center hover:bg-[#B82020] transition-all pulse3131 mt-2 sm:mt-4">GET A QUOTE</Link>
     </div>
     </div>
  {/* Right half: video - no overlay */}
    <div className="w-full md:w-1/2 relative overflow-hidden">
       {isDesktop === true ? (
         <ParallaxVideo src="/videos/hero-banners/designs.mp4" speed={0.25} poster="/images/hero-designs.jpg" />
       ) : (
         // Shown until isDesktop is confirmed true -- see note above.
         <Image src="/images/hero-designs.jpg" alt="" fill sizes="50vw" className="object-cover" />
       )}
    </div>
  </div>
  {/* Mobile text overlay */}
   <div className="md:hidden absolute inset-0 z-10 flex items-center justify-center">
    <div className="text-center px-6 sm:px-10 lg:px-16 pt-20 pb-12">
  <h1 className="wz-designs-hero text-[2rem] sm:text-[2.5rem] md:text-[2.5rem] lg:text-[3.5rem] xl:text-[4rem] font-heading font-black text-white tracking-[0.08em] mb-6 sm:mb-10 mx-auto" style={{ lineHeight: 0.9 }}><span className="block whitespace-nowrap"><TextSplit stagger={0.03} direction="up">DESIGNING</TextSplit></span><span className="block whitespace-nowrap"><TextSplit stagger={0.03} direction="up">THE</TextSplit>{" "}<span className="text-[#DF3131]"><TextSplit stagger={0.03} direction="up">FUTURE</TextSplit></span></span></h1>
    <p className="text-[16px] sm:text-[17px] text-white/80 max-w-xs sm:max-w-sm leading-relaxed mb-8 sm:mb-10 mx-auto">Our creative design services blend bold style with smart strategy to build brands that dominate.</p>
     <Link href="/booking?service=graphic-design" className="inline-block px-6 sm:px-10 py-3 sm:py-4 bg-[#DF3131] text-white text-[12px] sm:text-[15px] font-bold tracking-[0.12em] text-center hover:bg-[#B82020] transition-all pulse3131 mt-2 sm:mt-4">GET A QUOTE</Link>
     </div>
  </div>
  </section>
  </ScrollReveal>

 {/* ═══ DESIGNS MARQUEE ═══ */}
   <section className="py-3 sm:py-6">
   <EnhancedMarquee speed="semislow" pauseOnHover className="bg-white dark:bg-[#1C1C1E]">
     {(["COVER ART","LOGOS","FLYERS","WEB DESIGN","BRANDING","MERCH"] as const).map((word, i) => {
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

  {/* ═══ COVER ART CAROUSEL ═══ */}
  <ScrollReveal animation="fadeUp" delay={0.1}>
  <section id="cover-art" className="-mt-2 pt-1 pb-1 sm:py-4 lg:py-5 scroll-mt-24">
 <div className="max-w-[130rem] mx-auto px-6 lg:px-12 mb-2 flex items-end justify-between">
  <h2 className="text-[1.25rem] sm:text-[1.5rem] md:text-[1.75rem] lg:text-[2rem] xl:text-[3rem] font-heading font-black text-[#333] dark:text-[#e0e0e0] tracking-[0.06em] mb-2 sm:mb-4">Cover Art</h2>
  <Link href="/designs/gallery/cover-art" className="text-[14px] font-bold tracking-[0.08em] text-[#333] dark:text-[#e0e0e0] hover:text-[#DF3131] transition-colors flex items-center gap-1">Browse all <FiArrowRight className="w-3 h-3" /></Link>
 </div>
<Carousel images={shuffledCovers} direction="left" scrollRef={coverArtScrollRef} onOpen={setLbSrc} />
  <div className="max-w-[130rem] mx-auto px-6 lg:px-12 flex justify-end mt-3">
  </div>
  </section>
  </ScrollReveal>

 {/* ═══ FLYERS CAROUSEL ═══ */}
  <ScrollReveal animation="fadeUp" delay={0.1}>
  <section id="flyers" className="pt-1 pb-1 sm:py-4 lg:py-5 scroll-mt-24">
  <div className="max-w-[130rem] mx-auto px-6 lg:px-12 mb-2 flex items-end justify-between">
   <h2 className="text-[1.25rem] sm:text-[1.5rem] md:text-[1.75rem] lg:text-[2rem] xl:text-[3rem] font-heading font-black text-[#333] dark:text-[#e0e0e0] tracking-[0.06em] mb-2 sm:mb-4">Flyers</h2>
   <Link href="/designs/gallery/flyers" className="text-[14px] font-bold tracking-[0.08em] text-[#333] dark:text-[#e0e0e0] hover:text-[#DF3131] transition-colors flex items-center gap-1">Browse all <FiArrowRight className="w-3 h-3" /></Link>
  </div>
  <Carousel images={shuffledFlyers} direction="right" scrollRef={flyersScrollRef} onOpen={setLbSrc} />
  <div className="max-w-[130rem] mx-auto px-6 lg:px-12 flex justify-end mt-3">
  </div>
  </section>
  </ScrollReveal>

 {/* ═══ LOGOS CAROUSEL ═══ */}
  <ScrollReveal animation="fadeUp" delay={0.1}>
  <section id="logos" className="pt-1 pb-2 sm:py-4 lg:py-5 scroll-mt-24">
  <div className="max-w-[130rem] mx-auto px-6 lg:px-12 mb-2 flex items-end justify-between">
   <h2 className="text-[1.25rem] sm:text-[1.5rem] md:text-[1.75rem] lg:text-[2rem] xl:text-[3rem] font-heading font-black text-[#333] dark:text-[#e0e0e0] tracking-[0.06em] mb-2 sm:mb-4">Logos</h2>
   <Link href="/designs/gallery/logos" className="text-[14px] font-bold tracking-[0.08em] text-[#333] dark:text-[#e0e0e0] hover:text-[#DF3131] transition-colors flex items-center gap-1">Browse all <FiArrowRight className="w-3 h-3" /></Link>
  </div>
  <Carousel images={shuffledLogos} direction="left" scrollRef={logosScrollRef} onOpen={setLbSrc} />
  <div className="max-w-[130rem] mx-auto px-6 lg:px-12 flex justify-end mt-3">
  </div>
   </section>
   </ScrollReveal>

  {/* ═══ FULL GALLERY CTA ═══ */}
  <div className="max-w-[130rem] mx-auto px-6 lg:px-12 py-8 flex justify-center">
    <Link
      href="/designs/gallery"
      className="inline-flex items-center justify-center gap-2 w-full sm:w-auto max-w-full whitespace-normal text-center px-5 sm:px-7 py-3 text-[11px] sm:text-[13px] leading-snug font-bold tracking-[0.06em] sm:tracking-[0.1em] uppercase bg-[#DF3131] text-white hover:bg-[#B82020] transition-colors"
    >
      Browse the Full Design Gallery <FiArrowRight className="w-4 h-4" />
    </Link>
  </div>

  {/* ═══ SERVICE CARDS - ACCORDION ═══ */}
 <ScrollReveal animation="fadeUp" delay={0.1}>
 <section className="py-6 max-w-[1100px] mx-auto px-6">
 <AccordionServiceCard
 img="/images/web-design/site_2.jpg"
 title="SOCIAL MEDIA CONTENT"
 desc="Scroll-stopping content designed specifically for Instagram, TikTok, and other platforms."
 isOpen={openService === 0}
 onToggle={() => setOpenService(openService === 0 ? -1 : 0)}
 />
 <AccordionServiceCard
 img="/images/web-design/site_1.jpg"
 title="WEBSITE DESIGN"
 desc="Modern, responsive websites that convert visitors into customers."
 isOpen={openService === 1}
 onToggle={() => setOpenService(openService === 1 ? -1 : 1)}
 />
 <AccordionServiceCard
 img="/images/web-design/site_3.jpg"
 title="LOGO DESIGN"
 desc="Professional logos that capture the personality of your brand."
 isOpen={openService === 2}
 onToggle={() => setOpenService(openService === 2 ? -1 : 2)}
 />
</section>
  </ScrollReveal>

  {/* ═══ FOATM - FEATURED ARTIST OF THE MONTH ═══ */}
  <ScrollReveal animation="fadeUp" delay={0.1}>
   <section className="section-gap bg-white dark:bg-[#252528] border-y border-[1.5px] border-[#E2E2E2] dark:border-[#444]">
<div className="max-w-[130rem] mx-auto px-6 lg:px-12">
   <div className="flex flex-col items-center justify-between mb-6 gap-x-6 gap-y-2">
   <div className="text-center">
   <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#DF3131] mb-2 block">FEATURED ARTIST OF THE MONTH</span>
     <h2 className="text-[2rem] lg:text-[2.6rem] font-heading font-black text-[#333] dark:text-[#e0e0e0] tracking-[0.06em] mb-0 whitespace-nowrap !max-w-none">F. A. O. T. M.</h2>
   </div>
    <Link href="/featured-artist" className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#333] text-white dark:bg-white dark:text-[#111] border-[1.5px] border-[#333] dark:border-white text-[14px] font-bold tracking-[0.1em] hover:bg-[#DF3131] hover:text-white hover:border-[#DF3131] dark:hover:bg-[#DF3131] dark:hover:text-white dark:hover:border-[#DF3131] transition-all">VIEW ALL <FiArrowRight className="w-4 h-4" /></Link>
   </div>
  <Link href="/featured-artist" className="group block max-w-md mx-auto">
   <ScrollParallaxCard tiltAmount={4} scaleAmount={1.02}>
   <ImageHoverReveal>
   <div className="aspect-[4/5] relative overflow-hidden rounded-xl border border-[#E2E2E2] dark:border-[#444] bg-white dark:bg-[#252528] group-hover:border-[#DF3131] group-hover:shadow-lg group-hover:shadow-[#DF3131]/10 transition-all duration-300">
     <Image src="/images/danny-davis.png" alt="Donte 'Danny' Davis, Featured Artist of the Month" fill sizes="(max-width:640px) 90vw, 28rem" className="w-full h-full object-cover object-top group-hover:scale-[1.02] transition-transform duration-700" />
     </div>
   </ImageHoverReveal>
   </ScrollParallaxCard>
   <p className="text-center text-[13px] font-bold tracking-[0.12em] uppercase text-[#333] dark:text-[#e0e0e0] mt-4">Donte &quot;Danny&quot; Davis</p>
  </Link>
  <div className="mx-auto mt-5 max-w-md text-center">
    <p className="text-[15px] leading-relaxed text-[#666] dark:text-white/65">See Danny&apos;s featured work, learn what&apos;s behind it, and explore the artist spotlight.</p>
    <div className="mt-4 flex flex-wrap justify-center gap-3">
      <Link href="/featured-artist" className="inline-flex items-center gap-2 border border-[#DF3131] px-5 py-2.5 text-[12px] font-bold tracking-[0.1em] text-[#DF3131] transition-colors hover:bg-[#DF3131] hover:text-white">MEET DANNY <FiArrowRight className="w-4 h-4" /></Link>
      <Link href="/featured-artist#work" className="inline-flex items-center gap-2 border border-[#333] dark:border-white px-5 py-2.5 text-[12px] font-bold tracking-[0.1em] text-[#333] dark:text-white transition-colors hover:bg-[#333] hover:text-white dark:hover:bg-white dark:hover:text-[#111]">VIEW FEATURE</Link>
    </div>
  </div>
 </div>
 </section>
 </ScrollReveal>

 {/* ═══ MERCH WIDGET ═══ */}
 <ScrollReveal animation="fadeUp" delay={0.1}>
  <section className="py-8 bg-white dark:bg-[#1C1C1E] border-b border-[1.5px] border-[#E2E2E2] dark:border-[#444]">
 <div className="max-w-[130rem] mx-auto px-6 lg:px-12">
  <div className="flex flex-col items-center justify-center mb-4 gap-3 text-center">
  <div className="text-center">
    <h2 className="text-[1.5rem] lg:text-[2rem] font-heading font-black text-[#333] dark:text-[#e0e0e0] tracking-[0.06em] mb-0 whitespace-nowrap !max-w-none text-center">MERCH SHOP</h2>
  </div>
   <Link href="/merch" className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-[#333] text-white dark:bg-white dark:text-[#111] border-[1.5px] border-[#333] dark:border-white text-[14px] font-bold tracking-[0.1em] hover:bg-[#DF3131] hover:text-white hover:border-[#DF3131] dark:hover:bg-[#DF3131] dark:hover:text-white dark:hover:border-[#DF3131] transition-all">VIEW ALL <FiArrowRight className="w-4 h-4" /></Link>
 </div>
 <div className="relative">
 <div ref={merchScrollRef} className="flex gap-2 overflow-x-auto pb-2 px-6" style={{ scrollbarWidth: "none" }}>
{merchProducts.map((p) => (
 <button key={p.id} type="button" onClick={() => setSelectedMerchProduct(p)} className="flex-none w-[27.8vw] min-w-[252px] sm:w-[17.2vw] sm:min-w-[159px] group cursor-pointer block text-center bg-transparent border-0 p-0" aria-label={`Quick view ${p.name}`}>
    <div className="aspect-square relative dark:bg-[#252528] overflow-hidden mb-2 rounded-md">
      <Image src={p.image} alt={p.name} fill sizes="17vw" loading="eager" className="w-full h-full object-contain group-hover:scale-[1.02] transition-transform duration-500" />
      <div className="absolute inset-x-0 bottom-0 flex justify-center pb-2 pt-8 bg-gradient-to-t from-black/60 to-transparent transition-opacity duration-300 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 [@media(hover:none)]:opacity-100">
        <span className="bg-[#DF3131] text-white text-[11px] font-bold tracking-[0.1em] uppercase px-5 py-2">Quick View</span>
      </div>
   </div>
   <p className="text-[12px] font-bold text-[#333] dark:text-[#e0e0e0] truncate tracking-wide mb-2 text-center">{p.name}</p>
  <p className="text-[13px] text-[#666] dark:text-[#b0b0b0] text-center">{fmt(p.price)}</p>
 </button>
 ))}
 {merchProducts.length > 0 && merchProducts.length < 6 && (
  <Link href="/merch" className="flex-none w-[27.8vw] min-w-[252px] sm:w-[17.2vw] sm:min-w-[159px] group block text-center" aria-label="Shop the full merch collection">
    <div className="aspect-square relative overflow-hidden mb-2 rounded-md bg-[#333] dark:bg-[#252528] flex flex-col items-center justify-center text-center p-4 border-2 border-dashed border-[#DF3131]/60 group-hover:border-[#DF3131] transition-colors">
      <span className="font-heading font-black text-white text-[1.1rem] tracking-[0.06em] uppercase">New drops</span>
      <span className="text-white/70 text-[12px] mt-1">More pieces printed to order</span>
      <span className="mt-3 text-[11px] font-bold tracking-[0.1em] uppercase text-white bg-[#DF3131] px-4 py-2">Shop all</span>
    </div>
    <p className="text-[12px] font-bold text-[#333] dark:text-[#e0e0e0] tracking-wide mb-2 text-center">Full collection</p>
    <p className="text-[13px] text-[#666] dark:text-[#b0b0b0] text-center">See everything</p>
  </Link>
 )}
 </div>
 </div>
 </div>
 </section>
 </ScrollReveal>

 {/* ═══ CONCEPT GENERATOR (Ollama connected) ═══ */}
 <ScrollReveal animation="fadeUp" delay={0.1}>
  <section className="py-6 lg:section-gap bg-white dark:bg-[#1C1C1E] border-t border-[#E2E2E2] dark:border-[#444]">
 <div className="max-w-[130rem] mx-auto px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-2 gap-2 items-start">
 <div className="text-center"><span className="text-[13px] font-bold tracking-[0.2em] uppercase text-[#DF3131] mb-2">LET&apos;S GET CREATIVE</span>  <h2 className="text-[1rem] sm:text-[1.25rem] md:text-[1.5rem] lg:text-[2rem] xl:text-[3rem] font-heading font-black text-[#333] dark:text-[#e0e0e0] tracking-[0.06em] mb-4">DESIGN CONCEPT<br />GENERATOR</h2>  <p className="text-[17px] text-[#666] dark:text-[#b0b0b0] leading-[1.8]">Not sure where to start? Tell us your vision and our AI will toss out creative ideas built for your brand.</p></div>
  <div className="bg-white dark:bg-[#252528] border border-[#E2E2E2] dark:border-[#444] p-4 sm:p-6 lg:p-8 shadow-sm rounded-lg">
 <div className="space-y-4 mb-4 max-h-[320px] overflow-y-auto">
 <div className="flex gap-2 items-start">
 <div className="w-8 h-8 rounded-full bg-[#DF3131] flex items-center justify-center flex-shrink-0"><span className="text-white text-[11px] font-bold">AI</span></div>
  <div className="bg-gray-100 rounded-2xl rounded-tl-none px-5 py-3 text-[15px] text-[#333] max-w-[85%] text-center">Hey! I'm your design concept generator. Describe your vision, a mood, a theme, a feeling, and I'll give you creative direction.</div>
 </div>
 {conceptText && conceptResponse && (
 <>
 <div className="flex gap-2 items-start justify-end">
 <div className="bg-[#DF3131] text-white rounded-2xl rounded-tr-none px-5 py-3 text-[15px] max-w-[85%] text-center">{conceptText}</div>
 </div>
 <div className="flex gap-2 items-start">
 <div className="w-8 h-8 rounded-full bg-[#DF3131] flex items-center justify-center flex-shrink-0"><span className="text-white text-[11px] font-bold">AI</span></div>
 <div className="bg-gray-100 rounded-2xl rounded-tl-none px-5 py-3 text-[15px] text-[#333] max-w-[85%] whitespace-pre-line text-center">{conceptResponse}</div>
 </div>
 </>
 )}
 {conceptLoading && (
 <div className="flex gap-2 items-start">
 <div className="w-8 h-8 rounded-full bg-[#DF3131] flex items-center justify-center flex-shrink-0"><span className="text-white text-[11px] font-bold">AI</span></div>
 <div className="bg-gray-100 rounded-2xl rounded-tl-none px-5 py-3 text-[15px] text-[#666] text-center">Generating concepts...</div>
 </div>
 )}
 </div>
 <div className="relative mb-4">
  <textarea value={conceptText} onChange={(e) => setConceptText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); generateConcept(); } }} rows={2} aria-label="Describe your design vision" className="w-full border border-[#E2E2E2] dark:border-[#444] py-3 px-5 pr-12 text-[16px] text-[#333] dark:text-[#e0e0e0] dark:bg-[#252528] focus:outline-none focus:border-[#DF3131] transition-colors rounded-lg resize-none" placeholder="Describe your vision..." />
 <FiSearch className="absolute right-4 top-1/2 -translate-y-1/2 text-[#CBCBCA] w-4 h-4" />
 </div>
 <button onClick={generateConcept} disabled={conceptLoading || !conceptText.trim()} className="w-full py-3 bg-[#DF3131] text-white text-[15px] font-bold tracking-[0.12em] hover:bg-[#B82020] transition-all flex items-center justify-center gap-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"><StarIcon className="w-4 h-4 inline mr-1" /> GENERATE IDEAS</button>
 </div>
 </div>
 </section>
 </ScrollReveal>

  <section className="max-w-[130rem] mx-auto px-6 lg:px-12 pb-24">
    <div className="text-center mb-10">
      <span className="text-[11px] font-bold tracking-[0.25em] uppercase text-[#DF3131] block mb-2">Proof</span>
      <h2 className="font-heading font-black text-[1.5rem] sm:text-[2rem] tracking-[0.08em] uppercase text-[#333] dark:text-white">Case Studies</h2>
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {CASE_STUDIES.map((c) => (
        <Link key={c.slug} href={c.url ?? `/designs/${c.slug}`} {...(c.url ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className="group relative overflow-hidden rounded-xl border border-[#E2E2E2] dark:border-[#444] p-7 min-h-[190px] flex flex-col items-center justify-between text-center transition-all duration-500 hover:-translate-y-1.5 hover:shadow-2xl"
          style={{ background: `linear-gradient(135deg, ${c.accent}14, transparent 60%)` }}>
          <span className="pointer-events-none absolute -right-12 -top-12 w-44 h-44 rounded-full opacity-20 transition-all duration-700 group-hover:scale-150 group-hover:opacity-30" style={{ background: `radial-gradient(circle, ${c.accent}, transparent 70%)` }} />
          <div className="relative z-10 text-center">
            <span className="text-[11px] font-bold tracking-[0.25em] uppercase text-[color:var(--ci)] dark:text-[color:var(--ca)]" style={{ "--ci": (c as { ink?: string }).ink || c.accent, "--ca": c.accent } as React.CSSProperties}>{c.tag}</span>
            <h3 className="font-heading font-black text-[1.35rem] sm:text-[1.6rem] tracking-[0.02em] text-[#333] dark:text-white mt-2 leading-tight text-center">{c.name}</h3>
            <p className="text-[14px] text-[#666] dark:text-white/60 mt-2 max-w-md leading-relaxed mx-auto text-center">{c.blurb}</p>
          </div>
          <div className="relative z-10 flex flex-col items-center justify-center gap-2 mt-6 text-center">
            <span className="font-heading font-black text-[1.15rem] xl:text-[1.35rem] leading-none text-[color:var(--ci)] dark:text-[color:var(--ca)]" style={{ "--ci": (c as { ink?: string }).ink || c.accent, "--ca": c.accent } as React.CSSProperties}>{c.stat}</span>
            <span className="inline-flex items-center justify-center gap-2 text-[12px] font-bold tracking-[0.12em] uppercase text-[#333] dark:text-white transition-all">
              {c.url ? "Visit" : "Read"} <FiArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </span>
          </div>
          <span className="absolute bottom-0 left-0 h-1 w-0 group-hover:w-full transition-all duration-500" style={{ background: c.accent }} />
        </Link>
      ))}
    </div>
  </section>

 {lbSrc && <SimpleLightbox src={lbSrc} onClose={() => setLbSrc(null)} />}
 <QuickViewModal product={selectedMerchProduct} onClose={() => setSelectedMerchProduct(null)} />
 </main>
 </PageLoadGate>
 );
}
