import { describe, it, expect } from "vitest";
import { MIXED_CAROUSEL_1, MIXED_CAROUSEL_2, MIXED_CAROUSEL_3 } from "@/lib/data/mixed-carousel";
import {
  FEATURED_MODEL_COVERS,
  PHOTOGRAPHY_CAROUSEL_1,
  PHOTOGRAPHY_CAROUSEL_2,
  PHOTOGRAPHY_CAROUSEL_3,
} from "@/lib/data/photography-carousels";
import { getLoopPeriod, requiredCopies, wrapLoopOffset } from "@/lib/carousel-loop";

describe("home carousel rules", () => {
  const carousels = [MIXED_CAROUSEL_1, MIXED_CAROUSEL_2, MIXED_CAROUSEL_3];

  it("cycles photography -> design -> logo-intro consistently in every carousel", () => {
    for (const carousel of carousels) {
      expect(carousel.length).toBeGreaterThan(0);
      expect(carousel.length % 3).toBe(0);
      expect(carousel.map((item) => item.type)).toEqual(
        Array.from({ length: carousel.length / 3 }, () => ["photography", "design", "logo-intro"]).flat()
      );
      // Designs must be evenly spaced, every third tile.
      expect(carousel.filter((item) => item.type === "design").length).toBe(carousel.length / 3);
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

  it("alternates photography and design evenly, starting with photography", () => {
    for (const carousel of carousels) {
      expect(carousel.length).toBeGreaterThan(0);
      expect(carousel.length % 2).toBe(0);
      expect(carousel.map((item) => item.type)).toEqual(
        Array.from({ length: carousel.length / 2 }, () => ["photography", "design"]).flat()
      );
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
