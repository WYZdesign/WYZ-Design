import { isNsfwPath } from "@/lib/nsfw-constants";
import { HOME_CAROUSEL_POOLS } from "./mixed-carousel";
import { readKnownFlaggedSrcs } from "@/lib/nsfw-flags";

// Real catalog assets for the /photography page carousels.
// 2026-12-25 (Claude): per direct instruction, every carousel on the
// photography page is photography-only now -- no graphic-design tiles mixed
// in. PHOTOGRAPHY_CAROUSEL_DESIGNS stays defined/exported below only because
// nothing else in the file needed removing to drop it from the rows (see
// buildRow), not because it's still used for the page's carousels.
// 2026-12-24 (site session): Torree's rules for these carousels:
// - no image may repeat anywhere across all carousels on the page
// - every carousel loops forever with no blank gaps
// The three photo pools below are the original Carousel 1/2/3 images minus the
// 7 Featured Model covers (those live in their own rotating cards carousel).
// buildPhotographyCarousels() partitions the per-row photo pools into
// disjoint rows. The page uses shuffleOnMount on each row, which shuffles
// the row's own order and therefore keeps cross-carousel uniqueness intact.

export type PhotographyCarouselItem = {
  src: string;
  type: "photography" | "design";
};


export const FEATURED_MODEL_COVERS = [
  "/images/photography/carousel_3/wix_0283.jpg",
  "/images/photography/carousel_3/wix_0285.jpg",
  "/images/photography/carousel_3/wix_0287.jpg",
  "/images/photography/carousel_3/wix_0289.jpg",
  "/images/photography/carousel_3/wix_0291.jpg",
  "/images/photography/carousel_3/wix_0296.jpg",
  "/images/photography/carousel_3/wix_0298.jpg",
];


export const PHOTO_POOL_1 = [
  "/images/photography/carousel_1/wix_0216.jpg",
  "/images/photography/carousel_1/wix_0166.jpg",
  "/images/photography/carousel_1/wix_0168.jpg",
  "/images/photography/carousel_1/wix_0169.jpg",
  "/images/photography/carousel_1/wix_0174.jpg",
  "/images/photography/carousel_1/wix_0176.jpg",
  "/images/photography/carousel_1/wix_0181.jpg",
  "/images/photography/carousel_1/wix_0184.jpg",
  "/images/photography/carousel_1/wix_0188.jpg",
  "/images/photography/carousel_1/wix_0192.jpg",
  "/images/photography/carousel_1/wix_0195.jpg",
  "/images/photography/carousel_1/wix_0198.jpg",
  "/images/photography/carousel_1/wix_0199.jpg",
  "/images/photography/carousel_1/wix_0200.jpg",
  "/images/photography/carousel_1/wix_0201.jpg",
  "/images/photography/carousel_1/wix_0203.jpg",
  "/images/photography/carousel_1/wix_0207.jpg",
  "/images/photography/carousel_1/wix_0210.jpg",
  "/images/photography/carousel_1/wix_0212.jpg",
  "/images/photography/carousel_1/wix_0213.jpg",
  "/images/photography/carousel_1/wix_0429.jpg",
  "/images/photography/carousel_1/wix_0431.jpg",
  "/images/photography/carousel_1/wix_0432.jpg",
  "/images/photography/carousel_1/wix_0434.jpg",
  "/images/photography/carousel_1/wix_0438.jpg",
  "/images/photography/carousel_1/wix_0440.jpg",
  "/images/photography/carousel_1/wix_0444.jpg",
  "/images/photography/carousel_1/wix_0445.jpg",
  "/images/photography/carousel_1/wix_0446.jpg",
];


