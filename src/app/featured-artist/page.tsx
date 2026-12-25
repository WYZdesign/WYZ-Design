"use client";
import { CheckIcon } from "@/components/icons";
import HeroDots from "@/components/HeroDots";

import toast from "react-hot-toast";
import { logger } from "@/lib/logger";

import { useState, useRef, useCallback, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { FiUser, FiEdit3, FiCalendar, FiMapPin, FiHeart, FiArrowRight, FiX, FiChevronLeft, FiChevronRight } from "@/components/icons/wyz-icons";
import ScrollReveal from "@/components/ScrollReveal";
import { useZeal } from "@/components/ZealProvider";
import ArtistGallery from "./_components/ArtistGallery";
import PageLoadGate from "@/components/PageLoadGate";
import { ARTIST_GALLERY } from "./_components/ArtistGallery";

const WS = [
  { icon: <FiUser />, label: "WHO", value: "Donte \"Danny\" Davis", desc: "A multidisciplinary creative from the west side of Chicago, writer, painter, and visual storyteller." },
 { icon: <FiEdit3 />, label: "WHAT", value: "Visual Art & Writing", desc: "Original paintings, illustrations, and written works that explore color, emotion, and perspective." },
 { icon: <FiCalendar />, label: "WHEN", value: "Featured This Month", desc: "Selected as this month's Featured Artist of the Month by WYZ Design curators." },
 { icon: <FiMapPin />, label: "WHERE", value: "Chicago, IL", desc: "Born and raised on the west side. Creating from the heart of the city." },
 { icon: <FiHeart />, label: "WHY", value: "Passion for Color", desc: "Danny uses his passion to show others how beautiful the world can be if you pay attention to the colors." },
];

export default function FeaturedArtistPage() {
  const { earn } = useZeal();
  const [showForm, setShowForm] = useState(false);
 const [formData, setFormData] = useState({ fullName: "", artistName: "", email: "", socialMedia: "", bio: "" });
 const [submitted, setSubmitted] = useState(false);
 const [submitting, setSubmitting] = useState(false);
 const formRef = useRef<HTMLDivElement>(null);
 const [featuredWhen, setFeaturedWhen] = useState<string | null>(null);

 useEffect(() => {
  setFeaturedWhen(`Featured ${new Date().toLocaleString("en-US", { month: "long", year: "numeric" })}`);
 }, []);

 const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
 setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
 };

 const handleSubmit = async (e: React.FormEvent) => {
 e.preventDefault();
 if (submitting) return;
 const form = e.target as HTMLFormElement;
 const fd = new FormData(form);
 const data: Record<string, string> = {};
 fd.forEach((v, k) => { data[k] = v as string; });
 setSubmitting(true);
 try {
 const res = await fetch("/api/forms", {
 method: "POST",
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify({ formType: "featured-artist-application", data: { ...data, submittedAt: new Date().toISOString() } }),
 });
 const result = await res.json();
 if (!res.ok || !result.success) {
 logger.warn("featured-artist-page", `Application submit failed: ${result.error || res.status}`);
 toast.error(result.error || "Submission failed. Please try again.");
 return;
 }
 void earn("submit-featured-artist");
 setSubmitted(true);
 } catch (e) { logger.warn("featured-artist-page", `Application submit failed: ${e}`); toast.error("Submission failed. Please try again."); }
 finally { setSubmitting(false); }
 };

 return (
 <PageLoadGate label="Loading featured artist">
 <main className="pt-0 pb-0 bg-white">
 {/* ═══ HERO - Full biography split ═══ */}
 <section className="relative -mt-20 lg:-mt-24 min-h-screen flex flex-col lg:flex-row overflow-hidden">
 {/* Left: Image */}
 <div className="w-full lg:w-1/2 relative min-h-[50vh] lg:min-h-screen bg-white dark:bg-[#111] flex items-center justify-center overflow-hidden">
 <div className="absolute inset-0 bg-gradient-to-br from-[#DF3131]/20 via-[#FFFFFF] dark:via-[#111] to-[#DF3131]/10 blur-[70%]" />
 <Image src="/images/danny-davis.png" alt="Donte 'Danny' Davis" width={800} height={1067} className="relative z-10 w-full lg:w-[85%] aspect-[3/4] max-w-full lg:max-w-lg object-cover object-top border border-[#E2E2E2] dark:border-white/10 shadow-2xl shadow-black/50" priority />
 <div className="absolute inset-0 bg-gradient-to-t from-[#FFFFFF] dark:from-[#111]/80 via-transparent to-[#FFFFFF]/30 dark:to-[#111]/30 z-20" />
 <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#FFFFFF] dark:to-[#111] hidden lg:block z-20" />
 <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-[#FFFFFF] dark:from-[#111] to-transparent lg:hidden z-20" />
 </div>

 {/* Right: Biography text on dark bg */}
 <div className="w-full lg:w-1/2 flex items-center bg-white dark:bg-[#111] px-10 lg:px-16 xl:px-24 pt-28 pb-16 lg:py-0 relative z-10 overflow-hidden">
  <HeroDots variant={1} />
  <div className="relative z-10 max-w-2xl text-center lg:text-center">
  <span className="text-[11px] font-bold tracking-[0.3em] uppercase text-[#DF3131] block mb-2">FEATURED ARTIST OF THE MONTH</span>
  <h1 className="wz-stack text-[2rem] sm:text-[2.5rem] md:text-[3rem] lg:text-[3.5rem] max-sm:text-[2.8rem] font-heading font-black text-[#333] dark:text-white tracking-[0.04em] mb-6 sm:mb-8" style={{ lineHeight: 0.9 }}>DONTE <span className="hidden lg:inline">&quot;DANNY&quot; </span>DAVIS<span className="lg:hidden"><br />&quot;DANNY&quot;</span></h1>
 <div className="w-16 h-[3px] bg-[#DF3131] mb-6 mx-auto" />
 <p className="text-[#666] dark:text-white/70 text-[16px] leading-relaxed mb-4">
  From the west side of Chicago, born and raised! A guy known to some as &quot;Danny&quot; is a creative in every sense of the word. From writing to painting, with a palette of many other talents and abilities.
 </p>
 <p className="text-[#666] dark:text-white/50 text-[15px] leading-relaxed mb-8">
 Danny uses his passion to show others how beautiful the world can be if you stop looking at things as simply black and white, but really pay attention to the colors.
 </p>
   <div className="flex flex-wrap gap-4 justify-center">
   <Link href="/merch" className="inline-flex items-center gap-2 px-8 py-4 bg-[#DF3131] text-white font-heading font-bold tracking-[0.12em] uppercase text-[14px] hover:bg-[#B82020] transition-all hover:shadow-lg hover:shadow-[#DF3131]/30">
   SHOP ARTWORK <FiArrowRight className="w-4 h-4" />
   </Link>
   </div>
 </div>
 </div>
 </section>

 {/* ═══ 5 Ws - Biography-style flow ═══ */}
 <ScrollReveal animation="fadeUp">
 <section className="section-gap bg-white">
 <div className="max-w-[80rem] mx-auto px-6 lg:px-12">
 <div className="text-center mb-12">
 <span className="text-[11px] font-bold tracking-[0.25em] uppercase text-[#DF3131] block mb-2">THE BASICS</span>
 <h2 className="text-[1.5rem] sm:text-[1.75rem] md:text-[2rem] lg:text-[2.5rem] font-heading font-black tracking-[0.08em] uppercase text-[#333] mb-4">GET TO KNOW THE ARTIST</h2>
 </div>
 <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-10 items-start">
 {/* Flipcard gallery - visible on all screens, sticky on desktop */}
 <div className="block">
 <ArtistGallery />
 </div>
 {/* 5 Ws list - centered on all screens */}
 <div className="space-y-0 text-center">
{WS.map((w, i) => (
  <div key={w.label} className={`group flex flex-col items-center gap-4 py-7 text-center ${i < WS.length - 1 ? "border-b border-[#E2E2E2]" : ""} hover:bg-[#FAFAF8] transition-colors duration-300 px-4 sm:px-6`}>
    <div className="flex flex-col items-center gap-1 flex-shrink-0 text-center">
      <div className="w-10 h-10 flex items-center justify-center bg-[#DF3131]/10 text-[#DF3131] group-hover:bg-[#DF3131] group-hover:text-white transition-all duration-300 rounded-full">
        {w.icon}
      </div>
      <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#DF3131] mb-0 text-center">{w.label}</span>
    </div>
    <div className="flex-1 text-center">
      <h3 className="font-heading font-bold text-[#333] text-[16px] tracking-[0.03em] mb-3 text-center">{w.label === "WHEN" ? featuredWhen ?? w.value : w.value}</h3>
      <p className="text-[14px] text-[#666] leading-relaxed text-center">{w.desc}</p>
    </div>
  </div>
))}
 </div>
 </div>
 </div>
 </section>
 </ScrollReveal>

 {/* ═══ ART STORE ═══ */}
 <ScrollReveal animation="fadeUp">
 <section className="section-gap bg-[#111]">
 <div className="max-w-[115rem] mx-auto px-6 lg:px-12">
 <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
 <div className="text-center lg:text-center">
 <span className="text-[11px] font-bold tracking-[0.25em] uppercase text-[#DF3131] block mb-2">SUPPORT THE ARTIST</span>
 <h2 className="text-[1.725rem] sm:text-[2rem] md:text-[2.3rem] lg:text-[2.5rem] font-heading font-black tracking-[0.04em] uppercase text-white mb-4">ART STORE</h2>
 <p className="text-white/60 text-[15px] leading-relaxed mb-6">
 Support this month&apos;s featured artist by browsing and purchasing original artwork, prints, and custom pieces. Every purchase directly supports the artist.
 </p>
 <div className="flex flex-wrap gap-4 justify-center">
 <Link href="/merch" className="inline-flex items-center gap-2 px-8 py-4 bg-[#DF3131] text-white font-heading font-bold tracking-[0.12em] uppercase text-[14px] hover:bg-[#B82020] transition-all hover:shadow-lg hover:shadow-[#DF3131]/30">
 BROWSE SHOP <FiArrowRight className="w-4 h-4" />
 </Link>
  <Link href="/designs" className="inline-flex items-center gap-2 px-8 py-4 bg-white text-[#111] border-2 border-white font-heading font-bold tracking-[0.12em] uppercase text-[14px] hover:bg-[#DF3131] hover:text-white hover:border-[#DF3131] transition-all">
 CUSTOM ORDERS
 </Link>
 </div>
 </div>
  {/* Art preview grid */}
  <div className="grid grid-cols-2 gap-3">
  <Link href="/merch" className="relative aspect-square bg-[#1a1a1a] border border-white/10 hover:border-[#DF3131] transition-all duration-300 hover:-translate-y-1 hover:shadow-lg overflow-hidden cursor-pointer group block">
   <Image src="/images/faotm_1.jpg" alt="Featured artwork" fill sizes="50vw" className="object-cover group-hover:scale-[1.02] transition-transform duration-500" />
   </Link>
   <Link href="/merch" className="relative aspect-square bg-[#1a1a1a] border border-white/10 hover:border-[#DF3131] transition-all duration-300 hover:-translate-y-1 hover:shadow-lg overflow-hidden cursor-pointer group block">
    <Image src="/images/faotm_2.jpg" alt="Featured artwork" fill sizes="50vw" className="object-cover group-hover:scale-[1.02] transition-transform duration-500" />
   </Link>
   <Link href="/merch" className="relative aspect-square bg-[#1a1a1a] border border-white/10 hover:border-[#DF3131] transition-all duration-300 hover:-translate-y-1 hover:shadow-lg overflow-hidden cursor-pointer group block">
   <Image src="/images/faotm_3.jpg" alt="Featured artwork" fill sizes="50vw" className="object-cover group-hover:scale-[1.02] transition-transform duration-500" />
   </Link>
   <Link href="/merch" className="relative aspect-square bg-[#1a1a1a] border border-white/10 hover:border-[#DF3131] transition-all duration-300 hover:-translate-y-1 hover:shadow-lg overflow-hidden cursor-pointer group block">
     <Image src="/images/danny-davis.png" alt="Danny Davis portrait" fill sizes="50vw" className="object-cover group-hover:scale-[1.02] transition-transform duration-500" />
   </Link>
   </div>
 </div>
 </div>
 </section>
 </ScrollReveal>

 {/* ═══ ABOUT FAOTM ═══ */}
 <ScrollReveal animation="fadeUp">
 <section className="section-gap bg-white dark:bg-[#111]">
 <div className="max-w-[115rem] mx-auto px-6 lg:px-12">
 <div className="text-center mb-12">
 <span className="text-[11px] font-bold tracking-[0.25em] uppercase text-[#DF3131] block mb-2">WHAT IS FAOTM?</span>
 <h2 className="text-[1.5rem] sm:text-[1.75rem] md:text-[2rem] lg:text-[2.5rem] font-heading font-black tracking-[0.04em] uppercase text-[#333] dark:text-white mb-4">FEATURED ARTIST OF THE MONTH</h2>
 </div>
 <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
  <div className="p-8 bg-white dark:bg-white/5 border border-[#E2E2E2] dark:border-white/10 hover:border-[#DF3131]/50 transition-all duration-300 text-center">
  <span className="text-[#DF3131] font-heading font-bold text-[13px] tracking-[0.15em] uppercase block mb-2">What It Does</span>
  <h3 className="font-heading font-bold text-[#333] dark:text-white text-[18px] tracking-[0.04em] mb-3">Spotlight Creators</h3>
   <p className="text-[#666] dark:text-white/50 text-[14px] leading-relaxed">Every month, WYZ Design selects one artist to feature across our platform, giving them visibility, a dedicated page, and access to our audience.</p>
  </div>
  <div className="p-8 bg-white dark:bg-white/5 border border-[#E2E2E2] dark:border-white/10 hover:border-[#DF3131]/50 transition-all duration-300 text-center">
  <span className="text-[#DF3131] font-heading font-bold text-[13px] tracking-[0.15em] uppercase block mb-2">Why It Exists</span>
  <h3 className="font-heading font-bold text-[#333] dark:text-white text-[18px] tracking-[0.04em] mb-3">Lift Up Talent</h3>
  <p className="text-[#666] dark:text-white/50 text-[14px] leading-relaxed">Artists deserve a stage. FAOTM exists to bridge the gap between talented creators and the communities that need to see their work.</p>
  </div>
  <div className="p-8 bg-white dark:bg-white/5 border border-[#E2E2E2] dark:border-white/10 hover:border-[#DF3131]/50 transition-all duration-300 text-center">
  <span className="text-[#DF3131] font-heading font-bold text-[13px] tracking-[0.15em] uppercase block mb-2">How To Be Involved</span>
  <h3 className="font-heading font-bold text-[#333] dark:text-white text-[18px] tracking-[0.04em] mb-3">Apply Now</h3>
  <p className="text-[#666] dark:text-white/50 text-[14px] leading-relaxed">Submit your portfolio and bio below. Our team reviews every application and selects one artist each month to feature.</p>
  </div>
 </div>
  <div className="text-center mt-10">
  <button onClick={() => { setShowForm(true); setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth" }), 100); }} className="inline-flex items-center gap-2 px-10 py-4 bg-[#DF3131] text-white font-heading font-bold tracking-[0.12em] uppercase text-[15px] hover:bg-[#B82020] transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-[#DF3131]/30 cursor-pointer">
   TUNE IN <FiArrowRight className="w-5 h-5" />
   </button>
  </div>
 </div>
 </section>
 </ScrollReveal>

 {/* ═══ APPLICATION FORM (toggle) ═══ */}
 {showForm && (
 <ScrollReveal animation="fadeUp">
 <section ref={formRef} className="py-16 bg-white border-t border-[#E2E2E2]">
 <div className="max-w-2xl mx-auto px-6">
 <div className="text-center mb-8">
 <span className="text-[11px] font-bold tracking-[0.25em] uppercase text-[#DF3131] block mb-2">APPLY NOW</span>
 <h2 className="text-[1.5rem] sm:text-[1.75rem] md:text-[2rem] lg:text-[2.5rem] font-heading font-black tracking-[0.08em] uppercase text-[#333] mb-4">FEATURED ARTIST APPLICATION</h2>
 </div>
 {submitted ? (
 <div className="text-center py-12">
 <div className="w-16 h-16 bg-[#DF3131] rounded-full flex items-center justify-center mx-auto mb-4">
 <span className="text-white text-2xl"><CheckIcon /></span>
 </div>
 <p className="font-heading font-bold text-[18px] tracking-[0.1em] uppercase text-[#333] mb-2">Application Submitted</p>
 <p className="text-[14px] text-[#666]">We&apos;ll review your submission and reach out within 48 hours.</p>
 </div>
 ) : (
 <form onSubmit={handleSubmit} className="space-y-4 text-center">
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 <input name="fullName" placeholder="Full Name *" aria-label="Full name" required value={formData.fullName} onChange={handleChange}
 className="px-4 py-3 border border-[#E2E2E2] text-[14px] text-center placeholder:text-[#757575] focus:border-[#DF3131] focus:ring-2 focus:ring-[#DF3131]/20 outline-none transition-all" />
 <input name="artistName" placeholder="Artist / Stage Name" aria-label="Artist or stage name" value={formData.artistName} onChange={handleChange}
 className="px-4 py-3 border border-[#E2E2E2] text-[14px] text-center placeholder:text-[#757575] focus:border-[#DF3131] focus:ring-2 focus:ring-[#DF3131]/20 outline-none transition-all" />
 </div>
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 <input name="email" placeholder="Email *" type="email" aria-label="Email address" required value={formData.email} onChange={handleChange}
 className="px-4 py-3 border border-[#E2E2E2] text-[14px] text-center placeholder:text-[#757575] focus:border-[#DF3131] focus:ring-2 focus:ring-[#DF3131]/20 outline-none transition-all" />
 <input name="socialMedia" placeholder="Social Media / Portfolio Link" aria-label="Social media or portfolio link" value={formData.socialMedia} onChange={handleChange}
 className="px-4 py-3 border border-[#E2E2E2] text-[14px] text-center placeholder:text-[#757575] focus:border-[#DF3131] focus:ring-2 focus:ring-[#DF3131]/20 outline-none transition-all" />
 </div>
 <textarea name="bio" placeholder="Tell us about yourself and your art *" aria-label="About your art" required value={formData.bio} onChange={handleChange}
 className="w-full px-4 py-3 border border-[#E2E2E2] text-[14px] text-center placeholder:text-[#757575] focus:border-[#DF3131] focus:ring-2 focus:ring-[#DF3131]/20 outline-none transition-all h-32 resize-none" />
 <div className="flex flex-wrap justify-center gap-4">
 <button type="submit" disabled={submitting} className="px-8 py-4 bg-[#DF3131] text-white text-[14px] font-bold tracking-[0.08em] hover:bg-[#B82020] transition-all disabled:opacity-50 disabled:cursor-not-allowed">
 {submitting ? "SUBMITTING..." : "SUBMIT APPLICATION"}
 </button>
 <button type="button" onClick={() => setShowForm(false)} className="px-8 py-4 border-2 border-[#333] text-[#333] text-[14px] font-bold tracking-[0.08em] hover:bg-[#333] hover:text-white transition-all">
 CANCEL
 </button>
 </div>
 </form>
 )}
 </div>
 </section>
 </ScrollReveal>
 )}
 </main>
 </PageLoadGate>
 );
}
