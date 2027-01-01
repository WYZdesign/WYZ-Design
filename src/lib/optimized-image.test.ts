import { describe, it, expect } from "vitest";
import {
  OPTIMIZER_WIDTHS,
  optimizedImageUrl,
  snapImageWidth,
  snapImageQuality,
  isOptimizableRemote,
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

  it("keeps optimizer-hostile local filenames on the static path", () => {
    expect(optimizedImageUrl("/images/a&b.jpg", 828)).toBe("/images/a%26b.jpg");
  });
});
