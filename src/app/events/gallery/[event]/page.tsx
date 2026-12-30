import type { Metadata } from "next";
import { notFound } from "next/navigation";
import GalleryView from "@/components/GalleryView";
import NsfwGalleryGate from "@/components/NsfwGalleryGate";
import { EVENT_GALLERIES, EVENT_KEYS } from "@/lib/data/event-galleries";
import { isNsfwGallery } from "@/lib/nsfw-constants";

function bySlug(slug: string) {
  return EVENT_KEYS.find((k) => EVENT_GALLERIES[k].slug === slug);
}

export const dynamicParams = false;

export function generateStaticParams() {
  return EVENT_KEYS.map((k) => ({ event: EVENT_GALLERIES[k].slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ event: string }> }): Promise<Metadata> {
  const { event } = await params;
  const key = bySlug(event);
  if (!key) notFound();
  return {
    title: `${EVENT_GALLERIES[key].label} | WYZ Design`,
    description: `Photos from ${EVENT_GALLERIES[key].label}, shot by WYZ Design.`,
    alternates: { canonical: `/events/gallery/${event}` },
  };
}

export default async function EventGalleryPage({ params }: { params: Promise<{ event: string }> }) {
  const { event } = await params;
  const key = bySlug(event);
  if (!key) notFound();
  const g = EVENT_GALLERIES[key];
  const items = g.images.map((src, i) => ({
    src,
    title: `${g.label} - ${String(i + 1).padStart(2, "0")}`,
    sub: "Event",
  }));
  const gated = isNsfwGallery(`${g.label} ${g.slug}`);
  const galleryProps = {
    label: g.label,
    desc: "Event coverage",
    items,
    backHref: "/events/gallery",
    backLabel: "All Event Galleries",
    showFilters: false,
    siblings: [{ href: "/events", label: "Back to Events" }],
  };
  if (gated) return <NsfwGalleryGate {...galleryProps} />;
  // 2026-12-24 (Claude): scanNsfw=true is the safety net for galleries the
  // keyword check (isNsfwGallery, above) doesn't catch -- e.g. "BoW 3" has
  // no NSFW word in its name but its photos included unguarded topless
  // bodypaint shots. Every non-keyword-gated event gallery now runs the
  // same real client-side NSFW scanner the photography pages use, so a
  // mislabeled gallery still gets blurred/gated per-image instead of
  // rendering fully public.
  return <GalleryView {...galleryProps} scanNsfw />;
}
