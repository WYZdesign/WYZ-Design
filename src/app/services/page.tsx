"use client";
import HeroDots from "@/components/HeroDots";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import StrategyWizard from "@/components/StrategyWizard";
import ScrollReveal from "@/components/ScrollReveal";
import EnhancedMarquee from "@/components/EnhancedMarquee";
import TextSplit from "@/components/TextSplit";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import PlansPage from "@/app/plans/page";
import WebDesignPage, { FlipCard } from "@/app/web-design/page";
import ServiceForm from "@/components/ServiceForm";
import PageLoadGate from "@/components/PageLoadGate";

const CATEGORIES = ["All Services", "Branding Design", "Photography", "Videography", "Consultation", "Web Design"];

const ALL_SERVICES_RAW = [
 { cat: "Photography", name: "Photoshoot", price: "$100", dur: "1 HR", desc: "Capture authentic moments with sleek, professional photography.", img: "/images/services/Photography.webp", bookLink: "/booking-calendar/photoshoot" },
  { cat: "Photography", name: "Photo Retouching", price: "from $5", dur: "PER PHOTO", desc: "Individual retouches $5 each. Basic edits across the whole album are free.", img: "/images/services/Photo Retouching.jpg", bookLink: "/booking" },
 { cat: "Photography", name: "Event Photography", price: "$200", dur: "3 HR", desc: "Expertly capturing every moment, from public showcases to private events.", img: "/images/services/Event Photography.jpg", bookLink: "/booking-calendar/event-photography" },
 { cat: "Photography", name: "Product Photography", price: "$120", dur: "2 HR", desc: "Professional product photography with clean backgrounds and multiple angles.", img: "/images/photography-categories/Products.jpg", bookLink: "/booking" },
 { cat: "Photography", name: "Headshot Session", price: "$100", dur: "1 HR", desc: "Professional headshots for profiles, portfolios, and casting calls.", img: "/images/services/Photography.webp", bookLink: "/booking-calendar/photoshoot" },
 { cat: "Photography", name: "Behind the Scenes", price: "$150", dur: "2 HR", desc: "Document your creative process with candid behind-the-scenes content.", img: "/images/photography-categories/URBEX.jpg", bookLink: "/booking" },
  { cat: "Branding Design", name: "Graphic Design", price: "$150", dur: "3 HR", desc: "Bring your vision to life with graphic design that hits.", img: "/images/services/Graphic Design.jpg", bookLink: "/booking" },
 { cat: "Branding Design", name: "Logo Design", price: "$100", dur: "3 HR", desc: "Custom logos designed to represent who you are.", img: "/images/services/Logo Design.jpg", bookLink: "/booking" },
 { cat: "Branding Design", name: "Brand Identity Package", price: "$300", dur: "6 HR", desc: "Complete brand identity system with logo, color palette, typography, and brand guidelines.", img: "/images/services/Graphic Design.jpg", bookLink: "/booking" },
 { cat: "Branding Design", name: "Social Media Kit", price: "$200", dur: "4 HR", desc: "Cohesive social media templates and brand assets for consistent posting.", img: "/images/services/Graphic Design.jpg", bookLink: "/booking" },
 { cat: "Branding Design", name: "Business Card Design", price: "$75", dur: "1 HR", desc: "Custom business cards that leave a lasting impression.", img: "/images/services/Logo Design.jpg", bookLink: "/booking" },
 { cat: "Branding Design", name: "Flyer Design", price: "$75", dur: "1 HR", desc: "Eye-catching flyers for events, promotions, and marketing campaigns.", img: "/images/services/Graphic Design.jpg", bookLink: "/booking" },
 { cat: "Videography", name: "Video Shoot", price: "$200", dur: "3 HR", desc: "Make an unforgettable impression with our visual storytelling and professional video production.", img: "/images/services/Video Shoot.jpg", bookLink: "/booking" },
 { cat: "Videography", name: "Video Editing", price: "$200", dur: "4 HR", desc: "Premium video editing with the latest software to bring your footage to life.", img: "/images/services/Video Editing.jpg", bookLink: "/booking" },
 { cat: "Videography", name: "Motion Graphics", price: "$150", dur: "2 HR", desc: "Custom animated graphics and motion design for your promotional videos.", img: "/images/services/Video Editing.jpg", bookLink: "/booking" },
 { cat: "Videography", name: "Music Video Production", price: "$500", dur: "FLAT", desc: "Full music video production from concept to final cut. Flat rate: $250 shoot, $250 edit.", img: "/images/services/Video Shoot.jpg", bookLink: "/booking" },
 { cat: "Videography", name: "Short Form Content", price: "$100", dur: "1 HR", desc: "Reels, TikToks, and shorts edited for maximum engagement.", img: "/images/services/Video Editing.jpg", bookLink: "/booking" },
 // 2026-10-10 (Claude, board K7): added so Videography/Consultation/Web
 // Design each reach 6 items, matching Photography and Branding Design
 // (both already 6) for an even category grid.
 { cat: "Videography", name: "Event Recap Video", price: "$250", dur: "4 HR", desc: "Highlight-reel recap video for your event, show, or activation, shot and edited for fast turnaround.", img: "/images/services/Video Shoot.jpg", bookLink: "/booking" },
 { cat: "Consultation", name: "Creative Consultation", price: "Free", dur: "30 MIN", desc: "Get a clear game plan for your brand in a free, no-pressure session.", img: "/images/services/Creative Consultation.avif", bookLink: "/booking" },
 { cat: "Consultation", name: "Logo Consultation", price: "$50", dur: "2 HR", desc: "Creating captivating logos through in-depth research and collaborative brainstorming.", img: "/images/services/Logo Consultation.jpg", bookLink: "/booking" },
 { cat: "Consultation", name: "Marketing Consultation", price: "$50", dur: "1 HR", desc: "Straightforward marketing advice to help more people find your brand.", img: "/images/services/Marketing Consultation.jpg", bookLink: "/booking" },
 { cat: "Consultation", name: "Brand Strategy Session", price: "$75", dur: "2 HR", desc: "Deep dive into your brand positioning, audience, and growth roadmap.", img: "/images/services/Creative Consultation.avif", bookLink: "/booking" },
 { cat: "Consultation", name: "Content Planning", price: "$50", dur: "1 HR", desc: "Strategic content calendar and posting plan tailored to your audience.", img: "/images/services/Marketing Consultation.jpg", bookLink: "/booking" },
 { cat: "Consultation", name: "Launch Strategy Session", price: "$75", dur: "2 HR", desc: "Plan a product, event, or brand launch from timeline to rollout, start to finish.", img: "/images/services/Creative Consultation.avif", bookLink: "/booking" },
 { cat: "Web Design", name: "Website Design", price: "$500", dur: "3 HR", desc: "Professional website design and organization to help your business thrive online.", img: "/images/services/Website Design.jpg", bookLink: "/booking" },
 { cat: "Web Design", name: "SEO Audit", price: "$50", dur: "1 HR", desc: "In-depth website audit for a targeted growth strategy and improved search visibility.", img: "/images/services/SEO.jpg", bookLink: "/booking" },
 { cat: "Web Design", name: "Landing Page", price: "$250", dur: "2 HR", desc: "High-converting single-page website for campaigns and product launches.", img: "/images/services/Website Design.jpg", bookLink: "/booking" },
 { cat: "Web Design", name: "E-Commerce Setup", price: "$400", dur: "4 HR", desc: "Full online store setup with product listings, payments, and shipping.", img: "/images/services/Website Design.jpg", bookLink: "/booking" },
 { cat: "Web Design", name: "Website Redesign", price: "$350", dur: "3 HR", desc: "Modernize your existing site with fresh design and improved performance.", img: "/images/services/SEO.jpg", bookLink: "/booking" },
 { cat: "Web Design", name: "Website Maintenance", price: "$75", dur: "1 HR", desc: "Monthly updates, content changes, and performance checks so your site stays current.", img: "/images/services/SEO.jpg", bookLink: "/booking" },
];

