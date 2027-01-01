import { describe, it, expect } from "vitest";
import { MIXED_CAROUSEL_1, MIXED_CAROUSEL_2, MIXED_CAROUSEL_3, makeRandomHomeCarousels } from "@/lib/data/mixed-carousel";
import {
  FEATURED_MODEL_COVERS,
  PHOTOGRAPHY_CAROUSEL_1,
  PHOTOGRAPHY_CAROUSEL_2,
  PHOTOGRAPHY_CAROUSEL_3,
  makeRandomPhotographyCarousels,
} from "@/lib/data/photography-carousels";
import { getLoopPeriod, requiredCopies, wrapLoopOffset, keepIntactCycles, dropCycleContaining } from "@/lib/carousel-loop";

describe("home carousel rules", () => {
  const carousels = [MIXED_CAROUSEL_1, MIXED_CAROUSEL_2, MIXED_CAROUSEL_3];

  it("shows an intro video every 3 photos in every carousel, no design tiles", () => {
    for (const carousel of carousels) {
      expect(carousel.length).toBeGreaterThan(0);
      expect(carousel.length % 4).toBe(0);
      expect(carousel.map((item) => item.type)).toEqual(
        Array.from({ length: carousel.length / 4 }, () => ["photography", "photography", "photography", "logo-intro"]).flat()
      );
      expect(carousel.filter((item) => item.type === "design").length).toBe(0);
      expect(carousel.filter((item) => item.type === "logo-intro").length).toBe(carousel.length / 4);
    }
  });

  it("never repeats a source within a carousel or across the home page carousels", () => {
    const all = carousels.flat().map((item) => item.src);
    expect(new Set(all).size).toBe(all.length);
    expect(all).not.toContain("/images/models/CORI/Cori-159.JPG");
    for (const carousel of carousels) {
      const srcs = carousel.map((item) => item.src);
      expect(new Set(srcs).size).toBe(srcs.length);
    }
  });
});

describe("photography carousel rules", () => {
  const carousels = [PHOTOGRAPHY_CAROUSEL_1, PHOTOGRAPHY_CAROUSEL_2, PHOTOGRAPHY_CAROUSEL_3];

  it("is photography-only in every row", () => {
    for (const carousel of carousels) {
      expect(carousel.length).toBeGreaterThanOrEqual(20);
      expect(carousel.length).toBeLessThanOrEqual(24);
      expect(carousel.every((item) => item.type === "photography")).toBe(true);
    }
  });

  it("never repeats a source within or across the photography carousels or model cards", () => {
    const featured = new Set(FEATURED_MODEL_COVERS);
    const all = [...carousels.flat().map((item) => item.src), ...FEATURED_MODEL_COVERS];
    expect(new Set(all).size).toBe(all.length);
    for (const carousel of carousels) {
      const srcs = carousel.map((item) => item.src);
      expect(new Set(srcs).size).toBe(srcs.length);
      expect(srcs.some((src) => featured.has(src))).toBe(false);
    }
  });
});

describe("per-refresh random carousel builders", () => {
  it("home random builder keeps the 3+1 rhythm, no repeats across all 3 rows, and changes each call", () => {
    const a = makeRandomHomeCarousels();
    const b = makeRandomHomeCarousels();
    for (const carousel of a) {
      expect(carousel.length).toBeGreaterThan(0);
      expect(carousel.length % 4).toBe(0);
      expect(carousel.map((item) => item.type)).toEqual(
        Array.from({ length: carousel.length / 4 }, () => ["photography", "photography", "photography", "logo-intro"]).flat()
      );
      expect(carousel.filter((item) => item.type === "design").length).toBe(0);
    }
    const all = a.flat().map((item) => item.src);
    expect(new Set(all).size).toBe(all.length);
    expect(all).not.toContain("/images/models/CORI/Cori-159.JPG");
    expect(a.flat().map((i) => i.src)).not.toEqual(b.flat().map((i) => i.src));
  });

  it("photography random builder keeps 20-24 per row, no repeats within/across rows or featured covers, and changes each call", () => {
    const a = makeRandomPhotographyCarousels();
    const b = makeRandomPhotographyCarousels();
    const featured = new Set(FEATURED_MODEL_COVERS);
    for (const row of a) {
      expect(row.length).toBeGreaterThanOrEqual(20);
      expect(row.length).toBeLessThanOrEqual(24);
      expect(row.every((item) => item.type === "photography")).toBe(true);
      expect(row.some((item) => featured.has(item.src))).toBe(false);
    }
    const all = [...a.flat().map((item) => item.src), ...FEATURED_MODEL_COVERS];
    expect(new Set(all).size).toBe(all.length);
    expect(a.flat().map((i) => i.src)).not.toEqual(b.flat().map((i) => i.src));
  });
});

describe("carousel loop math", () => {
  it("keeps translate offsets inside (-period, 0] for both directions", () => {
    const period = 1000;
    expect(wrapLoopOffset(-0.6325, period)).toBeCloseTo(-0.6325);
    expect(wrapLoopOffset(0.6325, period)).toBeCloseTo(-999.3675);
    expect(wrapLoopOffset(-1000.6325, period)).toBeCloseTo(-0.6325);
    expect(wrapLoopOffset(-2000, period)).toBe(0);
  });

  it("renders enough copies to cover viewport plus one full period", () => {
    expect(requiredCopies(1440, 2000)).toBe(2);
    expect(requiredCopies(1440, 400)).toBe(5);
    expect(requiredCopies(1440, 0)).toBe(2);
  });

  it("keeps the 3+1 cycle intact when a tile fails or gets dropped", () => {
    const cycle = ["p1", "p2", "p3", "v1", "p4", "p5", "p6", "v2"];
    // One failed photo in the first cycle drops that whole cycle, leaves the second intact.
    expect(keepIntactCycles(cycle, [true, false, true, true, true, true, true, true], 4)).toEqual(["p4", "p5", "p6", "v2"]);
    // All good: unchanged.
    expect(keepIntactCycles(cycle, cycle.map(() => true), 4)).toEqual(cycle);
    // Dropping an NSFW photo removes its whole aligned cycle, not just the tile.
    expect(dropCycleContaining(cycle, 1, 4)).toEqual(["p4", "p5", "p6", "v2"]);
    // Dropping a single-cycle list falls back to removing just the tile rather than empty.
    expect(dropCycleContaining(["p1", "p2", "p3", "v1"], 0, 4)).toEqual(["p2", "p3", "v1"]);
  });

  it("measures one copy from DOM offsets including gaps", () => {
    const track = {
      children: [
        { offsetLeft: 0 },
        { offsetLeft: 100 },
        { offsetLeft: 200 },
        { offsetLeft: 250 },
        { offsetLeft: 350 },
        { offsetLeft: 450 },
      ],
      scrollWidth: 9999,
    } as unknown as HTMLElement;
    expect(getLoopPeriod(track, 3, 2)).toBe(250);
  });
});
