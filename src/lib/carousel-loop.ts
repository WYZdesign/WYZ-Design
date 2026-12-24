// Shared math for every JS-driven infinite carousel loop.
//
// 2026-12-24 (site session): the old loops used `track.scrollWidth / copies`
// as the wrap period. Flex `gap` and trailing padding make that fraction
// slightly smaller than a real copy, so every wrap jumped by a few pixels,
// and right-moving carousels translated the track into positive X while the
// track started at X=0, exposing blank space on the left edge for most of
// each cycle. Both read as gaps/spaces in the strip.
//
// Measure one period from real DOM child offsets (the distance from the first
// tile of copy 1 to the first tile of copy 2, which includes the exact gap
// between items and across the copy boundary), render enough copies to cover
// the viewport plus one extra full period, and keep the translate offset in
// (-period, 0] for both directions.

/** Distance from the first child of copy 1 to the first child of copy 2. */
export function getLoopPeriod(track: HTMLElement, itemsPerCopy: number, copies: number): number {
  if (itemsPerCopy > 0 && copies >= 2) {
    const kids = track.children;
    if (kids.length >= itemsPerCopy * 2) {
      const first = kids[0] as HTMLElement;
      const next = kids[itemsPerCopy] as HTMLElement;
      const span = next.offsetLeft - first.offsetLeft;
      if (span > 0) return span;
    }
  }
  const fallback = track.scrollWidth / Math.max(1, copies);
  return fallback > 0 ? fallback : 0;
}

/** Copies needed so the viewport is always covered while offset sits at -period. */
export function requiredCopies(containerWidth: number, period: number, min = 2): number {
  if (!(containerWidth > 0) || !(period > 0)) return min;
  return Math.max(min, Math.ceil(containerWidth / period) + 1);
}

/** Keep a translateX offset in (-period, 0] so no edge of the track is exposed. */
export function wrapLoopOffset(offset: number, period: number): number {
  if (!(period > 0) || !Number.isFinite(offset)) return 0;
  let o = offset % period;
  if (o > 0) o -= period;
  if (o < -period) o += period;
  // Normalize -0 to 0 at exact period multiples; both show the identical copy.
  return o === 0 ? 0 : o;
}