function ServiceCard({ service }: { service: typeof ALL_SERVICES_RAW[0] }) {
 const [flipped, setFlipped] = useState(false);
 const canHover = useRef(false);
 // 2026-10-10 (Claude, full-site audit): a tap on a touch device fires
 // focus then click in the same interaction. onFocus used to unconditionally
 // flip true and onClick unconditionally toggled, so the toggle immediately
 // cancelled the flip the focus had just set -- the card never visibly
 // flipped on the first tap (this is the "STARTER card doesn't flip on tap"
 // behavior). justFocusedRef lets onClick skip its toggle when it's the
 // same interaction that just focused the card, so one tap flips to the
 // back and a second tap (no intervening focus event) flips it back.
 const justFocusedRef = useRef(false);
 useEffect(() => { canHover.current = window.matchMedia("(hover: hover)").matches; }, []);

 return (
<div
className="group relative cursor-pointer"
style={{ perspective: "2200px" }}
tabIndex={0}
onFocus={() => { justFocusedRef.current = true; setFlipped(true); }}
onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setFlipped(false); }}
onMouseEnter={() => { if (canHover.current) setFlipped(true); }}
onMouseLeave={() => { if (canHover.current) setFlipped(false); }}
onClick={() => {
  if (justFocusedRef.current) { justFocusedRef.current = false; return; }
  setFlipped(f => !f);
}}
>
  <div className="relative w-full" style={{ minHeight: "clamp(460px, 58vw, 540px)", transformStyle: "preserve-3d", WebkitTransformStyle: "preserve-3d" } as React.CSSProperties}>
 {/* Front - full image + 60% overlay + title.
     2026-10-10 (Claude, full-site audit, board K5): this wrapper had no
     transform-style:preserve-3d at all, so the front/back faces' opposing
     rotateY transforms were flattened into the parent's 2D plane instead of
     staying in their own 3D space -- on mobile Safari this breaks backface
     culling and the front face's text renders bleeding through the back
     face (and vice versa) mid-flip and at rest. Also added the
     -webkit-prefixed versions of transform-style/backface-visibility, which
     iOS Safari requires in addition to the unprefixed property for the
     hidden face to actually stay hidden. */}
 <div
    className="absolute inset-0 transition-all duration-700 ease-in-out"
    style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", transform: flipped ? "rotateY(-180deg)" : "rotateY(0deg)" } as React.CSSProperties}
  >
   <div className="relative w-full h-full overflow-hidden border border-[#E2E2E2] dark:border-[#444] hover:border-[#DF3131] transition-all duration-300 shadow-sm hover:shadow-xl hover:shadow-[#DF3131]/10">
   <Image src={service.img} alt={service.name} fill sizes="(max-width:640px) 50vw, (max-width:768px) 33vw, 25vw" className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-700" />
  <div className="absolute inset-0 bg-black/80" />
  <div className="absolute inset-0 flex items-center justify-center z-10">
  <h3 className="font-heading font-black text-white text-[clamp(1.35rem,6.2vw,2.5rem)] sm:text-[clamp(1.5rem,6.5vw,2.75rem)] md:text-[clamp(2rem,7vw,3.25rem)] tracking-[0.06em] text-center drop-shadow-lg px-4">{service.name}</h3>
  </div>
 </div>
 </div>

 {/* Back - info, details, price, button (centered) */}
 <div
    className="absolute inset-0 transition-all duration-700 ease-in-out"
    style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", transform: flipped ? "rotateY(0deg)" : "rotateY(180deg)" } as React.CSSProperties}
  >
