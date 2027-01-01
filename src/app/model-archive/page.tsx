"use client";

import { CheckIcon } from "@/components/icons";
import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { logger } from "@/lib/logger";
import Image from "next/image";
import { staticSrc } from "@/lib/static-src";
import MODEL_GALLERIES from "@/lib/data/model-galleries.json";
import { FiSend, FiX, FiChevronLeft, FiChevronRight, FiLock } from "@/components/icons/wyz-icons";
import ImageHoverReveal from "@/components/ImageHoverReveal";
import { useZeal } from "@/components/ZealProvider";
import { useModalA11y } from "@/hooks/useModalA11y";
import { useNsfwSession } from "@/hooks/useNsfwSession";
import AgeGateModal from "@/components/AgeGateModal";
import PageLoadGate from "@/components/PageLoadGate";
import { MODELS } from "./_components/models-data";

export default function ModelArchivePage() {
 const { earn } = useZeal();
 const nsfwSession = useNsfwSession();
 const [search, setSearch] = useState("");
 const [showApply, setShowApply] = useState(false);
 const [formData, setFormData] = useState({ name: "", email: "", phone: "", experience: "", message: "" });
 const [submitted, setSubmitted] = useState(false);
 const [submitting, setSubmitting] = useState(false);
 const [selectedModel, setSelectedModel] = useState<string | null>(null);
 const [albumImages, setAlbumImages] = useState<string[]>([]);
 const [albumLoading, setAlbumLoading] = useState(false);
 const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
 const filtered = MODELS.filter(m => m.name.toLowerCase().includes(search.toLowerCase()));

 useModalA11y(() => setLightboxIdx(null), { lockScroll: true, active: lightboxIdx !== null });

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
 body: JSON.stringify({ formType: "model-application", data: { ...data, submittedAt: new Date().toISOString() } }),
 });
 const result = await res.json();
 if (!res.ok || !result.success) {
 logger.warn("model-archive-page", `Application submit failed: ${result.error || res.status}`);
 toast.error(result.error || "Submission failed. Please try again.");
 return;
 }
 void earn("upload-model-photo");
 setSubmitted(true);
 } catch (e) { logger.warn("model-archive-page", `Application submit failed: ${e}`); toast.error("Submission failed. Please try again."); }
 finally { setSubmitting(false); }
 };

 const loadAlbum = useCallback(async (modelName: string) => {
 setSelectedModel(modelName);
 setAlbumLoading(true);
 setAlbumImages([]);
 window.scrollTo({ top: 0, behavior: "smooth" });
 try {
 const res = await fetch(`/api/album-images?album=${encodeURIComponent(modelName)}`);
 const data = await res.json();
 setAlbumImages(data.images || []);
 } catch {
 setAlbumImages([]);
 } finally {
 setAlbumLoading(false);
 }
 }, []);

 const closeAlbum = useCallback(() => {
 setSelectedModel(null);
 setAlbumImages([]);
 setLightboxIdx(null);
 }, []);

 useEffect(() => {
 if (lightboxIdx === null) return;
 const handler = (e: KeyboardEvent) => {
 if (e.key === "Escape") setLightboxIdx(null);
 if (e.key === "ArrowRight" && lightboxIdx < albumImages.length - 1) setLightboxIdx(i => i! + 1);
 if (e.key === "ArrowLeft" && lightboxIdx > 0) setLightboxIdx(i => i! - 1);
 };
 window.addEventListener("keydown", handler);
 return () => window.removeEventListener("keydown", handler);
 }, [lightboxIdx, albumImages.length]);

 return (
 <PageLoadGate label="Loading model archive">
 <main className="pb-16 bg-white dark:bg-[#111]">
 <div className="max-w-[115rem] mx-auto px-6 lg:px-12 pt-32 lg:pt-40">
 {/* Header */}
 <div className="mb-8 text-center">
 <h1 className="wz-stack text-[2.25rem] sm:text-[2rem] md:text-[2.5rem] lg:text-[4rem] font-heading font-black text-[#333] dark:text-white tracking-[0.08em] sm:tracking-[0.15em] mb-6 sm:mb-8" style={{ lineHeight: 0.9 }}>M{"\u00a0"}O{"\u00a0"}D{"\u00a0"}E{"\u00a0"}L{"\u00a0"}.{" "}A{"\u00a0"}R{"\u00a0"}C{"\u00a0"}H{"\u00a0"}I{"\u00a0"}V{"\u00a0"}E</h1>
 <p className="text-[#666] dark:text-white/50 text-sm mt-2">Every talent who has graced our lens. {MODELS.length} models, {Object.values(MODEL_GALLERIES as Record<string, string[]>).reduce((n, imgs) => n + imgs.length, 0).toLocaleString()} images.</p>
 <span className="wz-gold-rule" aria-hidden="true" />
 </div>

 {/* Toggle Buttons */}
 <div className="flex flex-wrap gap-3 mb-8 justify-center">
 <button
 onClick={() => { setShowApply(false); closeAlbum(); }}
 className={`px-8 py-4 text-[14px] font-bold tracking-[0.12em] transition-all border-2 ${
 !showApply 
 ? "bg-[#333] text-white border-[#333] dark:bg-white dark:text-[#111] dark:border-white" 
 : "bg-transparent text-[#333] dark:text-white border-[#E2E2E2] dark:border-white/30 hover:border-[#333] dark:hover:border-white/60"
 }`}
 >
 VIEW MODELS
 </button>
 <button
 onClick={() => { setShowApply(true); closeAlbum(); }}
 className={`px-8 py-4 text-[14px] font-bold tracking-[0.12em] transition-all border-2 ${
 showApply 
 ? "bg-[#DF3131] text-white border-[#DF3131]" 
 : "bg-transparent text-[#333] dark:text-white border-[#E2E2E2] dark:border-white/30 hover:border-[#DF3131] hover:text-[#DF3131]"
 }`}
 >
 BECOME A MODEL
 </button>
 </div>

 {/* Model Grid — gated: albums include bodypaint / boudoir work, so nothing renders until 18+ verified */}
 {!showApply && !selectedModel && (
 nsfwSession.loading ? (
 <div className="flex items-center justify-center py-20">
 <div className="w-8 h-8 border-2 border-[#E2E2E2] dark:border-white/20 border-t-[#DF3131] rounded-full animate-spin" />
 </div>
 ) : !nsfwSession.ageVerified ? (
 <div className="max-w-xl mx-auto text-center border border-[#E2E2E2] dark:border-white/10 bg-[#F5F5F3] dark:bg-white/5 p-8 sm:p-12">
 <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-[#DF3131]/10 flex items-center justify-center text-[#DF3131]">
 <FiLock className="w-6 h-6" />
 </div>
 <p className="text-[#DF3131] text-[11px] font-bold tracking-[0.25em] uppercase mb-2">18+ Content</p>
 <h2 className="font-heading font-black text-[#333] dark:text-white text-[1.4rem] sm:text-[1.75rem] tracking-[0.06em] uppercase mb-3">
 Age verification required
 </h2>
 <p className="text-[14px] text-[#666] dark:text-white/60 leading-relaxed mb-6">
 This model archive contains mature artistic content, including bodypaint and boudoir work. Verify you are 18 or older to view it.
 </p>
 <button
 onClick={() => nsfwSession.requestVerification()}
 className="inline-block bg-[#DF3131] text-white px-6 py-3 font-heading font-bold tracking-[0.12em] uppercase text-[12px] hover:bg-[#B82020] transition-colors"
 >
 Verify age to view
 </button>
 </div>
 ) : (
 <>
 <input type="text" placeholder="Search models..." aria-label="Search models" value={search} onChange={e => setSearch(e.target.value)}
 className="block mx-auto w-full max-w-md px-5 py-3 bg-[#F5F5F3] dark:bg-white/10 border border-[#E2E2E2] dark:border-white/20 rounded-full text-center text-[#333] dark:text-white placeholder-[#757575] dark:placeholder-white/40 text-sm outline-none focus:border-[#DF3131] transition-colors mb-8" />
 {/* 2027-01-01: natural-aspect masonry — each card takes its image's own
     aspect ratio and fills edge to edge (no fixed aspect-video + cover crop,
     which sliced the top off every portrait model photo). */}
 <div className="columns-2 sm:columns-3 md:columns-4 lg:columns-5 xl:columns-6 gap-3 sm:gap-4">
  {filtered.map((m, i) => (
  <ImageHoverReveal key={i} className="mb-3 sm:mb-4 break-inside-avoid">
  <div onClick={() => { if (!nsfwSession.ageVerified) { nsfwSession.requestVerification(); return; } void loadAlbum(m.name); }}
  className="group relative overflow-hidden rounded-lg cursor-pointer bg-black/5">
     <Image src={m.img} alt={m.name} width={960} height={640} sizes="(max-width:640px) 50vw, (max-width:768px) 33vw, (max-width:1024px) 25vw, (max-width:1280px) 20vw, 16vw" className="block w-full h-auto group-hover:scale-[1.02] transition-transform duration-500" />
  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent sm:opacity-0 sm:group-hover:opacity-100 opacity-100 transition-opacity" />
  <div className="absolute bottom-0 left-0 right-0 p-3 text-center sm:translate-y-full sm:group-hover:translate-y-0 translate-y-0 transition-transform">
  <p className="text-white text-xs font-bold tracking-[0.15em] mb-2">{m.name}</p>
  </div>
  </div>
  </ImageHoverReveal>
  ))}
 </div>
 {filtered.length === 0 && <p className="text-center text-[#666] dark:text-white/40 py-20">No models match your search.</p>}
 </>
 )
 )}

 {/* Album View */}
 {!showApply && selectedModel && (
 <div>
 <button onClick={closeAlbum} className="flex items-center gap-2 text-[#666] dark:text-white/60 hover:text-[#333] dark:hover:text-white text-sm mb-6 transition-colors">
 <FiChevronLeft className="w-4 h-4" /> BACK TO ALL MODELS
 </button>
 <h2 className="text-[2.25rem] sm:text-[2rem] md:text-[2.5rem] font-heading font-black text-[#333] dark:text-white tracking-[0.08em] mb-4">{selectedModel}</h2>
 <p className="text-[#666] dark:text-white/50 text-sm mb-8">{albumImages.length} photos</p>
 {albumLoading ? (
 <div className="flex items-center justify-center py-20">
 <div className="w-8 h-8 border-2 border-[#E2E2E2] dark:border-white/20 border-t-[#DF3131] rounded-full animate-spin" />
 </div>
 ) : albumImages.length === 0 ? (
 <p className="text-center text-[#666] dark:text-white/40 py-20">No images found in this model&apos;s album.</p>
 ) : (
 <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
 {albumImages.map((src, i) => (
 <div key={i} onClick={() => setLightboxIdx(i)}
 className="cursor-pointer group">
   <Image src={src} alt={`${selectedModel}`} width={400} height={533} sizes="(max-width:640px) 50vw, (max-width:768px) 33vw, (max-width:1024px) 25vw, 20vw" className="block w-full h-auto rounded-sm group-hover:opacity-80 transition-opacity" />
 </div>
 ))}
 </div>
 )}
 </div>
 )}

 {/* Become A Model Form */}
 {showApply && (
 <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
 {/* Left: Info */}
 <div className="text-[#333] dark:text-white">
 <h2 className="text-[2.25rem] sm:text-[2rem] md:text-[2.5rem] lg:text-[3rem] font-heading font-black tracking-[0.08em] mb-4">
 JOIN OUR <span className="text-[#DF3131]">ROSTER</span>
 </h2>
 <p className="text-[#666] dark:text-white/70 text-[16px] leading-relaxed mb-8">
 WYZ Design is always looking for fresh talent. Whether you&apos;re an experienced professional or just starting out, we want to see what you&apos;ve got. Submit your info below and our team will review your submission.
 </p>
 <div className="space-y-6">
 <div className="flex items-start gap-4">
 <div className="w-12 h-12 flex-shrink-0 flex items-center justify-center bg-[#DF3131] text-white text-xl font-bold">1</div>
 <div>
 <h3 className="font-heading font-bold text-[#333] dark:text-white text-lg tracking-[0.05em] mb-3">SUBMIT YOUR INFO</h3>
 <p className="text-[#666] dark:text-white/60 text-sm">Fill out the form with your details and a few photos.</p>
 </div>
 </div>
 <div className="flex items-start gap-4">
 <div className="w-12 h-12 flex-shrink-0 flex items-center justify-center bg-[#DF3131] text-white text-xl font-bold">2</div>
 <div>
 <h3 className="font-heading font-bold text-[#333] dark:text-white text-lg tracking-[0.05em] mb-3">REVIEW PROCESS</h3>
 <p className="text-[#666] dark:text-white/60 text-sm">Our team reviews every submission within 48 hours.</p>
 </div>
 </div>
 <div className="flex items-start gap-4">
 <div className="w-12 h-12 flex-shrink-0 flex items-center justify-center bg-[#DF3131] text-white text-xl font-bold">3</div>
 <div>
 <h3 className="font-heading font-bold text-[#333] dark:text-white text-lg tracking-[0.05em] mb-3">GET BOOKED</h3>
 <p className="text-[#666] dark:text-white/60 text-sm">Approved models get added to our roster and start receiving bookings.</p>
 </div>
 </div>
 </div>
 </div>

 {/* Right: Form */}
 <div className="bg-white dark:bg-white/5 border border-[#E2E2E2] dark:border-white/10 p-8">
 {submitted ? (
 <div className="text-center py-12">
 <div className="w-16 h-16 mx-auto flex items-center justify-center bg-green-500 text-white text-3xl font-bold mb-4"><CheckIcon /></div>
 <h3 className="font-heading font-bold text-[#333] dark:text-white text-xl tracking-[0.05em] mb-3">APPLICATION SUBMITTED</h3>
 <p className="text-[#666] dark:text-white/60 text-sm">We&apos;ll review your submission and get back to you within 48 hours.</p>
 <button onClick={() => { setSubmitted(false); setFormData({ name: "", email: "", phone: "", experience: "", message: "" }); }} className="mt-6 px-6 py-3 border border-[#E2E2E2] dark:border-white/30 text-[#333] dark:text-white text-sm font-bold tracking-[0.1em] hover:bg-[#F5F5F3] dark:hover:bg-white/10 transition-colors">
 SUBMIT ANOTHER
 </button>
 </div>
 ) : (
 <form onSubmit={handleSubmit} className="space-y-4">
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 <input name="fullName" placeholder="Full Name *" aria-label="Full name" required aria-required="true" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
 className="px-4 py-3 bg-[#F5F5F3] dark:bg-white/5 border border-[#E2E2E2] dark:border-white/20 text-[#333] dark:text-white placeholder-[#757575] dark:placeholder-white/40 text-sm outline-none focus:border-[#DF3131] transition-colors" />
 <input name="email" placeholder="Email *" type="email" aria-label="Email address" required aria-required="true" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })}
 className="px-4 py-3 bg-[#F5F5F3] dark:bg-white/5 border border-[#E2E2E2] dark:border-white/20 text-[#333] dark:text-white placeholder-[#757575] dark:placeholder-white/40 text-sm outline-none focus:border-[#DF3131] transition-colors" />
 </div>
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
 <input name="phone" placeholder="Phone" type="tel" aria-label="Phone number" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })}
 className="px-4 py-3 bg-[#F5F5F3] dark:bg-white/5 border border-[#E2E2E2] dark:border-white/20 text-[#333] dark:text-white placeholder-[#757575] dark:placeholder-white/40 text-sm outline-none focus:border-[#DF3131] transition-colors" />
 <select name="experience" aria-label="Experience level" value={formData.experience} onChange={e => setFormData({ ...formData, experience: e.target.value })}
 className="px-4 py-3 bg-[#F5F5F3] dark:bg-white/5 border border-[#E2E2E2] dark:border-white/20 text-[#333] dark:text-white/60 text-sm outline-none focus:border-[#DF3131] transition-colors">
 <option value="">Experience Level</option>
 <option value="none">No Experience</option>
 <option value="beginner">Beginner (1-2 shoots)</option>
 <option value="intermediate">Intermediate (3-10 shoots)</option>
 <option value="experienced">Experienced (10+ shoots)</option>
 <option value="professional">Professional</option>
 </select>
 </div>
 <textarea name="message" placeholder="Tell us about yourself and your modeling goals..." aria-label="About yourself" rows={4} value={formData.message} onChange={e => setFormData({ ...formData, message: e.target.value })}
 className="w-full px-4 py-3 bg-[#F5F5F3] dark:bg-white/5 border border-[#E2E2E2] dark:border-white/20 text-[#333] dark:text-white placeholder-[#757575] dark:placeholder-white/40 text-sm outline-none focus:border-[#DF3131] transition-colors resize-none" />
 <button type="submit" disabled={submitting} className="w-full py-4 bg-[#DF3131] text-white font-heading font-bold tracking-[0.12em] uppercase hover:bg-[#B82020] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
 <FiSend className="w-4 h-4" /> {submitting ? "SUBMITTING..." : "BE A MODEL"}
 </button>
 </form>
 )}
 </div>
 </div>
 )}
 </div>

  <AgeGateModal
    open={nsfwSession.showModal}
    onClose={nsfwSession.closeModal}
    onVerified={nsfwSession.onVerified}
    categoryLabel="Model Archive"
  />

  {/* Full-size Image Lightbox */}
  {lightboxIdx !== null && albumImages.length > 0 && (
  <div role="dialog" aria-modal="true" aria-label={`${selectedModel ?? "Photo"} lightbox`} className="fixed inset-0 z-[200] bg-black/95 flex items-center justify-center" onClick={() => setLightboxIdx(null)}>
<button type="button" onClick={(e) => { e.stopPropagation(); setLightboxIdx(null); }} aria-label="Close photo" className="absolute top-4 right-4 z-20 flex h-12 w-12 min-w-[48px] min-h-[48px] items-center justify-center rounded-full border border-white/25 bg-black/50 text-white/90 hover:bg-white/15 hover:text-white">
  <FiX className="w-6 h-6" />
  </button>
  {lightboxIdx > 0 && (
  <button onClick={(e) => { e.stopPropagation(); setLightboxIdx(i => i! - 1); }}
  aria-label="Previous photo"
  className="absolute left-4 min-w-[44px] min-h-[44px] flex items-center justify-center text-white/70 hover:text-white z-10">
  <FiChevronLeft className="w-10 h-10" />
  </button>
  )}
  {lightboxIdx < albumImages.length - 1 && (
  <button onClick={(e) => { e.stopPropagation(); setLightboxIdx(i => i! + 1); }}
  aria-label="Next photo"
  className="absolute right-4 min-w-[44px] min-h-[44px] flex items-center justify-center text-white/70 hover:text-white z-10">
  <FiChevronRight className="w-10 h-10" />
  </button>
  )}
 <Image src={staticSrc(albumImages[lightboxIdx])} alt={`${selectedModel} ${lightboxIdx + 1}`}
 width={900} height={1200} sizes="90vw"
 className="max-h-[90vh] max-w-[90vw] object-contain" onClick={(e) => e.stopPropagation()} />
  <div className="absolute bottom-4 text-white/50 text-sm" aria-live="polite" aria-atomic="true">{lightboxIdx + 1} / {albumImages.length}</div>
 </div>
 )}
 </main>
 </PageLoadGate>
 );
}
