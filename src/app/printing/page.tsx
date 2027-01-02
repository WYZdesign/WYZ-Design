"use client";
import ServiceForm from "@/components/ServiceForm";
import HeroDots from "@/components/HeroDots";

import { useState } from "react";
import toast from "react-hot-toast";
import Link from "next/link";
import Image from "next/image";
import { optimizedImageUrl } from "@/lib/optimized-image";
import { VideoSources } from "@/lib/video-sources";
import ScrollReveal from "@/components/ScrollReveal";
import ParallaxVideo from "@/components/ParallaxVideo";
import { useIsDesktopViewport } from "@/lib/utils";

import EnhancedMarquee from "@/components/EnhancedMarquee";
import SuccessBurst from "@/components/SuccessBurst";
import { useZeal } from "@/components/ZealProvider";

import { PAPER_TYPES, STICKER_TYPES } from "./_components/print-data";
import PaperAccordion from "./_components/PaperAccordion";
import StickerCard from "./_components/StickerCard";
import FlipCardInline from "./_components/FlipCardInline";
import PageLoadGate from "@/components/PageLoadGate";
export default function PrintingPage() {
 const { earn } = useZeal();
  const [quoteSubmitted, setQuoteSubmitted] = useState(false);
  const [quoteSubmitting, setQuoteSubmitting] = useState(false);
  // 2026-12-20 (Claude): the hero below used to render a desktop video
  // (ParallaxVideo) AND a separate mobile video of the same file at the
  // same time -- `hidden lg:grid` / `lg:hidden` only controls which one is
  // *visible*, not which one downloads, so both autoplayed and buffered on
  // every load regardless of screen size (confirmed live: both readyState
  // 4, both playing). printing.mp4 is ~2.4MB, so that's ~2.4MB of wasted
  // transfer on every single page load. Only mount the real <video> for
  // whichever side actually matches the current viewport; the other side
  // shows the same poster image it would show anyway as the video is
  // starting up, so there's no layout flash, just one less duplicate video.
  const isDesktop = useIsDesktopViewport(1024);

 return (
 <>
  <PageLoadGate label="Loading printing">
  <main className="min-h-screen bg-white dark:bg-[#1C1C1E] pb-20">
{/* ── Hero: Split (desktop video/text, mobile merged) ── */}
  <ScrollReveal animation="fadeUp">
  <section className="relative -mt-20 lg:-mt-24 pt-20 lg:pt-24 min-h-screen overflow-hidden hero-banner">
      <HeroDots variant={4} />
  {/* Desktop: split grid. absolute inset-0 (not lg:h-full) so this sizes against the
      hero section's actual rendered height even though that height comes from
      min-h-screen rather than an explicit height - a plain height:100% can't resolve
      against a min-height-only ancestor and collapses to content height instead,
      which was leaving a large gap before the marquee below. */}
  <div className="hidden lg:grid lg:grid-cols-2 absolute inset-0">
<div className="relative h-full">
     {isDesktop === true ? (
       <ParallaxVideo src="/videos/hero-banners/printing.mp4" speed={0.3} opacity={0.8} overlayOpacity={0} playbackRate={0.7}
           poster="/images/hero-printing.jpg" />
     ) : (
       // Shown while isDesktop is still null (not yet determined -- SSR and
       // the first client render) as well as when it's confirmed false, so
       // this side never mounts a real <video> until it's actually desktop.
       <Image src="/images/hero-printing.jpg" alt="" fill sizes="50vw" className="object-cover" style={{ opacity: 0.8 }} />
     )}
     {/* Wall of posters overlay - subtle poster wall texture */}
     <div className="absolute inset-0 [background-image:linear-gradient(135deg,rgba(255,255,255,0.03)_0%,transparent_50%),linear-gradient(45deg,rgba(255,255,255,0.02)_0%,transparent_50%),linear-gradient(225deg,rgba(255,255,255,0.04)_0%,transparent_50%)] [background-size:200px_200px] [background-position:0_0,100px_100px,200px_0] [mask-image:linear-gradient(to_bottom,rgba(0,0,0,1)_70%,transparent)]" />
    </div>
   <div className="relative overflow-hidden flex flex-col items-center justify-center text-center px-4 sm:px-10 lg:px-16 py-12 lg:pt-32 lg:pb-16">
    <div className="absolute inset-0 hero-grad-print z-0" />
    <div className="absolute inset-0 bg-black/30 z-[1]" />
    <div className="relative z-10 flex flex-col items-center justify-center h-full">
    <h1 className="wz-stack text-[2rem] sm:text-[2.5rem] md:text-[3rem] lg:text-[4rem] font-heading font-black tracking-[0.15em] uppercase text-white text-center mb-3 sm:mb-6">DIGITAL PRINTING</h1>
    <p className="text-white/70 text-[16px] sm:text-lg mb-6 max-w-sm text-center">Print your photos, flyers, posters, and stickers in LA. Prices run about 10% under standard industry rates.</p>
    <Link href="/booking?service=custom-printing" className="inline-block px-6 sm:px-8 py-3 sm:py-4 bg-[#DF3131] text-white font-heading font-bold tracking-[0.15em] uppercase text-[12px] sm:text-sm text-center hover:bg-[#B82020] transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-[#DF3131]/30 mb-4">
    GET A QUOTE
    </Link>
    </div>
   </div>
  </div>
  {/* Mobile: merged hero */}
  <div className="lg:hidden absolute inset-0 flex flex-col items-center justify-center text-center">
   <div className="absolute inset-0 z-0">
    {isDesktop === false ? (
      <video poster={optimizedImageUrl("/images/hero-printing.jpg", 1200)} autoPlay muted loop playsInline preload="metadata" className="absolute inset-0 w-full h-full object-cover"><VideoSources src="/videos/hero-banners/printing.mp4" /></video>
    ) : (
      // Shown while isDesktop is still null (not yet determined) as well as
      // when it's confirmed true, so this side never mounts a real <video>
      // on an actual desktop visitor, not even for the first frame.
      <Image src="/images/hero-printing.jpg" alt="" fill sizes="100vw" className="object-cover" />
    )}
    <div className="absolute inset-0 bg-black/65 z-[1]" />
   </div>
    <div className="relative z-10 max-w-lg mx-auto px-6 sm:px-10 py-16 sm:py-20 pt-32 lg:pt-40 flex flex-col items-center justify-center h-full">
    <div className="text-[2rem] sm:text-[2.5rem] font-heading font-black tracking-[0.15em] uppercase text-white text-center mb-4 sm:mb-6">DIGITAL PRINTING</div>
    <p className="text-white/70 text-[16px] sm:text-lg mb-6 max-w-sm text-center">Print your photos, flyers, posters, and stickers in LA. Prices run about 10% under standard industry rates.</p>
    <Link href="/booking?service=custom-printing" className="inline-block px-6 sm:px-8 py-3 sm:py-4 bg-[#DF3131] text-white font-heading font-bold tracking-[0.15em] uppercase text-[12px] sm:text-sm text-center hover:bg-[#B82020] transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-[#DF3131]/30 mb-4">
    GET A QUOTE
    </Link>
   </div>
  </div>
  </section>
  </ScrollReveal>

{/* ═══ PRINTING MARQUEE ═══ */}
  <section className="py-3 sm:py-6">
  <EnhancedMarquee speed="semislow" pauseOnHover className="bg-white dark:bg-[#1C1C1E]">
    {(["FLYERS","POSTERS","BUSINESS CARDS","STICKERS","BANNERS","PHOTO PRINTS"] as const).map((word, i) => {
      const M = ["text-[#DF3131]", "text-[#111] dark:text-white", "marquee-outline", "text-[#6E6E6E] dark:text-[#666]"];
      return (
        <span key={i} className="inline-flex items-center">
          <span className={`inline-flex items-center text-[1.25rem] sm:text-[1.75rem] font-heading font-black tracking-[0.08em] uppercase px-4 sm:px-6 ${M[(i + 2) % 4]}`}>{word}</span>
          <span className="inline-flex items-center text-[1.25rem] sm:text-[1.75rem] font-heading font-black tracking-[0.08em] uppercase px-4 sm:px-6 opacity-50 text-[#111] dark:text-white">&bull;</span>
        </span>
      );
    })}
  </EnhancedMarquee>
  </section>

 <div className="max-w-[115rem] mx-auto px-6 lg:px-12">

 {/* ── Paper Types - Accordion ── */}
 <ScrollReveal animation="fadeUp" delay={0.1}>
 <div className="py-12">
  <h2 className="text-[2rem] sm:text-[2.5rem] md:text-[3rem] lg:text-[4rem] font-heading font-black tracking-[0.15em] uppercase text-center text-[#333] dark:text-[#e0e0e0] mb-4">PHOTO PAPER TYPES</h2>
  <p className="text-center text-[#666] dark:text-[#b0b0b0] text-[16px] tracking-[0.1em] uppercase mb-8 max-w-3xl mx-auto">Four paper types. Any size, any quantity.</p>
 <div className="space-y-2 max-w-4xl mx-auto">
 {PAPER_TYPES.map((paper, i) => (
 <PaperAccordion key={paper.name} paper={paper} index={i} />
 ))}
 </div>
 </div>
 </ScrollReveal>

 {/* ── Sticker Cut Types - Interactive Cards ── */}
 <ScrollReveal animation="fadeUp" delay={0.15}>
  <div className="py-12 border-t border-[#E2E2E2] dark:border-[#444]">
  <h2 className="text-[2rem] sm:text-[2.5rem] md:text-[3rem] lg:text-[4rem] font-heading font-black tracking-[0.15em] uppercase text-center text-[#333] dark:text-[#e0e0e0] mb-4">STICKER CUT TYPES</h2>
 <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
 {STICKER_TYPES.map((s) => (
 <StickerCard key={s.name} sticker={s} />
 ))}
 </div>
 </div>
 </ScrollReveal>

  {/* ── Flip Cards: Vinyl Stickers | Prints + Posters | Buttons ── */}
  <ScrollReveal animation="fadeUp" delay={0.1}>
  <div className="py-12 border-t border-[#E2E2E2] dark:border-[#444]">
   <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-[115rem] mx-auto">

  {/* Vinyl Stickers */}
  <FlipCardInline
    title="VINYL STICKERS"
    subtitle="Prices based on size, calculated by average inches."
    img="/images/printing/vinyl-stickers.jpg"
    backTitle="VINYL STICKER PRICING"
    backContent={
      <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
        {[{ size: '2" x 2"', price: "$5", label: "Small" }, { size: '3" x 3"', price: "$8", label: "Medium" }, { size: '4" x 4"', price: "$12", label: "Large" }, { size: '5" x 5"', price: "$16", label: "XL" }].map((t) => (
          <div key={t.size} className="bg-white/10 border border-white/20 p-3 text-center">
            <p className="text-white/70 text-[11px] mb-1">{t.label} <span className="text-white/50">({t.size})</span></p>
            <p className="text-white font-black text-[18px]">{t.price}</p>
            <p className="text-white/50 text-[11px]">per sticker</p>
          </div>
        ))}
      </div>
    }
    backNote="Bulk discounts · Custom shapes · Kiss or die cut"
    backBg="bg-[#DF3131]"
    orderLink="/booking?service=custom-printing"
    orderLabel="ORDER NOW"
    orderClass="px-6 py-3 bg-white text-[#111] text-[13px] font-bold tracking-[0.08em] hover:bg-[#DF3131] hover:text-white transition-all"
  />

  {/* Prints + Posters */}
  <FlipCardInline
    title="PRINTS + POSTERS"
    subtitle="Prices based on size, calculated by average inches."
    img="/images/printing/prints-posters-spread.jpg"
    backTitle="PRINT + POSTER PRICING"
    backContent={
      <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
        {[{ size: '8.5" x 11"', price: "$15", label: "Letter" }, { size: '11" x 17"', price: "$25", label: "Tabloid" }, { size: '18" x 24"', price: "$40", label: "Medium" }, { size: '24" x 36"', price: "$55", label: "Large" }].map((t) => (
          <div key={t.size} className="bg-white/10 border border-white/20 p-3 text-center">
            <p className="text-white/70 text-[11px] mb-1">{t.label} <span className="text-white/50">({t.size})</span></p>
            <p className="text-white font-black text-[18px]">{t.price}</p>
            <p className="text-white/50 text-[11px]">per print</p>
          </div>
        ))}
      </div>
    }
    backNote="Premium paper · Bulk discounts · Frame-ready"
    backBg="bg-[#333]"
    orderLink="/booking?service=custom-printing"
    orderLabel="ORDER NOW"
    orderClass="px-6 py-3 bg-[#DF3131] text-white text-[13px] font-bold tracking-[0.08em] hover:bg-white hover:text-[#DF3131] transition-all"
  />

  {/* Buttons. Real pin-back button designs sourced from the catalog
      (G:\My Drive\Graphics\Buttons\Pin Set 1.png). */}
  <FlipCardInline
    title="BUTTONS"
    subtitle="Custom pin-back buttons for any occasion."
    img="/images/printing/pin-back-buttons.webp"
    backTitle="BUTTON PRICING"
    backContent={
      <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
        {[{ size: '1"', price: "$2" }, { size: '1.5"', price: "$3" }, { size: '2"', price: "$4" }, { size: '3"', price: "$5" }].map((t) => (
          <div key={t.size} className="bg-white/10 border border-white/20 p-3 text-center">
            <p className="text-white/70 text-[11px] mb-1">{t.size} diameter</p>
            <p className="text-white font-black text-[18px]">{t.price}</p>
            <p className="text-white/50 text-[11px]">per button</p>
          </div>
        ))}
      </div>
    }
    backNote="Custom artwork · Pin-back clutch · Bulk discounts"
    backBg="bg-[#1a1a1a]"
    orderLink="/booking?service=custom-printing"
    orderLabel="ORDER NOW"
    orderClass="px-6 py-3 bg-white text-[#1a1a1a] text-[13px] font-bold tracking-[0.08em] hover:bg-[#DF3131] hover:text-white transition-all"
  />

  </div>
  </div>
  </ScrollReveal>

  {/* ── Get A Quote ── */}
  <ScrollReveal animation="fadeUp" delay={0.15}>
  <div className="py-12 border-t border-[#E2E2E2] dark:border-[#444]">
  <h2 className="text-[2rem] sm:text-[2.5rem] md:text-[3rem] lg:text-[4rem] font-heading font-black tracking-[0.15em] uppercase text-center text-[#333] dark:text-[#e0e0e0] mb-4">GET A QUOTE</h2>
  <form onSubmit={async (e) => {
  e.preventDefault();
  if (quoteSubmitting) return;
  const fd = new FormData(e.currentTarget as HTMLFormElement);
  const data = Object.fromEntries(fd.entries());
  setQuoteSubmitting(true);
  try {
  const res = await fetch("/api/forms", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ formType: "printing-quote", data }),
  });
  const result = await res.json();
  if (!res.ok || !result.success) { toast.error(result.error || "Submission failed. Please try again."); return; }
  void earn("submit-design-brief");
  setQuoteSubmitted(true);
  } catch { toast.error("Submission failed. Please try again."); }
  finally { setQuoteSubmitting(false); }
  }} className="max-w-4xl mx-auto space-y-4 text-center">
 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
   <input name="firstName" placeholder="First name" aria-label="First name" required className="px-4 py-3 border border-[#E2E2E2] dark:border-[#555] dark:bg-[#2a2a2a] text-[#333] dark:text-[#e0e0e0] text-[14px] text-center placeholder:text-[#757575] focus:border-[#DF3131] focus:ring-2 focus:ring-[#DF3131]/20 outline-none transition-all" />
   <input name="lastName" placeholder="Last name" aria-label="Last name" className="px-4 py-3 border border-[#E2E2E2] dark:border-[#555] dark:bg-[#2a2a2a] text-[#333] dark:text-[#e0e0e0] text-[14px] text-center placeholder:text-[#757575] focus:border-[#DF3131] focus:ring-2 focus:ring-[#DF3131]/20 outline-none transition-all" />
   </div>
   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
   <input name="email" placeholder="Email *" type="email" aria-label="Email address" required className="px-4 py-3 border border-[#E2E2E2] dark:border-[#555] dark:bg-[#2a2a2a] text-[#333] dark:text-[#e0e0e0] text-[14px] text-center placeholder:text-[#757575] focus:border-[#DF3131] focus:ring-2 focus:ring-[#DF3131]/20 outline-none transition-all" />
   <input name="phone" placeholder="Phone" type="tel" aria-label="Phone number" className="px-4 py-3 border border-[#E2E2E2] dark:border-[#555] dark:bg-[#2a2a2a] text-[#333] dark:text-[#e0e0e0] text-[14px] text-center placeholder:text-[#757575] focus:border-[#DF3131] focus:ring-2 focus:ring-[#DF3131]/20 outline-none transition-all" />
   </div>
   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
   <input name="sizing" placeholder="Explain Sizing + Quantity" aria-label="Sizing and quantity details" className="px-4 py-3 border border-[#E2E2E2] dark:border-[#555] dark:bg-[#2a2a2a] text-[#333] dark:text-[#e0e0e0] text-[14px] text-center placeholder:text-[#757575] focus:border-[#DF3131] focus:ring-2 focus:ring-[#DF3131]/20 outline-none transition-all" />
   <select name="product" aria-label="Product type" className="px-4 py-3 border border-[#E2E2E2] dark:border-[#555] dark:bg-[#2a2a2a] text-[14px] text-[#666] dark:text-[#ccc] text-center focus:border-[#DF3131] outline-none">
 <option>Select a Product</option>
 <option>Business Cards</option>
 <option>Flyers & Posters</option>
 <option>Stickers & Decals</option>
 <option>Banners</option>
 <option>T-Shirts & Apparel</option>
 <option>Branded Merch</option>
 </select>
  </div>
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
   <input name="deadline" placeholder="Project Deadline" type="date" aria-label="Project deadline" className="px-4 py-3 border border-[#E2E2E2] dark:border-[#555] dark:bg-[#2a2a2a] text-[14px] text-[#666] dark:text-[#ccc] text-center focus:border-[#DF3131] outline-none" />
   <label className="flex items-center justify-center gap-2 text-[14px] text-[#666] dark:text-[#b0b0b0] text-center">
   <input name="newsletter" type="checkbox" className="accent-[#DF3131]" /> Keep me updated on new printing options and promotions.
  </label>
  </div>
   <div className="relative">
   <button type="submit" disabled={quoteSubmitting} className="w-full py-4 bg-[#333] text-white font-heading font-bold tracking-[0.15em] uppercase text-[14px] hover:bg-[#DF3131] transition-all hover:scale-[1.01] hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed">
   {quoteSubmitted ? "QUOTE REQUESTED" : quoteSubmitting ? "SUBMITTING..." : "SUBMIT"}
   </button>
   <SuccessBurst show={quoteSubmitted} />
   </div>
 </form>
 </div>
 </ScrollReveal>
 <ServiceForm
  services={["Vinyl Stickers", "Prints + Posters", "Buttons", "Business Cards", "Flyers", "Banners"]}
  formType="printing-quote"
  title="Get a Print Quote"
  subtitle="Tell us what you are printing, the size, and the quantity. We will price it out."
  submitLabel="REQUEST A QUOTE"
 />
 </div>
 </main>
 </PageLoadGate>
 </>
 );
}
