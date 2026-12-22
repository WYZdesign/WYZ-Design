"use client";

import { useEffect } from "react";
import { useNsfwSession } from "@/hooks/useNsfwSession";
import AgeGateModal from "@/components/AgeGateModal";
import GalleryView, { type GalleryItem, type GallerySibling } from "@/components/GalleryView";
import { FiLock } from "@/components/icons/wyz-icons";

type Props = {
  label: string;
  desc?: string;
  items: GalleryItem[];
  backHref: string;
  backLabel: string;
  siblings?: GallerySibling[];
  showFilters?: boolean;
};

/**
 * Age-gated wrapper for galleries that contain nudity / partial nudity
 * (e.g. Event Bodypaint). The gallery is not rendered at all until the visitor
 * has completed the 18+ age verification, so no images appear in the DOM while
 * locked.
 */
export default function NsfwGalleryGate({ showFilters = false, ...props }: Props) {
  const { loading, ageVerified, showModal, requestVerification, closeModal, onVerified } = useNsfwSession();

  useEffect(() => {
    if (!loading && !ageVerified) requestVerification();
  }, [loading, ageVerified, requestVerification]);

  if (ageVerified) {
    return (
      <>
        <GalleryView {...props} showFilters={showFilters} />
        <AgeGateModal open={showModal} onClose={closeModal} onVerified={onVerified} categoryLabel={props.label} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-[#111] pb-28 pt-28 px-6">
      <div className="max-w-xl mx-auto text-center border border-[#E2E2E2] dark:border-white/10 bg-[#F5F5F3] dark:bg-white/5 p-8 sm:p-12">
        <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-[#DF3131]/10 flex items-center justify-center text-[#DF3131]">
          <FiLock className="w-6 h-6" />
        </div>
        <p className="text-[#DF3131] text-[11px] font-bold tracking-[0.25em] uppercase mb-2">18+ Content</p>
        <h1 className="font-heading font-black text-[#333] dark:text-white text-[1.4rem] sm:text-[1.75rem] tracking-[0.06em] uppercase mb-3">
          {props.label}
        </h1>
        <p className="text-[14px] text-[#666] dark:text-white/60 leading-relaxed mb-6">
          This gallery contains artistic nudity and bodypaint work. Verify you are 18 or older to view it.
        </p>
        <button
          onClick={requestVerification}
          disabled={loading}
          className="inline-block bg-[#DF3131] text-white px-6 py-3 font-heading font-bold tracking-[0.12em] uppercase text-[12px] hover:bg-[#B82020] transition-colors disabled:opacity-50"
        >
          {loading ? "Checking..." : "Verify age to view"}
        </button>
      </div>
      <AgeGateModal open={showModal} onClose={closeModal} onVerified={onVerified} categoryLabel={props.label} />
    </div>
  );
}
