import { describe, it, expect, beforeEach } from "vitest";
import { readUtm, captureFirstTouch, getStoredAttribution, getFormAttribution } from "@/lib/attribution";

describe("lead attribution", () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it("reads only known UTM params and trims them", () => {
    expect(readUtm("?utm_source=instagram&utm_medium=dm&utm_campaign=jan+push&utm_content=a&utm_term=b&ref=xyz&utm_source=")).toEqual({
      utm_source: "instagram",
      utm_medium: "dm",
      utm_campaign: "jan push",
      utm_content: "a",
      utm_term: "b",
    });
    expect(readUtm("")).toEqual({});
  });

  it("keeps the first-touch landing page and referrer while updating UTMs", () => {
    captureFirstTouch("?utm_source=instagram", "/services", "https://instagram.com/");
    captureFirstTouch("?utm_medium=email", "/contact", "https://example.com/");
    const stored = getStoredAttribution();
    expect(stored.landing_page).toBe("/services");
    expect(stored.referrer).toBe("https://instagram.com/");
    expect(stored.utm_source).toBe("instagram");
    expect(stored.utm_medium).toBe("email");
  });

  it("form attribution merges stored first-touch data with current page", () => {
    captureFirstTouch("?utm_source=instagram&utm_campaign=launch", "/team-headshots", "https://instagram.com/");
    const out = getFormAttribution();
    expect(out.landing_page).toBe("/team-headshots");
    expect(out.referrer).toBe("https://instagram.com/");
    expect(out.utm_source).toBe("instagram");
    expect(out.utm_campaign).toBe("launch");
    expect(out.page_path).toBe(window.location.pathname);
  });

  it("handles corrupted storage gracefully", () => {
    sessionStorage.setItem("wyz-attribution", "{not json");
    expect(getStoredAttribution()).toEqual({});
    expect(getFormAttribution().page_path).toBe(window.location.pathname);
  });
});
