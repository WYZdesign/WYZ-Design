import { describe, it, expect } from "vitest";
import { webmVariantUrl, preferredVideoSrc } from "@/lib/video-sources";

describe("video sources", () => {
  it("maps local mp4 paths to their AV1 WebM alternate", () => {
    expect(webmVariantUrl("/videos/logo-intro-00.mp4")).toBe("/videos/logo-intro-00.webm");
    expect(webmVariantUrl("/videos/hero-banners/designs.mp4")).toBe("/videos/hero-banners/designs.webm");
  });

  it("ignores non-video or non-local paths", () => {
    expect(webmVariantUrl("/images/models/STAR.jpg")).toBeNull();
    expect(webmVariantUrl("https://example.com/a.mp4")).toBeNull();
    expect(webmVariantUrl("")).toBeNull();
    expect(webmVariantUrl("/videos/a.webm")).toBeNull();
  });

  it("falls back to mp4 when a browser cannot prove AV1 support", () => {
    expect(preferredVideoSrc("/videos/logo-intro-00.mp4")).toBe("/videos/logo-intro-00.mp4");
    expect(preferredVideoSrc("/images/not-video.jpg")).toBe("/images/not-video.jpg");
  });
});
