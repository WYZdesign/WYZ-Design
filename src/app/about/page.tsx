"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { optimizedImageUrl } from "@/lib/optimized-image";
import { VideoSources } from "@/lib/video-sources";
import ScrollReveal from "@/components/ScrollReveal";
import TextMaskReveal from "@/components/TextMaskReveal";
import EnhancedMarquee from "@/components/EnhancedMarquee";
import TextSplit from "@/components/TextSplit";
import AnimatedCounter from "@/components/AnimatedCounter";
import LeadMagnet from "@/components/LeadMagnet";
import { SUB_BRANDS, taglineColor } from "@/lib/brands";
import { themeColor, themeText } from "@/lib/theme-colors";
import PageLoadGate from "@/components/PageLoadGate";

import NomadicBreedPage from "@/app/nomadic-breed/page";
import DyingBreedCrewPage from "@/app/dying-breed-crew/page";
const VALUES = [
   { title: "We Do The Work Ourselves", body: "No outsourcing. No passing you around. We shoot, design, build, and deliver, every time." },
  { title: "Creativity Earns Real Money", body: "We don't work for exposure or vague promises. Real work gets real compensation. Period." },
  { title: "Fast, Never Sloppy", body: "RAW files the same day, full edited album within 72 hours. You keep the whole album plus project files on request. Retouches are $5 each, basic edits across the album are free." },
  { title: "Built by Artists, for Artists", body: "We've been in the basement shows, the DIY spaces, the early mornings. We build what we wish existed." },
];