export const PHOTO_POOL_2 = [
  "/images/photography/carousel_2/wix_0281.jpg",
  "/images/photography/carousel_2/wix_0219.jpg",
  "/images/photography/carousel_2/wix_0222.jpg",
  "/images/photography/carousel_2/wix_0224.jpg",
  "/images/photography/carousel_2/wix_0225.jpg",
  "/images/photography/carousel_2/wix_0227.jpg",
  "/images/photography/carousel_2/wix_0231.jpg",
  "/images/photography/carousel_2/wix_0234.jpg",
  "/images/photography/carousel_2/wix_0235.jpg",
  "/images/photography/carousel_2/wix_0240.jpg",
  "/images/photography/carousel_2/wix_0242.jpg",
  "/images/photography/carousel_2/wix_0243.jpg",
  "/images/photography/carousel_2/wix_0245.jpg",
  "/images/photography/carousel_2/wix_0257.jpg",
  "/images/photography/carousel_2/wix_0259.jpg",
  "/images/photography/carousel_2/wix_0261.jpg",
  "/images/photography/carousel_2/wix_0264.jpg",
  "/images/photography/carousel_2/wix_0266.jpg",
  "/images/photography/carousel_2/wix_0273.jpg",
  "/images/photography/carousel_2/wix_0278.jpg",
  "/images/photography/carousel_2/wix_0447.jpg",
  "/images/photography/carousel_2/wix_0448.jpg",
  "/images/photography/carousel_2/wix_0331.jpg",
  "/images/photography/carousel_2/wix_0333.jpg",
  "/images/photography/carousel_2/wix_0334.jpg",
  "/images/photography/carousel_2/wix_0338.jpg",
  "/images/photography/carousel_2/wix_0341.jpg",
  "/images/photography/carousel_2/wix_0348.jpg",
  "/images/photography/carousel_2/wix_0350.jpg",
];


export const PHOTO_POOL_3 = [
  "/images/photography/carousel_3/wix_0329.jpg",
  "/images/photography/carousel_3/wix_0283.jpg",
  "/images/photography/carousel_3/wix_0285.jpg",
  "/images/photography/carousel_3/wix_0287.jpg",
  "/images/photography/carousel_3/wix_0289.jpg",
  "/images/photography/carousel_3/wix_0291.jpg",
  "/images/photography/carousel_3/wix_0294.jpg",
  "/images/photography/carousel_3/wix_0296.jpg",
  "/images/photography/carousel_3/wix_0298.jpg",
  "/images/photography/carousel_3/wix_0299.jpg",
  "/images/photography/carousel_3/wix_0303.jpg",
  "/images/photography/carousel_3/wix_0305.jpg",
  "/images/photography/carousel_3/wix_0308.jpg",
  "/images/photography/carousel_3/wix_0309.jpg",
  "/images/photography/carousel_3/wix_0311.jpg",
  "/images/photography/carousel_3/wix_0319.jpg",
  "/images/photography/carousel_3/wix_0321.jpg",
  "/images/photography/carousel_3/wix_0324.jpg",
  "/images/photography/carousel_3/wix_0326.jpg",
  "/images/photography/carousel_3/wix_0328.jpg",
  "/images/photography/carousel_3/wix_0352.jpg",
  "/images/photography/carousel_3/wix_0353.jpg",
  "/images/photography/carousel_3/wix_0355.jpg",
  "/images/photography/carousel_3/wix_0356.jpg",
  "/images/photography/carousel_3/wix_0360.jpg",
  "/images/photography/carousel_3/wix_0361.jpg",
  "/images/photography/carousel_3/wix_0366.jpg",
  "/images/photography/carousel_3/wix_0369.jpg",
  "/images/photography/carousel_3/wix_0371.jpg",
];


