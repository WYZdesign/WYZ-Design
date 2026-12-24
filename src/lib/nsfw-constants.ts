/**
 * NSFW content gating configuration and utilities.
 *
 * Bodypaint is the primary gated category. Boudoir/lingerie are also gated.
 * Individual images within any category can be auto-detected as NSFW by the
 * client-side nsfwjs scanner, or manually flagged via the admin panel.
 */

/** Categories that are gated at the album level (always blurred + age-gated). */
// 2026-12-19 (Claude): was ["Intimate", "Bodypaint"] -- "Intimate" is a
// stale name. The real category (in CATEGORY_ALBUMS/CATEGORY_META, see
// src/lib/data/photography-category.ts) is "Boudoir", and nothing in that
// data ever used "Intimate", so this comparison always failed and the
// entire Boudoir category was rendering completely ungated: no age
// verification, no NSFW blur, no eager-load fix on its rows. This name is
// also why the main /photography page's "Intimate" tile linked to an
// empty category page while the real, populated Boudoir page sat
// unlinked -- see src/lib/data/photography.ts for that half of the fix.
export const NSFW_CATEGORIES = ["Boudoir", "Bodypaint"];

/** Threshold for classifying an image as NSFW (Porn + Sexy combined confidence). */
export const NSFW_CONFIDENCE_THRESHOLD = 0.65;

/** Check if a category is NSFW-gated */
export function isNsfwCategory(category: string): boolean {
  return NSFW_CATEGORIES.some(
    (c) => c.toLowerCase() === category.toLowerCase()
  );
}

/**
 * Check whether an asset path or gallery name refers to gated NSFW material
 * (bodypaint / boudoir / nudity). Used to keep those images out of public
 * ungated surfaces (home carousel) and to gate matching galleries.
 */
export function isNsfwPath(src: string): boolean {
  return /(?:^|[/_.\-\s])(bodypaint|boudoir|nude|nudity|topless|lingerie)(?:[/_.\-\s]|$)/i.test(src);
}

/** Gallery slugs explicitly known to contain nudity/partial nudity, even when
 *  the event name itself has no NSFW keyword (e.g. "BoW 3"). */
export const NSFW_GALLERY_SLUGS = ["event-bodypaint", "bow-3"];

/** Check whether an event gallery or album label should be age-gated. */
export function isNsfwGallery(text: string): boolean {
  const low = text.toLowerCase();
  if (NSFW_GALLERY_SLUGS.some((slug) => low.includes(slug))) return true;
  return /bodypaint|boudoir|nude|nudity|topless|lingerie/i.test(text);
}