export default function AboutPage() {
  const heroRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.5 });
  const [isHovering, setIsHovering] = useState(false);

  return (
    <PageLoadGate label="Loading about" mediaCapMs={2500}>
    <main className="pt-0">
      {/* HERO */}
      <ScrollReveal animation="fadeUp">
        <section
          ref={heroRef}
          className="relative min-h-screen bg-[#111] overflow-hidden hero-banner"
          onMouseMove={(e) => {
            const rect = heroRef.current?.getBoundingClientRect();
            if (!rect) return;
            setMousePos({
              x: (e.clientX - rect.left) / rect.width,
              y: (e.clientY - rect.top) / rect.height,
            });
          }}
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
        >
          <div className="absolute inset-0">
            <video autoPlay muted loop playsInline preload="metadata"
              poster={optimizedImageUrl("/images/hero-about.jpg", 1200)}
              className="w-full h-full object-cover opacity-25">
              <VideoSources src="/videos/hero-banners/about.mp4" />
            </video>
            <div className="absolute inset-0 bg-black/65" />
            <div
              className="absolute inset-0 z-[2] pointer-events-none"
              style={{
                opacity: isHovering ? 1 : 0,
                transition: "opacity 180ms ease-out",
                background: `radial-gradient(circle 300px at ${mousePos.x * 100}% ${mousePos.y * 100}%, rgba(var(--wyz-primary-rgb),0.2), transparent 70%)`,
              }}
            />
          </div>
          {/* Crown logo marquee - interactive mouse reveal. The mouse
              tracking used to be wired to onMouseMove on this row container
              specifically; since the text/CTA layer above it (z-20) is a
              SIBLING, not a descendant, hovering the text or a button never
              bubbled into this handler and the spotlight would stop
              responding there. It's now on the outer <section> instead, so
              every layer's mouse movement counts. All 8 rows now use the
              same "medium-slow" marquee speed (dropped the `-fast` variants
              that were mixed in) while still alternating direction by row,
              and `justify-between` spreads the 8 rows edge-to-edge across
              the full section height instead of clumping them in the
              vertical center with blank space above/below. */}
          <div
            className="absolute inset-0 z-10 flex flex-col justify-between gap-4 py-8"
          >
            {[
              "animate-marquee-left",
              "animate-marquee-right",
              "animate-marquee-left",
              "animate-marquee-right",
              "animate-marquee-left",
              "animate-marquee-right",
              "animate-marquee-left",
              "animate-marquee-right",
            ].map((dir, row) => (
              <div key={row} className="overflow-hidden py-2">
                <div className={`flex whitespace-nowrap ${dir}`}>
                  {Array.from({ length: 24 }).map((_, i) => {
                    const logoX = i / 23;
                    const logoY = row / 7;
                    const dist = Math.sqrt(
                      Math.pow(logoX - mousePos.x, 2) +
                      Math.pow(logoY - mousePos.y, 2)
                    );
                    const proximity = isHovering ? Math.max(0, 1 - dist * 1.8) : 0;
                    return (
                      <div
                        key={i}
                        className="flex-none flex items-center px-6 transition-all duration-300"
                        style={{
                          opacity: isHovering ? 0.08 + proximity * 0.92 : 0.25,
                        }}
                      >
                        <Image src="/images/wyz-crown.png" alt="WYZ Design crown logo" width={48} height={48} className="w-12 h-12 flex-none object-contain" />
                      </div>
                    );
                  })}
                </div>
              </div>
              ))}
            </div>
            {/* 60% black overlay */}
            <div className="absolute inset-0 bg-black/65 z-[15] pointer-events-none" />
            <div className="relative z-20 max-w-4xl mx-auto px-6 text-center flex items-center justify-center min-h-screen">
              <div className="w-full">
              <span className="text-[#FF6B6B] text-[11px] sm:text-[13px] font-heading font-bold tracking-[0.25em] uppercase block mb-4">About Us</span>
              <TextMaskReveal direction="up">
              <h1 className="wz-stack text-[1.75rem] sm:text-[3.5rem] lg:text-[4.5rem] font-heading font-black text-white uppercase mb-4 sm:mb-8" style={{ lineHeight: 0.9 }}>
                <span className="text-[#DF3131]"><TextSplit stagger={0.03} direction="up">BUILT </TextSplit></span><TextSplit stagger={0.03} direction="up">DIFFERENT</TextSplit>
              </h1>
              </TextMaskReveal>
<p className="text-white/70 text-[16px] sm:text-lg leading-relaxed max-w-sm mx-auto mb-6">
               WYZ Design is a creative growth studio for artists, brands, and culture. Built from scratch in Chicago. Scaling in Los Angeles.
             </p>
            </div>
          </div>
          </section>
        </ScrollReveal>

        {/* ═══ BRAND MARQUEE ═══ */}
      <section className="py-3 sm:py-6">
      <EnhancedMarquee speed="semislow" pauseOnHover className="bg-white dark:bg-[#1C1C1E]">
        {(["WILD YET ZEALOUS","DYING BREED CREW","NOMADIC BREED","CHICAGO","LOS ANGELES"] as const).map((word, i) => {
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

      {/* MISSION */}
      <ScrollReveal animation="fadeUp">
        <section className="section-gap bg-white dark:bg-[#1C1C1E]">
          <div className="max-w-5xl mx-auto px-6">
<h2 className="text-[2.07rem] sm:text-[2.53rem] lg:text-[3.105rem] font-heading font-black text-[#333] dark:text-white tracking-[0.08em] uppercase text-center mb-4">
               OUR <span className="text-[#DF3131]">MISSION</span>
</h2>
            <div className="max-w-3xl mx-auto text-center">
               <p className="text-[#666] dark:text-white/70 text-[16px] sm:text-[17px] leading-relaxed mb-6">
                  We believe every artist, brand, and creative deserves access to professional-grade design, photography, and creative strategy, no gatekeeping, no pretension, and no paying for work that looks like it came from a template.
              </p>
              <p className="text-[#666] dark:text-white/70 text-[16px] sm:text-[17px] leading-relaxed mb-6">
                  WYZ Design started in Chicago's DIY art and music scene, making flyers for friends, shooting shows in basements, and learning every part of the creative process by doing it. <span className="text-[#DF3131] font-bold">Torreé Marcel</span> built this from the ground up: 90+ events, 45+ clients, 200k+ photos, and a creative standard that doesn't drop based on who's paying.
              </p>
              <p className="text-[#666] dark:text-white/70 text-[16px] sm:text-[17px] leading-relaxed">
                  Now based in Los Angeles with free access to FD Photo Studio in DTLA for in-studio work, we help artists, brands, studios, and anyone with a creative vision turn scattered ideas into work that looks and feels like them. We don't outsource or pass you around. We do the work ourselves, start to finish.
</p>
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* FOUNDER */}
      <ScrollReveal animation="fadeUp">
        <section className="section-gap bg-[#F5F5F3] dark:bg-[#252528]">
          <div className="max-w-4xl mx-auto px-6">
            <div className="flex flex-col items-center gap-12 text-center">
              <div className="w-full max-w-md">
                <div className="relative aspect-[3/4] max-w-sm mx-auto overflow-hidden">
                    {/* 2026-12-20 (Claude): was `priority` -- this is the
                        third section on the page, well below the hero
                        video, so it's not the LCP element. */}
                    <Image src="/images/torre-marcel.jpg" alt="Torreé Marcel, creative director of WYZ Design" fill sizes="(max-width: 640px) 90vw, 384px" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#DF3131]/10 via-transparent to-transparent" />
                </div>
              </div>
              <div className="w-full">
<span className="text-[#C00000] text-[11px] sm:text-[13px] font-heading font-bold tracking-[0.25em] uppercase block mb-2">The Creative Director</span>
                 <h2 className="text-[2.3rem] sm:text-[2.875rem] lg:text-[3.68rem] font-heading font-black text-[#333] dark:text-white tracking-[0.06em] uppercase mb-4" style={{ lineHeight: 0.9 }}>
                   TORREÉ <span className="text-[#DF3131]">MARCEL</span>
                 </h2>
                <div className="space-y-4 text-[#666] dark:text-white/70 text-[15px] leading-relaxed max-w-2xl mx-auto">
                  <p>
                    Torreé Marcel (pronounced tor-eee-aye) is a Chicago-born creative director, photographer, designer, and entrepreneur who built WYZ Design from a side hustle into a full-service creative studio. It started as flyers for local artists and grew into a brand serving 45+ clients with 90+ events produced.
                  </p>
                  <p>
                    With a background in graphic design, event production, and brand strategy, Torreé saw artists and small brands getting underserved by agencies that didn't get their vision or overcharged for work that didn't reflect who they were. WYZ Design was the answer.
                  </p>
                  <p>
                    Now in Los Angeles, Torreé continues to grow WYZ Design's reach while staying true to the values that built it: wild vision, zealous execution, and doing the work the right way, every time.
                  </p>
                </div>
                 <div className="mt-8 flex flex-nowrap gap-3 sm:gap-4 justify-center">
                  <Link href="/services" className="flex-1 sm:flex-initial text-center px-3 sm:px-8 py-4 bg-[#DF3131] text-white font-heading font-bold tracking-[0.08em] sm:tracking-[0.12em] uppercase text-[11px] sm:text-[13px] hover:bg-[#B82020] transition-all">
                    SEE OUR SERVICES
                  </Link>
                  <Link href="/contact" className="flex-1 sm:flex-initial text-center px-3 sm:px-8 py-4 bg-[#333] text-white dark:bg-white dark:text-[#111] border-2 border-[#333] dark:border-white font-heading font-bold tracking-[0.08em] sm:tracking-[0.12em] uppercase text-[11px] sm:text-[13px] hover:bg-[#DF3131] hover:text-white hover:border-[#DF3131] dark:hover:bg-[#DF3131] dark:hover:text-white dark:hover:border-[#DF3131] transition-all">
                    GET IN TOUCH
                  </Link>
                </div>

              </div>
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* BRANDS UNDER WYZ */}
      <ScrollReveal animation="fadeUp">
        <section className="section-gap bg-white dark:bg-[#1C1C1E]">
          <div className="max-w-7xl mx-auto px-6">
<h2 className="text-[2.28rem] sm:text-[2.622rem] lg:text-[3.42rem] font-heading font-black text-[#333] dark:text-white tracking-[0.08em] uppercase text-center mb-4">
               THE <span className="text-[#DF3131]">BRANDS</span>
</h2>
            <span className="wz-gold-rule" aria-hidden="true" />
            <p className="text-[#666] dark:text-white/70 text-[15px] text-center mb-12 max-w-2xl mx-auto">
              Under the WYZ Design umbrella, three distinct brands serve different parts of the creative ecosystem.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {SUB_BRANDS.map((brand, i) => (
                <div key={i} className="relative group">
                  <div className="p-8 bg-[#F5F5F3] dark:bg-[#252528] border border-[#E2E2E2] dark:border-[#444] hover:border-transparent transition-all duration-500 h-full text-center">
                    <div className="w-12 h-1 mb-6 transition-all duration-500 group-hover:w-full mx-auto" style={{ background: themeColor(brand.color) }} />
                    <span className="text-[11px] font-heading font-bold tracking-[0.2em] uppercase mb-2" style={{ color: themeText(brand.color) === brand.color ? taglineColor(brand.color) : themeText(brand.color) }}>{brand.tagline}</span>
                    <h3 className="font-heading font-black text-[#333] dark:text-white text-[18px] sm:text-[20px] tracking-[0.04em] uppercase mb-3">{brand.name}</h3>
                    <p className="text-[14px] text-[#666] dark:text-white/70 leading-relaxed">{brand.longDesc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* VALUES */}
      <ScrollReveal animation="fadeUp">
        <section className="section-gap bg-[#111]">
          <div className="max-w-6xl mx-auto px-6">
            <h2 className="text-[1.8rem] sm:text-[2.2rem] lg:text-[3rem] font-heading font-black text-white tracking-[0.08em] uppercase text-center mb-4">
              WHAT WE <span className="text-[#DF3131]">STAND FOR</span>
            </h2>
            <span className="wz-gold-rule" aria-hidden="true" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {VALUES.map((v, i) => (
                <div key={i} className="text-center p-6">
                  <div className="w-10 h-10 mx-auto mb-4 bg-[#DF3131] flex items-center justify-center">
                    <span className="text-white font-heading font-bold text-[16px]">{i + 1}</span>
                  </div>
                  <h3 className="font-heading font-bold text-white text-[14px] tracking-[0.06em] uppercase mb-3">{v.title}</h3>
                  <p className="text-white/60 text-[14px] leading-relaxed">{v.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* BY THE NUMBERS */}
      <ScrollReveal animation="fadeUp">
        <section className="section-gap bg-white dark:bg-[#1C1C1E]">
          <div className="max-w-5xl mx-auto px-6">
            <h2 className="text-[1.8rem] sm:text-[2.2rem] lg:text-[3rem] font-heading font-black text-[#333] dark:text-white tracking-[0.08em] uppercase text-center mb-4">
              BY THE <span className="text-[#DF3131]">NUMBERS</span>
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
              <AnimatedCounter end={90} suffix="+" label="Events Produced" className="text-[2.5rem] sm:text-[3rem] font-heading font-black text-[#DF3131] mb-1" labelClassName="text-[#666] dark:text-white/60 text-[13px] font-heading font-bold tracking-[0.1em] uppercase mb-2" />
              <AnimatedCounter end={45} suffix="+" label="Clients Served" className="text-[2.5rem] sm:text-[3rem] font-heading font-black text-[#DF3131] mb-1" labelClassName="text-[#666] dark:text-white/60 text-[13px] font-heading font-bold tracking-[0.1em] uppercase mb-2" />
              <AnimatedCounter end={200} suffix="k+" label="Photos Delivered" className="text-[2.5rem] sm:text-[3rem] font-heading font-black text-[#DF3131] mb-1" labelClassName="text-[#666] dark:text-white/60 text-[13px] font-heading font-bold tracking-[0.1em] uppercase mb-2" />
              <AnimatedCounter end={13} suffix="+" label="Years Running" className="text-[2.5rem] sm:text-[3rem] font-heading font-black text-[#DF3131] mb-1" labelClassName="text-[#666] dark:text-white/60 text-[13px] font-heading font-bold tracking-[0.1em] uppercase mb-2" />
            </div>
            <p className="text-center text-[#666] dark:text-white/50 text-[13px] mt-8">WYZ Design LLC, Nomadic Breed and Dying Breed Crew were all founded together in January 2022 in Chicago. Founded by Torreé Marcel.</p>
          </div>
        </section>
      </ScrollReveal>

      {/* merged from /nomadic-breed */}
      <NomadicBreedPage asSection />
      <LeadMagnet />
      {/* merged from /dying-breed-crew */}
      <DyingBreedCrewPage />

      {/* CTA -- 2026-10-10 (Claude, board K13): moved to the bottom of the
          page, below the merged Nomadic Breed / Dying Breed Crew sections,
          per the owner's request to put the closing "Ready to build" CTA
          after every other section instead of mid-page. */}
      <ScrollReveal animation="fadeUp">
        <section className="section-gap bg-[#DF3131]">
          <div className="max-w-3xl mx-auto px-6 text-center">
            <h2 className="text-[1.8rem] sm:text-[2.2rem] lg:text-[3rem] font-heading font-black text-white tracking-[0.08em] uppercase mb-4">
              READY TO BUILD?
            </h2>
            <p className="text-white text-[16px] leading-relaxed mb-8 max-w-xl mx-auto">
               Whether you're an artist launching your brand, a business building your identity, or a studio scaling your presence, we're ready when you are.
            </p>
            <div className="flex flex-nowrap justify-center gap-3 sm:gap-4">
              <Link href="/booking?service=consultation" className="flex-1 sm:flex-initial whitespace-normal text-center px-3 sm:px-10 py-4 bg-white text-[#111] font-heading font-bold tracking-[0.08em] sm:tracking-[0.12em] uppercase text-[11px] sm:text-[13px] hover:bg-[#DF3131] hover:text-white transition-all">
                BOOK A FREE CONSULTATION
              </Link>
              <Link href="/services#plans" className="flex-1 sm:flex-initial whitespace-normal text-center px-3 sm:px-10 py-4 bg-white text-[#111] border-2 border-white font-heading font-bold tracking-[0.08em] sm:tracking-[0.12em] uppercase text-[11px] sm:text-[13px] hover:bg-[#DF3131] hover:text-white hover:border-[#DF3131] transition-all">
                VIEW PLANS
              </Link>
            </div>
          </div>
        </section>
      </ScrollReveal>
</main>
    </PageLoadGate>
  );
}
