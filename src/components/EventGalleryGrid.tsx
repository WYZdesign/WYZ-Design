"use client";

import Image from "next/image";
import Link from "next/link";
import { staticSrc } from "@/lib/static-src";
import { useNsfwSession } from "@/hooks/useNsfwSession";
import AgeGateModal from "@/components/AgeGateModal";
import { FiLock } from "@/components/icons/wyz-icons";

export type EventGalleryCardData = {
  slug: string;
  label: string;
  cover: string;
  count: number;
  nsfw: boolean;
};

/**
 * Event gallery index grid. NSFW galleries (e.g. Event Bodypaint) are blurred
 * with an 18+ badge and open the age gate instead of navigating until verified.
 */
export default function EventGalleryGrid({ galleries }: { galleries: EventGalleryCardData[] }) {
  const { ageVerified, showModal, requestVerification, closeModal, onVerified } = useNsfwSession();

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 max-w-[110rem] mx-auto">
        {galleries.map((g) => {
          const locked = g.nsfw && !ageVerified;
          return (
            <Link
              key={g.slug}
              href={`/events/gallery/${g.slug}`}
              onClick={(e) => {
                if (locked) {
                  e.preventDefault();
                  requestVerification();
                }
              }}
              className="group border border-white/10 hover:border-[#DF3131] rounded-xl overflow-hidden bg-white/[0.03] transition-colors text-center"
            >
              <div className="relative aspect-[4/3] bg-black overflow-hidden">
                <Image
                  src={staticSrc(g.cover)}
                  alt={locked ? "18+ gallery" : g.label}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className={`object-contain transition-all duration-500 ${locked ? "blur-2xl scale-110" : ""}`}
                />
                {locked && (
                  <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/30">
                    <span className="bg-[#DF3131]/90 text-white px-3 py-1.5 text-[11px] font-heading font-bold tracking-[0.1em] uppercase flex items-center gap-1.5">
                      <FiLock className="w-3 h-3" /> 18+ Verify age
                    </span>
                  </div>
                )}
              </div>
              <div className="p-5 text-center">
                <h2 className="text-white font-heading font-bold uppercase tracking-[0.08em] group-hover:text-[#DF3131] transition-colors text-center">
                  {g.label}
                </h2>
                <p className="text-white/55 text-sm mt-2 text-center">{g.count} photos</p>
              </div>
            </Link>
          );
        })}
      </div>
      <AgeGateModal open={showModal} onClose={closeModal} onVerified={onVerified} categoryLabel="Event Bodypaint" />
    </>
  );
}
