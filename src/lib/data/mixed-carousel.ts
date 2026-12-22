import { HERO_IMAGES_RAW, DESIGN_SHOWCASE_RAW, MODELS_RAW_RECORDS, CLIENT_LOGOS_RAW, LOGO_INTROS_RAW } from "./home";
import { DIY_HERO_CLIPS } from "./events";
import { isNsfwPath } from "@/lib/nsfw-constants";

// Gallery order: photo (photography) -> diy event recap video -> design ->
// logo intro, repeating in that exact order on every home-page carousel.
// Which photo / clip / design / intro lands in each slot of its type is
// shuffled (seeded here for SSR, reshuffled on the client by SmoothCarousel's
// shuffleOnMount), but the 4-way pattern itself never changes.
// Client logos are NOT part of this gallery -- they have their own strip
// (LogoCarousel), re-exported below for that use.

export type GalleryType = "photography" | "diy-video" | "design" | "logo-intro";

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

// The home carousel is a public, ungated surface: never pull gated NSFW
// photos (bodypaint / boudoir / nudity) into it. Those stay behind the age
// gate on /photography and /model-archive.
const photoPool = Array.from(new Set([...HERO_IMAGES_RAW, ...MODELS_RAW_RECORDS])).filter((src) => !isNsfwPath(src));
const designPool = Array.from(new Set(DESIGN_SHOWCASE_RAW)).filter((src) => !isNsfwPath(src));
const diyVideoPool = Array.from(new Set(DIY_HERO_CLIPS));
const logoIntroPool = Array.from(new Set(LOGO_INTROS_RAW));

// 2026-12-19 (Claude): per direct instruction, the 3-way photo/design/video
// round-robin became a 4-way photo -> diy-recap-video -> design -> logo-intro
// cycle (the old "video" category was actually sourced from logo-intro clips,
// not real DIY recap footage -- diyVideoPool now pulls the real thing from
// DIY_HERO_CLIPS, the pre-cut 30s/silent/<=1280px hero copies built for
// exactly this kind of always-on looping strip). rounds stays at 15 (was 20
// for a 3-way cycle = 60 tiles/carousel; 15 for a 4-way cycle = 60 tiles too,
// same preload weight) so SmoothCarousel's wait-for-everything-before-reveal
// doesn't get slower than before. diyVideoPool is the smallest pool (13) so
// it repeats a couple of times across 15 rounds -- on a long horizontally
// scrolling strip that's never noticeable, and it's a better trade than
// starving preload by pulling the round count down to 13.
export function buildOrderedGallery(seed: number, rounds = 15): MixedCarouselItem[] {
  const photos = seededShuffle(photoPool, seed * 3 + 1);
  const designs = seededShuffle(designPool, seed * 5 + 2);
  const diyVideos = seededShuffle(diyVideoPool, seed * 7 + 3);
  const logoIntros = seededShuffle(logoIntroPool, seed * 11 + 4);
  const out: MixedCarouselItem[] = [];
  for (let i = 0; i < rounds; i++) {
    out.push({ src: photos[(i + seed * 3) % photos.length], type: "photography" });
    out.push({ src: diyVideos[i % diyVideos.length], type: "diy-video" });
    out.push({ src: designs[i % designs.length], type: "design" });
    out.push({ src: logoIntros[i % logoIntros.length], type: "logo-intro" });
  }
  return out;
}

export const MIXED_CAROUSEL_1 = buildOrderedGallery(1);
export const MIXED_CAROUSEL_2 = buildOrderedGallery(2);
export const MIXED_CAROUSEL_3 = buildOrderedGallery(3);

export { HERO_IMAGES_RAW, DESIGN_SHOWCASE_RAW, MODELS_RAW_RECORDS, CLIENT_LOGOS_RAW };
