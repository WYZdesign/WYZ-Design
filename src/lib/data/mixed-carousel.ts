import { HERO_IMAGES_RAW, DESIGN_SHOWCASE_RAW, MODELS_RAW_RECORDS, CLIENT_LOGOS_RAW, LOGO_INTROS_RAW } from "./home";
import { isNsfwPath } from "@/lib/nsfw-constants";

// Gallery order: photography -> graphic (design) -> intro video, repeating
// in that exact order on every home-page carousel. Which photo / design /
// intro lands in each slot of its type is shuffled (seeded here for SSR,
// reshuffled on the client by SmoothCarousel's shuffleOnMount -- see below),
// but the 3-way pattern itself never changes.
// 2026-12-23 (Claude): per direct instruction, dropped the DIY event recap
// video slot from this cycle entirely (it's still used on its own, on
// purpose, on /events and /events/diy-shows via DIY_HERO_CLIPS -- only the
// HOME carousels' cycle changes here). This was a 4-way photo -> diy-video
// -> design -> logo-intro cycle; it's back to the 3-way photo -> graphic ->
// intro-video shape, just with "design" doing double duty as the "graphic"
// slot (DESIGN_SHOWCASE_RAW already is the site's graphic/design imagery).
// Client logos are NOT part of this gallery -- they have their own strip
// (LogoCarousel), re-exported below for that use.

export type GalleryType = "photography" | "design" | "logo-intro";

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
const logoIntroPool = Array.from(new Set(LOGO_INTROS_RAW));

// 2026-12-23 (Claude): back to a 3-way photo -> graphic -> intro-video
// cycle (dropped the diy-recap-video slot the 2026-12-19 change added --
// see the GalleryType comment above). rounds moved to 20 (was 15 for the
// 4-way cycle = 60 tiles/carousel; 20 for a 3-way cycle is also 60 tiles),
// so total preload weight per carousel is unchanged.
export function buildOrderedGallery(seed: number, rounds = 20): MixedCarouselItem[] {
  const photos = seededShuffle(photoPool, seed * 3 + 1);
  const designs = seededShuffle(designPool, seed * 5 + 2);
  const logoIntros = seededShuffle(logoIntroPool, seed * 11 + 4);
  const out: MixedCarouselItem[] = [];
  for (let i = 0; i < rounds; i++) {
    out.push({ src: photos[(i + seed * 3) % photos.length], type: "photography" });
    out.push({ src: designs[i % designs.length], type: "design" });
    out.push({ src: logoIntros[i % logoIntros.length], type: "logo-intro" });
  }
  return out;
}

export const MIXED_CAROUSEL_1 = buildOrderedGallery(1);
export const MIXED_CAROUSEL_2 = buildOrderedGallery(2);
export const MIXED_CAROUSEL_3 = buildOrderedGallery(3);

export { HERO_IMAGES_RAW, DESIGN_SHOWCASE_RAW, MODELS_RAW_RECORDS, CLIENT_LOGOS_RAW };
