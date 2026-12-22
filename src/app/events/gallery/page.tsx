import type { Metadata } from "next";
import Link from "next/link";
import { EVENT_GALLERIES, EVENT_KEYS } from "@/lib/data/event-galleries";
import { isNsfwGallery } from "@/lib/nsfw-constants";
import EventGalleryGrid, { type EventGalleryCardData } from "@/components/EventGalleryGrid";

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
    <div className="min-h-screen bg-[#0A0A0A] pt-28 pb-28 px-6 sm:px-10 lg:px-16">
      <h1 className="font-heading font-black text-white text-center text-[2rem] sm:text-[2.6rem] tracking-[0.1em] uppercase mb-4">
        Event Galleries
      </h1>
      <p className="text-white/50 text-center mb-14 max-w-2xl mx-auto">
        Every event we have shot, in one place. Pick an event to browse the full set.
      </p>

      <EventGalleryGrid galleries={galleries} />

      <div className="text-center mt-14">
        <Link href="/events" className="text-white/55 hover:text-[#DF3131] text-sm transition-colors">
          Back to Events
        </Link>
      </div>
    </div>
  );
}
