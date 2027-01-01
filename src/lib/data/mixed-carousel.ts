import { HERO_IMAGES_RAW, DESIGN_SHOWCASE_RAW, MODELS_RAW_RECORDS, CLIENT_LOGOS_RAW, LOGO_INTROS_RAW } from "./home";
import { isNsfwPath } from "@/lib/nsfw-constants";
import { readKnownFlaggedSrcs } from "@/lib/nsfw-flags";

// Gallery order: 3 photography tiles then 1 logo-intro video, repeating
// evenly on every home-page carousel, starting with photography. Which
// photo/intro lands in each slot of its type is shuffled (seeded here for
// SSR, reshuffled per carousel on the client by SmoothCarousel's
// shuffleOnMount), but the 3-photos-per-video pattern never changes.
//
// 2026-12-26: per Torree's direct instruction, the intro videos now appear
// every 3 photos. No design/graphic tiles. designPool/designSet are still
// computed below purely so logoIntroPool keeps excluding anything that's
// also a design asset used elsewhere (keeps the pools disjoint); design
// tiles themselves are not part of the carousel output.
//
// 2026-12-24 (site session): the three home carousels used to build their
// pools independently, so the same asset appeared in two or even all three
// carousels on the same page. Torree's hard rule: no image, design, or video
// may repeat anywhere across the carousels on the page (including within a
// single carousel). Now we partition ONE shuffled set of each type into
// disjoint slices, one slice per carousel.
//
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
  let s = seed >>> 0;
  const random = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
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
// gate on /photography and /model-archive. Also dedupe every pool and keep
// the three pools disjoint so a source can never appear as two types.
const unique = <T,>(arr: T[]) => Array.from(new Set(arr));

// Known explicit photo that slipped past the keyword filter (found live
// during Claude's Round 15 mobile audit). Keep it off the public home
// carousel entirely; NsfwImage scanning remains the safety net for any
// other mis-filed photos.
const HOME_CAROUSEL_EXCLUDED = new Set(["/images/models/CORI/Cori-159.JPG"]);
const photoPool = unique([...HERO_IMAGES_RAW, ...MODELS_RAW_RECORDS]).filter(
  (src) => !isNsfwPath(src) && !HOME_CAROUSEL_EXCLUDED.has(src)
);
const photoSet = new Set(photoPool);
const designPool = unique(DESIGN_SHOWCASE_RAW).filter(
  (src) => !photoSet.has(src) && !isNsfwPath(src)
);
const designSet = new Set(designPool);
const logoIntroPool = unique(LOGO_INTROS_RAW).filter(
  (src) => !photoSet.has(src) && !designSet.has(src)
);

export const HOME_CAROUSEL_POOLS = {
  photography: photoPool,
  design: designPool,
  logoIntro: logoIntroPool,
} as const;

function buildHomeCarousels(): [MixedCarouselItem[], MixedCarouselItem[], MixedCarouselItem[]] {
  const photos = seededShuffle(photoPool, 101);
  const logoIntros = seededShuffle(logoIntroPool, 303);
  const totalCycles = Math.min(Math.floor(photos.length / 3), logoIntros.length);
  const roundsPerCarousel = Math.floor(totalCycles / 3);
  const remainder = totalCycles % 3;

  const carousels: MixedCarouselItem[][] = [];
  let p = 0;
  let v = 0;
  for (let c = 0; c < 3; c++) {
    const rounds = roundsPerCarousel + (c < remainder ? 1 : 0);
    const out: MixedCarouselItem[] = [];
    for (let i = 0; i < rounds; i++) {
      out.push({ src: photos[p++], type: "photography" });
      out.push({ src: photos[p++], type: "photography" });
      out.push({ src: photos[p++], type: "photography" });
      out.push({ src: logoIntros[v++], type: "logo-intro" });
    }
    carousels.push(out);
  }
  return [carousels[0], carousels[1], carousels[2]];
}

const [carousel1, carousel2, carousel3] = buildHomeCarousels();

export const MIXED_CAROUSEL_1 = carousel1;
export const MIXED_CAROUSEL_2 = carousel2;
export const MIXED_CAROUSEL_3 = carousel3;

// 2027-01-01: client-side fresh shuffle on every page load (called from
// home/page.tsx after mount so SSR stays deterministic). Draws a new random
// selection + order from the full photo/video pools every refresh, keeps the
// 3-photos-then-video rhythm, and guarantees no source repeats anywhere
// across the three home carousels in that refresh.
function randomShuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function makeRandomHomeCarousels(): [MixedCarouselItem[], MixedCarouselItem[], MixedCarouselItem[]] {
  // Skip photos nsfwjs already flagged on an earlier visit (persisted cache)
  // so we only pick from the safe pool; runtime replacements handle any new
  // flags discovered during this page load.
  const flagged = readKnownFlaggedSrcs();
  const photos = randomShuffle(photoPool.filter((src) => !flagged.has(src)));
  const logoIntros = randomShuffle(logoIntroPool);
  const totalCycles = Math.min(Math.floor(photos.length / 3), logoIntros.length);
  const roundsPerCarousel = Math.floor(totalCycles / 3);
  const remainder = totalCycles % 3;
  const carousels: MixedCarouselItem[][] = [];
  let p = 0;
  let v = 0;
  for (let c = 0; c < 3; c++) {
    const rounds = roundsPerCarousel + (c < remainder ? 1 : 0);
    const out: MixedCarouselItem[] = [];
    for (let i = 0; i < rounds; i++) {
      out.push({ src: photos[p++], type: "photography" });
      out.push({ src: photos[p++], type: "photography" });
      out.push({ src: photos[p++], type: "photography" });
      out.push({ src: logoIntros[v++], type: "logo-intro" });
    }
    carousels.push(out);
  }
  return [carousels[0], carousels[1], carousels[2]];
}

export { HERO_IMAGES_RAW, DESIGN_SHOWCASE_RAW, MODELS_RAW_RECORDS, CLIENT_LOGOS_RAW };