export const PHOTOGRAPHY_CAROUSEL_DESIGNS = [
  "/images/designs/cover_art_jpegs/Ahmad Cover Art.jpg",
  "/images/designs/cover_art_jpegs/Back Outside Cover.jpg",
  "/images/designs/cover_art_jpegs/Better Than You Art.jpg",
  "/images/designs/cover_art_jpegs/By All Means Final Draft.jpg",
  "/images/designs/cover_art_jpegs/Cold City Cover Art.jpg",
  "/images/designs/cover_art_jpegs/diff type.jpg",
  "/images/designs/cover_art_jpegs/Drunken Banter rd1.jpg",
  "/images/designs/cover_art_jpegs/FEAR-LESS cover.jpg",
  "/images/designs/cover_art_jpegs/Gorgeous Art 1.jpg",
  "/images/designs/cover_art_jpegs/HBD Cover Art.jpg",
  "/images/designs/cover_art_jpegs/Hours Art.jpg",
  "/images/designs/cover_art_jpegs/Hustle Up Cover Art.jpg",
  "/images/designs/cover_art_jpegs/J U M P art 1.jpg",
  "/images/designs/cover_art_jpegs/lean cover art.jpg",
  "/images/designs/cover_art_jpegs/Lights Out RD.jpg",
  "/images/designs/cover_art_pngs/MaekUpSex (Cover).webp",
  "/images/designs/cover_art_jpegs/Merry Go Round Cover Art.jpg",
  "/images/designs/cover_art_jpegs/Nostalgia Cover.jpg",
  "/images/designs/cover_art_pngs/Portrait (final).webp",
  "/images/designs/cover_art_jpegs/Real Love Cover.jpg",
  "/images/designs/cover_art_jpegs/Running Game Cover Art.jpg",
  "/images/designs/cover_art_jpegs/Smoke Session_jpegs_Smoke Session.jpg.jpg",
  "/images/designs/cover_art_jpegs/Superman Love.jpg",
  "/images/designs/cover_art_jpegs/This Odu - Been On ft. Christí_jpegs_This Odu - Been On ft. Christí.jpg.jpg",
  "/images/designs/logos_pngs/009 Logo.webp",
  "/images/designs/logos_jpegs/AAM Logo.jpg",
  "/images/designs/logos_jpegs/AP Logo.jpg",
  "/images/designs/logos_pngs/Basketball Jones 2 (textured).webp",
  "/images/designs/logos_jpegs/BELLEZA_jpegs_BELLEZA.jpg.jpg",
  "/images/designs/logos_jpegs/blah (2)_jpegs_blah (2).jpg.jpg",
  "/images/designs/logos_jpegs/Crush Mode Tee.jpg",
  "/images/designs/logos_pngs/DG Logo (rd2).webp",
  "/images/designs/logos_jpegs/Dreamland Theatre.jpg",
  "/images/designs/logos_jpegs/Exotic Logo Draft.jpg",
  "/images/designs/logos_jpegs/Flacco rd.jpg",
  "/images/designs/logos_jpegs/GNP Logo (Bevel).jpg",
  "/images/designs/logos_pngs/Greedy Grinch.png",
  "/images/designs/logos_jpegs/IMG_09921_jpegs_IMG_09921.jpg.jpg",
  "/images/designs/logos_jpegs/JRE3Y Logo.jpg",
  "/images/designs/logos_pngs/Kahari (name)_pngs_Kahari (name).png.png",
  "/images/designs/logos_jpegs/Logo (gradient).jpg",
  "/images/designs/logos_jpegs/Members.jpg",
  "/images/designs/logos_pngs/Nomadic Breed Logo (black).png",
  "/images/designs/logos_jpegs/PornEstrella Draft.jpg",
  "/images/designs/logos_pngs/PornEstrella Final_pngs_PornEstrella Final.png.png",
  "/images/designs/logos_pngs/Selfie Bubble Vector Logo.webp",
  "/images/designs/logos_jpegs/SoberlessLogo3.jpg",
  "/images/designs/logos_pngs/Studio One Ink blaaaah.png",
  "/images/designs/flyers_jpegs/Acoustic Show Flyer.jpg",
  "/images/designs/flyers_jpegs/Action Sack vol. 3.jpg",
  "/images/designs/flyers_jpegs/B.Y.O.C. flyer.jpg",
  "/images/designs/flyers_pngs/BPRS (Website).webp",
  "/images/designs/flyers_pngs/C.O. Reloaded Vol. 3 flyer.webp",
  "/images/designs/flyers_pngs/C.O. vol 6 (square).webp",
  "/images/designs/flyers_pngs/Chronotopia Flyer (January).webp",
  "/images/designs/flyers_pngs/Creative Cloud Event Flyer.webp",
  "/images/designs/flyers_jpegs/Creative Oasis flyer (facebook).jpg",
  "/images/designs/flyers_pngs/drums_pngs_drums.png.webp",
  "/images/designs/flyers_jpegs/Flyer template 1_jpegs_Flyer template 1.jpg.jpg",
  "/images/designs/flyers_jpegs/277686505_1180424752709909_3175806017612160137_n_jpegs_277686505_1180424752709909_3175806017612160137_n.jpg.jpg",
  "/images/designs/flyers_jpegs/Frequinox Flyer vol. 3 flyer.jpg",
  "/images/designs/flyers_jpegs/GFT Banner2.jpg",
  "/images/designs/flyers_pngs/Halloween Fest Flyer.webp",
  "/images/designs/flyers_jpegs/Halloween Flyer draft (flyer).jpg",
  "/images/designs/flyers_pngs/Kahari Flyer draft.webp",
  "/images/designs/flyers_pngs/Local Love Reloaded (1).webp",
  "/images/designs/flyers_jpegs/Local Love Vol. 5.jpg",
  "/images/designs/flyers_jpegs/New Millennium Bounce Flyer.jpg",
  "/images/designs/flyers_jpegs/PD Flyer.jpg",
  "/images/designs/flyers_jpegs/Secret Stash (Event).jpg",
  "/images/designs/flyers_jpegs/Steady Baked Flyer 5.jpg",
  "/images/designs/flyers_pngs/Summer Showcase '22 Flyer Draft (Artfinix)5.webp",
];