<div className="w-full h-full bg-[#DF3131] text-white p-5 sm:p-6 flex flex-col items-center justify-center gap-4 overflow-y-auto relative">
  <div className="absolute inset-0 opacity-10">
   <Image src={service.img} alt={service.name} fill sizes="(max-width:1024px) 100vw, 33vw" className="w-full h-full object-cover" />
   </div>
   <div className="relative z-10 text-center flex flex-col items-center justify-center w-full">
 <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-white mb-2 block">{service.cat}</span>
 <h3 className="font-heading font-black text-white text-[clamp(1.35rem,6.2vw,2.5rem)] sm:text-[clamp(1.5rem,6.5vw,2.75rem)] md:text-[clamp(2rem,7vw,3.25rem)] tracking-[0.03em] mb-3">{service.name}</h3>
 <p className="text-white text-[15px] leading-relaxed mb-5 max-w-xs">{service.desc}</p>
 <div className="flex flex-col items-center justify-center gap-0">
 <span className="text-[46px] sm:text-[52px] font-black leading-none">{service.price}</span>
 <span className="text-white text-[15px] mt-1">· {service.dur}</span>
 </div>
 </div>
 <div className="relative z-10 flex gap-2 w-full max-w-xs shrink-0">
<Link href={service.bookLink} className="flex-1 text-center py-3 bg-white text-[#111] text-[clamp(0.875rem,6vw,1rem)] font-bold tracking-[0.08em] hover:bg-[#DF3131] hover:text-white transition-all" onClick={(e) => e.stopPropagation()}>
  BOOK NOW
