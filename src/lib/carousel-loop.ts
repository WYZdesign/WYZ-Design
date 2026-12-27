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

// The home carousels follow a fixed cycle: 3 photography tiles then 1 logo-intro
// video. If a single tile fails to preload or gets flagged, dropping just that
// tile would turn one cycle into 2 photos + video (or a video with no lead-in)
// and break the rhythm. These helpers drop or keep whole aligned cycles so the
// 3+1 pattern is preserved no matter what happens to one asset.
export function keepIntactCycles<T>(items: T[], oks: boolean[], cycleLen = 4): T[] {
  if (items.length === 0) return items;
  if (items.length % cycleLen !== 0) {
    const kept = items.filter((_, i) => oks[i] !== false);
    return kept.length > 0 ? kept : items;
  }
  const kept: T[] = [];
  for (let i = 0; i < items.length; i += cycleLen) {
    let intact = true;
    for (let j = 0; j < cycleLen; j++) {
      if (!oks[i + j]) {
        intact = false;
        break;
      }
    }
    if (intact) kept.push(...items.slice(i, i + cycleLen));
  }
  return kept.length > 0 ? kept : items;
}

export function dropCycleContaining<T>(items: T[], index: number, cycleLen = 4): T[] {
  if (index < 0 || index >= items.length) return items;
  if (items.length % cycleLen !== 0) {
    const next = items.filter((_, i) => i !== index);
    return next.length > 0 ? next : items;
  }
  const start = index - (index % cycleLen);
  const next = items.filter((_, i) => i < start || i >= start + cycleLen);
  // Never leave the list empty; if this was the only cycle, drop just the tile.
  return next.length > 0 ? next : items.filter((_, i) => i !== index);
}
