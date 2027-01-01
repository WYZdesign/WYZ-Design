import { describe, it, expect, beforeEach } from "vitest";
import { isKnownFlaggedSrc, readKnownFlaggedSrcs, rememberFlaggedSrc } from "@/lib/nsfw-flags";
import { makeRandomHomeCarousels } from "@/lib/data/mixed-carousel";

describe("nsfw flags cache", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("reads flagged optimized-URL keys back to their source path", () => {
    const src = "/images/models/NAKIA/Nakia-160.jpg";
    localStorage.setItem(
      `nsfw:/_next/image?url=${encodeURIComponent(src)}&w=828&q=75`,
      JSON.stringify({ nsfw: true, label: "Sexy", confidence: 0.86, ts: Date.now() })
    );
    expect(readKnownFlaggedSrcs().has(src)).toBe(true);
    expect(isKnownFlaggedSrc(src)).toBe(true);
    expect(isKnownFlaggedSrc("/images/models/STAR.jpg")).toBe(false);
  });

  it("ignores safe cached entries", () => {
    const src = "/images/models/STAR.jpg";
    localStorage.setItem(
      `nsfw:/_next/image?url=${encodeURIComponent(src)}&w=828&q=75`,
      JSON.stringify({ nsfw: false, label: "Neutral", confidence: 0, ts: Date.now() })
    );
    expect(readKnownFlaggedSrcs().has(src)).toBe(false);
  });

  it("memory-remembers a flag for the current session", () => {
    const src = "/images/models/TEST/TEST-1.jpg";
    rememberFlaggedSrc(src);
    expect(isKnownFlaggedSrc(src)).toBe(true);
  });

  it("random home builder never picks a previously flagged photo", () => {
    const flagged = [
      "/images/models/EDEN/Retouched-14.JPG",
      "/images/home/carousel_top/wix_0038.jpg",
    ];
    for (const src of flagged) {
      localStorage.setItem(
        `nsfw:/_next/image?url=${encodeURIComponent(src)}&w=828&q=75`,
        JSON.stringify({ nsfw: true, label: "Sexy", confidence: 0.9, ts: Date.now() })
      );
    }
    for (let i = 0; i < 5; i++) {
      const all = makeRandomHomeCarousels().flat().map((item) => item.src);
      expect(new Set(all).size).toBe(all.length);
      expect(all.some((src) => flagged.includes(src))).toBe(false);
    }
  });
});
