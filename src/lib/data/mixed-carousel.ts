import { HERO_IMAGES_RAW, DESIGN_SHOWCASE_RAW, MODELS_RAW_RECORDS, CLIENT_LOGOS_RAW } from "./home";

// Gallery order: photography, design, video, repeating. Which photo / design /
// video lands in each slot is shuffled (seeded here for SSR, reshuffled on the
// client by SmoothCarousel's shuffleOnMount), but the pattern never changes.
// Client logos are NOT part of the gallery carousels (they have their own strip).
import { LOGO_INTROS_RAW } from "./home";

export type GalleryType = "photography" | "design" | "video";

export interface MixedCarouselItem {
  src: string;
  type: GalleryType;
  alt?: string;
}

function seededShuffle<T>(array: T[], seed: number): T[] {
  const arr = [...array];
  let s = seed;
  const random = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const photoPool = Array.from(new Set([...HERO_IMAGES_RAW, ...MODELS_RAW_RECORDS]));
const designPool = Array.from(new Set(DESIGN_SHOWCASE_RAW));
const videoPool = Array.from(new Set(LOGO_INTROS_RAW));

// 2026-12-10 (Claude): rounds was 8 -- only 8 photos / 8 designs / 8 videos
// (24 tiles total) ever appeared in a given carousel, no matter how many
// hundreds of photos/designs/videos actually exist in the pools below, and
// that same small slice was it forever (module-level build, not reshuffled
// per visit beyond swapping which tile sits in which slot). Per direct
// instruction ("tons of pics... should never... be redundant"), bumped to
// 20: the videoPool (the smallest of the three, ~21 items) is the ceiling
// for how far this can go before the `i % pool.length` indexing below would
// start repeating within a single carousel, so 20 is as much real variety
// as can be squeezed in without reintroducing duplicates, while keeping the
// per-carousel preload (SmoothCarousel waits on every tile before showing
// anything) bounded rather than ballooning toward slow/gappy loading.
export function buildOrderedGallery(seed: number, rounds = 20): MixedCarouselItem[] {
  const photos = seededShuffle(photoPool, seed * 3 + 1);
  const designs = seededShuffle(designPool, seed * 5 + 2);
  const videos = seededShuffle(videoPool, seed * 7 + 3);
  const out: MixedCarouselItem[] = [];
  for (let i = 0; i < rounds; i++) {
    out.push({ src: photos[(i + seed * 3) % photos.length], type: "photography" });
    out.push({ src: designs[i % designs.length], type: "design" });
    out.push({ src: videos[i % videos.length], type: "video" });
  }
  return out;
}

export const MIXED_CAROUSEL_1 = buildOrderedGallery(1);
export const MIXED_CAROUSEL_2 = buildOrderedGallery(2);
export const MIXED_CAROUSEL_3 = buildOrderedGallery(3);

export { HERO_IMAGES_RAW, DESIGN_SHOWCASE_RAW, MODELS_RAW_RECORDS, CLIENT_LOGOS_RAW };