// 2027-01-01: full unique candidate pool for the photography page carousels.
// The curated wix_* pools (80 non-featured unique) come first, with the
// already-public-safe model/hero pool as overflow so flagged unsafes can be
// swapped in place without ever shrinking a row or repeating a photo.
const FEATURED_COVER_SET = new Set(FEATURED_MODEL_COVERS);
const PHOTO_BASE_POOL = Array.from(new Set([...PHOTO_POOL_1, ...PHOTO_POOL_2, ...PHOTO_POOL_3]))
  .filter((src) => !FEATURED_COVER_SET.has(src) && !isNsfwPath(src));
const PHOTO_BASE_SET = new Set(PHOTO_BASE_POOL);
const PHOTO_EXTRA_POOL = HOME_CAROUSEL_POOLS.photography.filter(
  (src) => !FEATURED_COVER_SET.has(src) && !PHOTO_BASE_SET.has(src)
);
export const PHOTOGRAPHY_CAROUSEL_POOL = [...PHOTO_BASE_POOL, ...PHOTO_EXTRA_POOL];

// 2026-12-25: raised from 15 -- rows no longer spend half their slots on
// design tiles, so there's room for more real photos per row. Each pool is
// capped by whatever unique non-featured photos it actually has (20-24), so
// pickPhotos() stops early rather than ever repeating within a row.
const PHOTO_COUNT_PER_ROW = 24;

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

function buildPhotographyCarousels(): [
  PhotographyCarouselItem[],
  PhotographyCarouselItem[],
  PhotographyCarouselItem[]
] {
  const featured = new Set(FEATURED_MODEL_COVERS);
  const used = new Set<string>(featured);
  const pickPhotos = (pool: string[], seed: number) => {
    const out: string[] = [];
    for (const src of seededShuffle(pool, seed)) {
      if (!used.has(src) && !isNsfwPath(src)) {
        used.add(src);
        out.push(src);
        if (out.length === PHOTO_COUNT_PER_ROW) break;
      }
    }
    return out;
  };
  const photos1 = pickPhotos(PHOTO_POOL_1, 11);
  const photos2 = pickPhotos(PHOTO_POOL_2, 22);
  const photos3 = pickPhotos(PHOTO_POOL_3, 33);
  // 2026-12-25 (Claude): photography-only rows now -- no design interleave.
  const buildRow = (photos: string[]): PhotographyCarouselItem[] =>
    photos.map((src) => ({ src, type: "photography" }));
  return [buildRow(photos1), buildRow(photos2), buildRow(photos3)];
}

const [photoCarousel1, photoCarousel2, photoCarousel3] = buildPhotographyCarousels();

export const PHOTOGRAPHY_CAROUSEL_1 = photoCarousel1;
export const PHOTOGRAPHY_CAROUSEL_2 = photoCarousel2;
export const PHOTOGRAPHY_CAROUSEL_3 = photoCarousel3;

// 2027-01-01: fresh random selection + order across the 3 photography rows on
// every refresh (called client-side after mount; SSR keeps the deterministic
// constants above). Draws from the full combined pool, excludes the Featured
// Model covers + NSFW paths, and partitions into 3 disjoint rows so no image
// repeats anywhere on the page in that refresh.
export function makeRandomPhotographyCarousels(): [
  PhotographyCarouselItem[],
  PhotographyCarouselItem[],
  PhotographyCarouselItem[]
] {
  const flagged = readKnownFlaggedSrcs();
  const shuffle = <T,>(arr: T[]): T[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };
  // Curated photos first, then the public-safe overflow pool, skipping
  // anything nsfwjs already flagged on an earlier visit.
  const pool = [
    ...shuffle(PHOTO_BASE_POOL.filter((src) => !flagged.has(src))),
    ...shuffle(PHOTO_EXTRA_POOL.filter((src) => !flagged.has(src))),
  ];
  const toRow = (srcs: string[]): PhotographyCarouselItem[] => srcs.map((src) => ({ src, type: "photography" }));
  // Same row lengths as the deterministic set (24 / 24 / 22) so density and
  // the >=20 <=24 per-row design rule stay intact.
  return [toRow(pool.slice(0, 24)), toRow(pool.slice(24, 48)), toRow(pool.slice(48, 70))];
}
