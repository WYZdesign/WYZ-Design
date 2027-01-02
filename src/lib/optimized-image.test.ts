import { describe, it, expect } from "vitest";
import {
  OPTIMIZER_WIDTHS,
  optimizedImageUrl,
  snapImageWidth,
  snapImageQuality,
  isOptimizableRemote,
  localVariantSrcSet,
  hasLocalVariants,
} from "@/lib/optimized-image";

describe("optimizedImageUrl", () => {
  it("snaps any requested width to a Next-configured width", () => {
    expect(snapImageWidth(160)).toBe(128);
    expect(snapImageWidth(500)).toBe(384);
    expect(snapImageWidth(1600)).toBe(1920);
    expect(OPTIMIZER_WIDTHS).toContain(snapImageWidth(384));
    expect(OPTIMIZER_WIDTHS).toContain(snapImageWidth(828));
    expect(snapImageWidth(0)).toBe(1080);
  });

  it("snaps unsupported qualities to 75", () => {
    expect(snapImageQuality(75)).toBe(75);
    expect(snapImageQuality(60)).toBe(75);
  });

  it("builds valid optimizer URLs for local paths and allow-listed remotes", () => {
    expect(optimizedImageUrl("/images/models/STAR.jpg", 828)).toBe(
      "/_next/image?url=%2Fimages%2Fmodels%2FSTAR.jpg&w=828&q=75"
    );
    const supa =
      "https://ccznkpcmpadgftqhwvdx.supabase.co/storage/v1/object/public/portfolio/Events/18586619_red-party/00.jpg";
    expect(optimizedImageUrl(supa, 1600)).toBe(
      `/_next/image?url=${encodeURIComponent(supa)}&w=1920&q=75`
    );
    const minio = "https://minio.wyzmind.tech/m9333/events/dated-2026-10-28/2026-10-28_001.webp";
    expect(optimizedImageUrl(minio, 160)).toContain("w=128&q=75");
  });

  it("leaves unknown hosts and data URLs untouched", () => {
    expect(optimizedImageUrl("https://example.com/a.jpg", 828)).toBe("https://example.com/a.jpg");
    expect(optimizedImageUrl("data:image/png;base64,abc", 828)).toBe("data:image/png;base64,abc");
    expect(isOptimizableRemote("https://example.com/a.jpg")).toBe(false);
    expect(isOptimizableRemote("https://minio.wyzmind.tech/m9333/x.webp")).toBe(true);
  });

  it("optimizes local filenames with apostrophes and ampersands (percent-encoded)", () => {
    const amp = optimizedImageUrl("/images/designs/Hope & Pray 1.jpg", 828);
    expect(amp).toContain("/_next/image?url=");
    expect(amp).toContain("%26");
    const quote = optimizedImageUrl("/images/models/BRIYANNA/Bri'Yanna-194.JPG", 828);
    expect(quote).toContain("/_next/image?url=");
    expect(quote).toContain("%27");
  });

  it("keeps truly invalid ? or # local paths on the static path", () => {
    expect(optimizedImageUrl("/images/a?b.jpg", 828)).toBe("/images/a%3Fb.jpg");
    expect(optimizedImageUrl("/images/a#b.jpg", 828)).toBe("/images/a%23b.jpg");
  });

  it("builds prebuilt AVIF/WebP srcsets for local /images assets only", () => {
    const avif = localVariantSrcSet("/images/models/STAR.jpg", "avif");
    expect(avif).toBe(
      "/images/models/STAR-640.avif 640w, /images/models/STAR-1080.avif 1080w, /images/models/STAR-1920.avif 1920w"
    );
    const webp = localVariantSrcSet("/images/designs/Hope & Pray 1.jpg", "webp");
    expect(webp).toContain("Hope%20%26%20Pray%201-640.webp 640w");
    // Already-encoded src (staticSrc output) must not double-encode "+" (%252B -> 404).
    const plus = localVariantSrcSet("/images/models/TED%20%2B%20SYLVIA/Edited-12.jpg", "avif");
    expect(plus).toContain("/images/models/TED%20%2B%20SYLVIA/Edited-12-640.avif 640w");
    expect(plus).not.toContain("%252B");
    expect(localVariantSrcSet("/images/models/TED + SYLVIA/Edited-12.jpg", "avif")).toContain(
      "/images/models/TED%20%2B%20SYLVIA/Edited-12-640.avif 640w"
    );
    expect(localVariantSrcSet("https://minio.wyzmind.tech/m9333/a.webp", "avif")).toBeUndefined();
    expect(localVariantSrcSet("https://ccznkpcmpadgftqhwvdx.supabase.co/a.jpg", "webp")).toBeUndefined();
    expect(hasLocalVariants("/images/a.png")).toBe(true);
    expect(hasLocalVariants("/videos/a.mp4")).toBe(false);
  });
});
