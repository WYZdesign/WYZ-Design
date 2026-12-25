import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { EVENT_GALLERIES, EVENT_KEYS } from "@/lib/data/event-galleries";
import { PHOTO_MIXERS_RAW } from "@/lib/data/events";
import { isNsfwGallery } from "@/lib/nsfw-constants";
import EventGalleryGrid, { type EventGalleryCardData } from "@/components/EventGalleryGrid";
import PageLoadGate from "@/components/PageLoadGate";

export const metadata: Metadata = {
  title: "Event Galleries | WYZ Design",
  description: "Browse photos from the events WYZ Design has covered.",
  alternates: { canonical: "/events/gallery" },
};

export default function EventGalleryIndex() {
  const galleries: EventGalleryCardData[] = EVENT_KEYS.map((key) => {
    const g = EVENT_GALLERIES[key];
    return {
      slug: g.slug,
      label: g.label,
      cover: g.images[0] || "/images/wyz-crown.png",
      count: g.images.length,
      nsfw: isNsfwGallery(`${g.label} ${g.slug}`),
    };
  });

  return (
    <PageLoadGate label="Loading event galleries">
    <div className="min-h-screen bg-[#0A0A0A] pt-28 pb-28 px-6 sm:px-10 lg:px-16">
      <h1 className="font-heading font-black text-white text-center text-[2rem] sm:text-[2.6rem] tracking-[0.1em] uppercase mb-4">
        Event Galleries
      </h1>
      <p className="text-white/50 text-center mb-12 max-w-2xl mx-auto">
        Every event we have shot, in one place. Pick an event to browse the full set.
      </p>

      {/* LA-first: current 2026 FD Photo Studio mixers (video recaps + photo highlights) */}
      <Link
        href="/events/photo-mixers"
        className="group block max-w-[110rem] mx-auto mb-16 border border-white/10 hover:border-[#DF3131] rounded-xl overflow-hidden bg-white/[0.03] transition-colors"
      >
        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_1fr]">
          <div className="relative aspect-[16/9] lg:aspect-auto lg:min-h-[320px] bg-black overflow-hidden">
            <Image
              src="/images/photo-mixers/FD_ART_1_001.webp"
              alt="FD Photo Mixers in Los Angeles"
              fill
              sizes="(max-width: 1024px) 100vw, 55vw"
              className="object-cover group-hover:scale-[1.02] transition-transform duration-500"
            />
          </div>
          <div className="p-6 sm:p-8 flex flex-col items-center justify-center text-center">
            <p className="text-[#DF3131] text-[11px] font-bold tracking-[0.2em] uppercase mb-2 text-center">Los Angeles · 2026</p>
            <h2 className="text-white font-heading font-bold uppercase tracking-[0.08em] text-[1.25rem] sm:text-[1.6rem] mb-2 text-center">
              FD Photo Mixers
            </h2>
            <p className="text-white/60 text-sm leading-relaxed mb-4 text-center">
              {PHOTO_MIXERS_RAW.length} mixer recaps from FD Photo Studio in DTLA, plus mixer photo highlights.
              Newest LA event coverage, updated as we shoot.
            </p>
            <span className="text-white text-[12px] font-bold tracking-[0.12em] uppercase group-hover:text-[#DF3131] transition-colors text-center">
              View mixers &rarr;
            </span>
          </div>
        </div>
      </Link>

      <div className="max-w-[110rem] mx-auto mb-6 text-center">
        <p className="text-[#DF3131] text-[11px] font-bold tracking-[0.2em] uppercase mb-2 text-center">Chicago roots + client events</p>
        <h2 className="text-white font-heading font-bold uppercase tracking-[0.08em] text-[1.25rem] sm:text-[1.5rem] text-center">
          Event Photo Galleries
        </h2>
      </div>

      <EventGalleryGrid galleries={galleries} />

      <div className="text-center mt-14">
        <Link href="/events" className="text-white/55 hover:text-[#DF3131] text-sm transition-colors">
          Back to Events
        </Link>
      </div>
    </div>
    </PageLoadGate>
  );
}