</Link>
  <Link href="#plans" className="flex-1 text-center py-3 border-2 border-white text-white text-[clamp(0.875rem,6vw,1rem)] font-bold tracking-[0.08em] hover:bg-white hover:text-[#DF3131] transition-all" onClick={(e) => e.stopPropagation()}>
  VIEW PLANS
</Link>
 </div>
 </div>
 </div>
 </div>
 </div>
 );
}

 export default function ServicesPage() {
  const [active, setActive] = useState("All Services");

  const filtered = active === "All Services" ? ALL_SERVICES_RAW : ALL_SERVICES_RAW.filter(s => s.cat === active);

return (
  <PageLoadGate label="Loading services">
  <main className="pb-12 bg-white dark:bg-[#1C1C1E]">
  {/* Structured data for this route now lives in layout.tsx, merged with
      the offer catalog that used to be duplicated here as a second,
      conflicting Service schema for the same URL. */}

{/* ── Hero: Split Layout ── */}
  <ScrollReveal animation="fadeIn" duration={1.2}>
   <section className="relative -mt-20 lg:-mt-24 pt-20 lg:pt-24 min-h-screen overflow-hidden hero-banner">
      <HeroDots variant={1} />
   {/* Desktop: split grid */}
   <div className="hidden md:grid md:grid-cols-2 absolute inset-0">
   <div className="relative h-full overflow-hidden">
    <Image src="/images/wix-extracted/services/category-cards/services_category-cards_03_w_1000,h_557,fp_0.50_0.50,q_85,usm_0.66_1.00_0.01,enc_auto.jpg" alt="WYZ Design creative services" fill sizes="(max-width: 768px) 100vw, 50vw" className="w-full h-full object-cover" priority />
    <div className="absolute inset-0 bg-black/20" />
   </div>
   <div className="relative flex items-center justify-center px-4 sm:px-10 lg:px-16 py-16 lg:py-0 pt-32 lg:pt-40 overflow-hidden">
    <div className="absolute inset-0 hero-grad-services z-0" />
    <div className="absolute inset-0 bg-black/20 z-[1]" />
    <div className="relative z-10 text-center max-w-xl mx-auto flex flex-col items-center justify-center h-full">
    <h1 className="wz-stack text-[clamp(1.5rem,6.5vw,2.5rem)] sm:text-[clamp(2rem,6.5vw,3rem)] md:text-[clamp(2.5rem,7vw,3.5rem)] lg:text-[clamp(3rem,8vw,4rem)] font-heading font-black text-white tracking-[0.12em] mb-4 sm:mb-8" style={{ lineHeight: 0.9 }}>
    <TextSplit stagger={0.03} direction="up">CREATIVE</TextSplit><br />
    <span className="text-[#DF3131]"><TextSplit stagger={0.03} direction="up">SERVICES</TextSplit></span>
    </h1>
    <p className="text-white/70 text-[16px] sm:text-base leading-relaxed mb-6 max-w-sm mx-auto">
    From photography to web design, we handle the full creative process to make your brand stand out.
    </p>
    <Link href="#plans"
    className="inline-block bg-[#DF3131] text-white px-6 sm:px-8 py-3 sm:py-4 font-heading font-bold tracking-[0.15em] uppercase text-[12px] sm:text-sm text-center hover:bg-[#B82020] transition-all mt-4 sm:mt-6">
    VIEW PLANS
    </Link>
    </div>
   </div>
   </div>
   {/* Mobile: merged hero */}
   <div className="md:hidden absolute inset-0 flex flex-col items-center justify-center text-center">
   <div className="absolute inset-0 z-0">
    <video src="/videos/hero-banners/photography.mp4" poster="/images/hero-photography.jpg" autoPlay muted loop playsInline preload="metadata" className="absolute inset-0 w-full h-full object-cover" />
    <div className="absolute inset-0 bg-black/65 z-[1]" />
   </div>
    <div className="relative z-10 max-w-lg mx-auto px-6 sm:px-10 py-16 sm:py-20 pt-32 lg:pt-40 flex flex-col items-center justify-center h-full">
    <h1 className="text-[2rem] sm:text-[2.5rem] font-heading font-black text-white tracking-[0.12em] mb-4 sm:mb-8" style={{ lineHeight: 0.9 }}>
    <TextSplit stagger={0.03} direction="up">CREATIVE</TextSplit><br />
    <span className="text-[#DF3131]"><TextSplit stagger={0.03} direction="up">SERVICES</TextSplit></span>
    </h1>
    <p className="text-white/70 text-[16px] sm:text-base leading-relaxed mb-6 max-w-sm mx-auto">
    From photography to web design, we handle the full creative process to make your brand stand out.
    </p>
    <Link href="#plans"
    className="inline-block bg-[#DF3131] text-white px-6 sm:px-8 py-3 sm:py-4 font-heading font-bold tracking-[0.15em] uppercase text-[12px] sm:text-sm text-center hover:bg-[#B82020] transition-all mt-4 sm:mt-6">
    VIEW PLANS
    </Link>
   </div>
   </div>
   </section>
   </ScrollReveal>

{/* WHY WYZ DESIGN — concrete differentiators (2026-12-22) */}
  <section className="bg-white dark:bg-[#1C1C1E] border-b border-[#E2E2E2] dark:border-white/10">
    <div className="max-w-[130rem] mx-auto px-6 lg:px-12 py-8 sm:py-10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6 text-center">
      {[
        ["Same-Day RAW", "RAW files delivered the same day, always."],
        ["72-Hour Album", "Fully edited album within 72 hours."],
        ["Whole Album", "You keep the entire album + project files on request."],
        ["$5 Retouches", "Retouches $5 each, basic edits across the album free."],
        ["Free Studio Access", "In-studio work comes with free FD Photo Studio access."],
      ].map(([title, sub]) => (
        <div key={title}>
          <p className="font-heading font-black tracking-[0.1em] uppercase text-[13px] sm:text-[14px] text-[#DF3131] mb-1">{title}</p>
          <p className="text-[12px] sm:text-[13px] leading-snug text-[#666] dark:text-white/60">{sub}</p>
        </div>
      ))}
    </div>
    <div className="max-w-[130rem] mx-auto px-6 lg:px-12 pb-6 -mt-2 text-center">
      <p className="text-[12px] sm:text-[13px] text-[#555] dark:text-white/65">
        New clients: first shoot 50% off with code FIRSTSHOOT50.{" "}
        <Link href="/booking?promo=FIRSTSHOOT50" className="text-[#DF3131] font-bold underline underline-offset-2">
          Book your first session
        </Link>
      </p>
    </div>
  </section>

  {/* SERVICES MARQUEE */}
  <section className="py-3 sm:py-6">
  <EnhancedMarquee speed="semislow" pauseOnHover gradientFade className="bg-white dark:bg-[#1C1C1E]">
    {(["PHOTOSHOOTS","RETOUCHING","GRAPHIC DESIGN","LOGOS","VIDEO","WEBSITES","SEO","CONSULTATION"] as const).map((word, i) => {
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

 <div className="max-w-[130rem] mx-auto px-6 lg:px-12 pt-12">

 {/* ── Category Tabs - pill-style with indicator ── */}
 <ScrollReveal animation="fadeUp" delay={0.1}>
<div className="flex justify-center gap-3 overflow-x-auto pb-4 scrollbar-hide mb-10 -mx-6 px-6">
  {CATEGORIES.map(cat => {
  const isActive = active === cat;
  return (
    <button key={cat} onClick={() => setActive(cat)}
    className={`relative px-5 py-2.5 text-[12px] font-bold tracking-[0.1em] uppercase rounded-full transition-all duration-300 shrink-0 whitespace-nowrap ${
    isActive
    ? "bg-[#DF3131] text-white shadow-lg shadow-[#DF3131]/30 scale-105"
      : "bg-white dark:bg-[#252528] text-[#666] dark:text-[#e0e0e0] border border-[#E2E2E2] dark:border-[#444] hover:border-[#DF3131] hover:text-[#DF3131] hover:scale-[1.02]"
    }`}>
    {cat}
    </button>
  );
  })}
  </div>
 </ScrollReveal>

 {/* ── Service Count ── */}
 <div className="mb-4 text-center">
  <span className="text-[16px] text-[#666] dark:text-[#b0b0b0] tracking-wider">{filtered.length} SERVICE{filtered.length !== 1 ? "S" : ""} AVAILABLE</span>
 </div>

  {/* ── Service Grid - flip cards ── */}
  <ScrollReveal animation="fadeUp" delay={0.15}>
  <ErrorBoundary fallback={
    <div className="text-center py-16 col-span-full">
      <p className="text-[#666]">Services temporarily unavailable. Please try again later.</p>
    </div>
  }>
  {active === "All Services" ? (
    <div className="space-y-12 mb-6">
      {CATEGORIES.filter(c => c !== "All Services").map((cat) => {
        const group = ALL_SERVICES_RAW.filter(s => s.cat === cat);
        const min = Math.min(...group.map(s => { const n = parseFloat(String(s.price).replace(/[^0-9.]/g, "")); return isFinite(n) && n > 0 ? n : Infinity; }));
        return (
        <div key={cat} className="text-center">
          <h2 className="font-heading font-black text-[1.4rem] sm:text-[1.8rem] tracking-[0.08em] uppercase text-[#333] dark:text-white mb-2 text-center">{cat}</h2>
          <p className="text-[#DF3131] font-bold tracking-[0.06em] text-[14px] mb-5 text-center">{isFinite(min) ? `From $${min}` : "Free consult available"}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
            {group.map((s) => (
              <ServiceCard key={s.name} service={s} />
            ))}
          </div>
        </div>
        );
      })}
    </div>
  ) : filtered.length === 0 ? (
    <p className="py-16 text-center text-[15px] text-[#666] dark:text-[#b0b0b0]">No services in this category yet. Pick All Services to see everything.</p>
  ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4 sm:gap-5 lg:gap-6 lg:mb-6">
      {filtered.map((s) => (
        <ServiceCard key={s.name} service={s} />
      ))}
    </div>
  )}
  </ErrorBoundary>
  </ScrollReveal>

 {/* ── Website Pricing (relocated 2026-12-22 next to the service grid instead of
     a full scroll-length later inside the merged Web Design section, per
     visual/UX audit board #73) ── */}
 <ScrollReveal animation="fadeUp">
  <section className="section-gap bg-white dark:bg-[#1C1C1E]">
    <div className="max-w-[115rem] mx-auto px-6 lg:px-12">
      <div className="text-center mb-14">
        <span className="text-[11px] font-bold tracking-[0.25em] uppercase text-[#DF3131] block mb-2">PRICING</span>
        <h2 className="text-[1.5rem] sm:text-[1.75rem] md:text-[2rem] lg:text-[2.5rem] font-heading font-black tracking-[0.08em] uppercase text-[#333] dark:text-[#e0e0e0] mb-4">WEBSITE PRICES</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-7xl mx-auto" style={{ perspective: "2200px" }}>
        {[
          { name: "Starter", price: "$499", features: ["1-page landing", "Mobile responsive", "Contact form", "Basic SEO", "7-day delivery"], accent: false, img: "/images/web-design/site_1.jpg" },
          { name: "Business", price: "$1,299", features: ["Up to 5 pages", "Custom design", "CMS integration", "Advanced SEO", "Analytics setup", "14-day delivery"], accent: true, img: "/images/web-design/site_2.jpg" },
          { name: "E-Commerce", price: "$2,499", features: ["Unlimited products", "Payment processing", "Inventory management", "Custom checkout", "Full SEO suite", "30-day delivery"], accent: false, img: "/images/web-design/site_3.jpg" },
        ].map((plan) => (
          <FlipCard key={plan.name} plan={plan} />
        ))}
      </div>
      <div className="text-center mt-10">
        <p className="text-[13px] sm:text-[14px] text-[#666] dark:text-white/65 mb-3">
          Need branding, web, AI setup, or full campaign instead of just a site?
        </p>
        <Link
          href="/packages"
          className="inline-block bg-[#333] dark:bg-white text-white dark:text-[#111] px-6 py-3 font-heading font-bold tracking-[0.12em] uppercase text-[12px] hover:bg-[#DF3131] dark:hover:bg-[#DF3131] dark:hover:text-white transition-colors"
        >
          View Packages
        </Link>
      </div>
    </div>
  </section>
 </ScrollReveal>

 {/* ── Strategy Wizard ── */}
 <ScrollReveal animation="fadeUp" delay={0.1}>
 <StrategyWizard />
 </ScrollReveal>
 </div>
       {/* merged from /plans: restores the #plans anchor the services page's own
           VIEW PLANS links and the footer/nav deep links depend on, plus the
           subscription tiers that are the pricing canon for this page. */}
      <PlansPage />
      {/* merged from /web-design: owner confirmed Web Design content stays. */}
      <WebDesignPage embedded />
      <ServiceForm
        services={ALL_SERVICES_RAW.map((s) => s.name)}
        formType="booking"
        title="Book a Service"
        subtitle="Pick what you need, a shoot, a design project, or a website, and tell us the details. We will come back with a plan and a price."
        submitLabel="REQUEST A BOOKING"
      />
</main>
  </PageLoadGate>
 );
}
