"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Page-title rule: the description under a page title (h1) must be centered
// under it and never more than ~40% wider than the title text. When a
// description is wider, the title is scaled up first (capped at 1.35x so it
// cannot blow out the layout); if it is still too wide, the description's
// max-width is clamped to the limit. Runs on route change and resize, only
// touches h1s that are already center-aligned, and respects data-no-balance.
const MAX_RATIO = 1.4;
const MAX_TITLE_SCALE = 1.35;

function textWidth(el: HTMLElement): number {
  const range = document.createRange();
  range.selectNodeContents(el);
  const rects = Array.from(range.getClientRects());
  if (!rects.length) return 0;
  const left = Math.min(...rects.map((r) => r.left));
  const right = Math.max(...rects.map((r) => r.right));
  return right - left;
}

function balance() {
  document.querySelectorAll<HTMLElement>("main h1, #main-content h1").forEach((h1) => {
    if (h1.closest("[data-no-balance]")) return;
    if (getComputedStyle(h1).textAlign !== "center") return;
    // description = the next <p> sibling (skipping spans/brs used for line breaks)
    let p: HTMLElement | null = h1.nextElementSibling as HTMLElement | null;
    while (p && p.tagName !== "P" && !p.querySelector(":scope > p")) {
      p = p.nextElementSibling as HTMLElement | null;
      if (!p) break;
    }
    if (p && p.tagName !== "P") p = p.querySelector(":scope > p");
    if (!p) return;
    if (p.dataset.wzBalanced === "1") {
      p.style.maxWidth = "";
      h1.style.fontSize = "";
    }
    p.style.textAlign = "center";
    p.style.marginInline = "auto";
    const hw = textWidth(h1);
    let pw = textWidth(p);
    if (!hw || !pw || pw <= hw * MAX_RATIO) return;
    const base = parseFloat(getComputedStyle(h1).fontSize);
    const scale = Math.min(MAX_TITLE_SCALE, pw / (hw * MAX_RATIO));
    h1.style.fontSize = `${base * scale}px`;
    p.dataset.wzBalanced = "1";
    const hw2 = textWidth(h1);
    pw = textWidth(p);
    if (pw > hw2 * MAX_RATIO) p.style.maxWidth = `${Math.round(hw2 * MAX_RATIO)}px`;
  });
}

export default function TitleDescBalancer() {
  const pathname = usePathname();
  useEffect(() => {
    let raf = 0;
    const run = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(balance); };
    const t = setTimeout(run, 600); // after hero reveal animations settle
    const t2 = setTimeout(run, 1800);
    window.addEventListener("resize", run);
    return () => { clearTimeout(t); clearTimeout(t2); cancelAnimationFrame(raf); window.removeEventListener("resize", run); };
  }, [pathname]);
  return null;
}
