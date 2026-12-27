"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useLenis } from "@/components/SmoothScrollProvider";

/**
 * 2026-10-08 (Claude): a raw window.scrollTo(0,0) can get fought by Lenis,
 * which keeps its own internal scroll-position state and reapplies it every
 * animation frame via lenis.raf(time). Calling the Lenis instance's own
 * scrollTo alongside the native one keeps both in sync so the page actually
 * lands and stays at the top on every route change.
 */
export default function ScrollToTopOnNavigate() {
  const pathname = usePathname();
  const lenis = useLenis();

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    const toTop = () => {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      lenis?.scrollTo(0, { immediate: true });
    };
    toTop();
    // Re-assert after hydration/layout settles so lazy content can never leave
    // a newly opened page part-way down.
    const raf = requestAnimationFrame(toTop);
    const t = window.setTimeout(toTop, 80);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(t);
    };
  }, [pathname, lenis]);

  return null;
}
