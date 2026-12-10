"use client";
import { useEffect, useRef } from "react";

/**
 * Tiny high-contrast dot that tracks the real cursor position on the splash
 * screen. The splash's animated backgrounds/particles can make the big
 * crown-ring CustomCursor hard to spot, so this gives a precise, always-
 * visible marker for exactly where to click "Enter Site" on desktop.
 */
export default function SplashCursorDot() {
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    if (isTouch) return;

    const onMove = (e: MouseEvent) => {
      const el = dotRef.current;
      if (!el) return;
      el.style.transform = `translate3d(${e.clientX - 3}px, ${e.clientY - 3}px, 0)`;
      if (el.style.opacity !== "1") el.style.opacity = "1";
    };
    const onLeave = () => {
      const el = dotRef.current;
      if (el) el.style.opacity = "0";
    };

    document.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    return () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <div
      ref={dotRef}
      aria-hidden="true"
      className="fixed top-0 left-0 hidden lg:block pointer-events-none"
      style={{
        width: 6,
        height: 6,
        borderRadius: "9999px",
        background: "#FFD700",
        boxShadow: "0 0 0 1px rgba(0,0,0,0.6), 0 0 6px rgba(255,215,0,0.9)",
        zIndex: 10000,
        opacity: 0,
        transition: "opacity 120ms linear",
        willChange: "transform",
      }}
    />
  );
}
