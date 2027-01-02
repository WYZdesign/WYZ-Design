// Shared helper for building Next.js image-optimizer URLs.
//
// Next only accepts widths from its configured `images.deviceSizes` +
// `images.imageSizes` and qualities from `images.qualities`; any other value
// returns HTTP 400 INVALID_IMAGE_OPTIMIZE_REQUEST. Every caller that builds
// /_next/image URLs by hand should go through here so widths are snapped and
// remote hosts are checked against the allow-list instead of guessing.

export const OPTIMIZER_WIDTHS = [
  16, 32, 48, 64, 96, 128, 256, 384, 640, 750, 828, 1080, 1200, 1920,
] as const;

export const OPTIMIZER_QUALITIES = [75] as const;

// Apostrophes and ampersands are fine once percent-encoded inside the `url`
// param (verified live: Bri'Yanna and Hope & Pray optimize to AVIF cleanly).
const OPTIMIZER_UNSAFE = /[?#]/;

// Mirrors next.config.mjs images.remotePatterns.
const OPTIMIZER_REMOTE_PATTERNS: RegExp[] = [
  /^https:\/\/images\.unsplash\.com\//,
  /^https:\/\/res\.cloudinary\.com\//,
  /^https:\/\/lh3\.googleusercontent\.com\//,
  /^https:\/\/[^/]+\.googleusercontent\.com\//,
  /^https:\/\/images\.printful\.com\//,
  /^https:\/\/files\.cdn\.printful\.com\//,
  /^https:\/\/ccznkpcmpadgftqhwvdx\.supabase\.co\/storage\/v1\/object\/public\/portfolio\//,
  /^https:\/\/minio\.wyzmind\.tech\/m9333\//,
];

export function snapImageWidth(width: number): number {
  if (!Number.isFinite(width) || width <= 0) return 1080;
  let best: number = OPTIMIZER_WIDTHS[0];
  for (const candidate of OPTIMIZER_WIDTHS) {
    if (Math.abs(candidate - width) < Math.abs(best - width)) best = candidate;
  }
  return best;
}

export function snapImageQuality(quality: number): number {
  return (OPTIMIZER_QUALITIES as readonly number[]).includes(quality) ? quality : OPTIMIZER_QUALITIES[0];
}

function encodePath(p: string): string {
  // encodeURIComponent leaves ' literal; percent-encode it too so filenames
  // like Bri'Yanna-194.JPG work through both the optimizer and static path.
  return p.split("/").map((seg) => encodeURIComponent(seg).replace(/'/g, "%27")).join("/");
}

function normalizePath(src: string): string {
  try { return decodeURIComponent(src); } catch { return src; }
}

export function isOptimizableRemote(src: string): boolean {
  return OPTIMIZER_REMOTE_PATTERNS.some((re) => re.test(src));
}

export const FINISH_VARIANT_WIDTHS = [640, 1080, 1920] as const;

/** Base path for our prebuilt responsive variants: /images/x/name.jpg -> /images/x/name */
export function localImageVariantBase(src: string): string | null {
  if (!src || !src.startsWith("/images/")) return null;
  // Decode first: callers may hand us an already-encoded staticSrc() path
  // (e.g. "TED%20%2B%20SYLVIA/...") and localVariantSrcSet encodes the base
  // again -- without this, "+" became %252B and the variant 404'd.
  const clean = normalizePath(src).split("?")[0];
  const slash = clean.lastIndexOf("/");
  const dot = clean.lastIndexOf(".");
  if (dot <= slash) return clean;
  return clean.slice(0, dot);
}

/**
 * srcSet for prebuilt AVIF/WebP variants written by the WYZ media finish
 * pipeline (same folder as the original, e.g. STAR-640.avif / STAR-1080.avif).
 * Returns undefined for remote or unknown paths so callers fall back to the
 * Next optimizer URL.
 */
export function localVariantSrcSet(src: string, fmt: "avif" | "webp"): string | undefined {
  const base = localImageVariantBase(src);
  if (!base) return undefined;
  return FINISH_VARIANT_WIDTHS.map((w) => `${encodePath(base)}-${w}.${fmt} ${w}w`).join(", ");
}

export function hasLocalVariants(src: string): boolean {
  return localImageVariantBase(src) !== null;
}

/**
 * Build a /_next/image URL for a local path or allow-listed remote URL.
 * Returns the original src untouched when it is neither, when the local
 * filename contains optimizer-hostile characters (served statically), or when
 * it is already a data/blob URL.
 */
export function optimizedImageUrl(src: string, width: number, quality = 75): string {
  if (!src) return src;
  const w = snapImageWidth(width);
  const q = snapImageQuality(quality);
  if (src.startsWith("/")) {
    const path = normalizePath(src);
    if (OPTIMIZER_UNSAFE.test(path)) return encodePath(path);
    const encodedPath = encodeURIComponent(path).replace(/'/g, "%27");
    return `/_next/image?url=${encodedPath}&w=${w}&q=${q}`;
  }
  if (src.startsWith("http") && isOptimizableRemote(src)) {
    return `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=${q}`;
  }
  return src;
}
