"use client";
import { useEffect } from "react";

/**
 * Toggles `is-scrolling` on <html> for ~650ms after any scroll, anywhere on
 * the page (capture phase catches scrolling inside nested containers too,
 * not just window scroll). globals.css uses that class to brighten the
 * otherwise-faded scrollbar thumb only while it's actually in use, per the
 * "subtle scrollbar" sitewide treatment.
 */
export default function ScrollbarActivity() {
  useEffect(() => {
    const root = document.documentElement;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const onScroll = () => {
      root.classList.add("is-scrolling");
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => root.classList.remove("is-scrolling"), 650);
    };
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    return () => {
      document.removeEventListener("scroll", onScroll, true);
      if (timer) clearTimeout(timer);
    };
  }, []);

  return null;
}
