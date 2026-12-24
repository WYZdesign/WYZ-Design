import { describe, it, expect } from "vitest";
import { NSFW_CATEGORIES, isNsfwCategory, isNsfwGallery, isNsfwPath } from "@/lib/nsfw-constants";
import { MIXED_CAROUSEL_1, MIXED_CAROUSEL_2, MIXED_CAROUSEL_3 } from "@/lib/data/mixed-carousel";
import { EVENT_GALLERIES, EVENT_KEYS } from "@/lib/data/event-galleries";

describe("NSFW gating coverage", () => {
  it("gates Boudoir and Bodypaint categories", () => {
    expect(NSFW_CATEGORIES).toEqual(expect.arrayContaining(["Boudoir", "Bodypaint"]));
    expect(isNsfwCategory("boudoir")).toBe(true);
    expect(isNsfwCategory("Bodypaint")).toBe(true);
    expect(isNsfwCategory("Events")).toBe(false);
  });

  it("recognizes NSFW asset paths and gallery names", () => {
    expect(isNsfwPath("/images/models/FARREN_BODYPAINT.jpg")).toBe(true);
    expect(isNsfwPath("/images/models/ARCANA/Bodypaint-262.JPG")).toBe(true);
    expect(isNsfwPath("/images/models/CITLALI/Boudoir-01.jpg")).toBe(true);
    expect(isNsfwPath("/images/models/ARCANA/2020-09-15_001.webp")).toBe(false);
    expect(isNsfwGallery("Event Bodypaint event-bodypaint")).toBe(true);
    expect(isNsfwGallery("BoW 3 bow-3")).toBe(true);
    expect(isNsfwGallery("AMFM Event (Slump) amfm-event-slump")).toBe(false);
  });

  it("keeps NSFW photos out of the public home carousels", () => {
    for (const carousel of [MIXED_CAROUSEL_1, MIXED_CAROUSEL_2, MIXED_CAROUSEL_3]) {
      expect(carousel.length).toBeGreaterThan(0);
      const nsfwHits = carousel.filter((item) => isNsfwPath(item.src));
      expect(nsfwHits).toEqual([]);
    }
  });

  it("flags the Event Bodypaint gallery for age gating", () => {
    const bodypaint = EVENT_KEYS.filter((key) => {
      const g = EVENT_GALLERIES[key];
      return isNsfwGallery(`${g.label} ${g.slug}`);
    });
    expect(bodypaint.length).toBeGreaterThanOrEqual(1);
    expect(bodypaint).toContain("Event Bodypaint");
  });
});
