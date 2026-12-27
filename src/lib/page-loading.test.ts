import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const read = (...parts: string[]) => fs.readFileSync(path.join(root, ...parts), "utf8");

describe("loading gates", () => {
  it("home splash is dynamic and synced to real home readiness", () => {
    const home = read("src", "components", "HomeEntry.tsx");
    expect(home).toMatch(/ReadinessProvider/);
    expect(home).toMatch(/home-fonts/);
    expect(home).toMatch(/allRegisteredReady/);
    expect(home).toMatch(/showWaitIndicator/);
    expect(home).toMatch(/Math\.round\(progress \* 100\)/);
    const carousel = read("src", "components", "home", "HomeCarousels.tsx");
    expect(carousel).toMatch(/preloadProgress/);
    expect(carousel).toMatch(/useRegisterReadiness\(readinessId \?\? "", ready, !!readinessId, preloadProgress\)/);
  });

  it("PageLoadGate is self-contained, reads real visible media, and has a failsafe", () => {
    const gate = read("src", "components", "PageLoadGate.tsx");
    expect(gate).toMatch(/ReadinessProvider/);
    expect(gate).toMatch(/__page_gate_fonts/);
    expect(gate).toMatch(/__page_gate_media/);
    expect(gate).toMatch(/querySelectorAll<HTMLElement>\("img, video"\)/);
    expect(gate).toMatch(/failsafeMs/);
    // Scroll is blocked only on the loading overlay itself, never on html/body:
    // a global lock could outlive the gate on mobile (stuck scroll).
    expect(gate).not.toMatch(/useSplashScrollLock/);
    expect(gate).toMatch(/touchmove/);
    expect(gate).toMatch(/overlayRef/);
  });

  it("heavy media pages use the shared loading gate", () => {
    for (const rel of [
      ["src", "app", "photography", "page.tsx"],
      ["src", "app", "photography", "archive", "page.tsx"],
      ["src", "app", "photography", "[category]", "page.tsx"],
      ["src", "app", "model-archive", "page.tsx"],
      ["src", "components", "GalleryView.tsx"],
      ["src", "app", "events", "page.tsx"],
      ["src", "app", "events", "gallery", "page.tsx"],
      ["src", "app", "events", "photo-mixers", "page.tsx"],
      ["src", "app", "events", "client-events", "page.tsx"],
      ["src", "app", "events", "diy-shows", "page.tsx"],
      ["src", "app", "designs", "page.tsx"],
      ["src", "app", "designs", "gallery", "page.tsx"],
      ["src", "app", "merch", "page.tsx"],
      ["src", "app", "featured-artist", "page.tsx"],
      ["src", "app", "about", "page.tsx"],
      ["src", "app", "printing", "page.tsx"],
      ["src", "app", "services", "page.tsx"],
      ["src", "app", "merch", "concepts", "page.tsx"],
    ]) {
      expect(read(...rel), `${rel.join("/")} should use PageLoadGate`).toMatch(/PageLoadGate/);
    }
  });
});
