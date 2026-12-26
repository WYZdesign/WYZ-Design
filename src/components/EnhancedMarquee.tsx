"use client";

import { ReactNode } from "react";

interface EnhancedMarqueeProps {
  children: ReactNode;
  direction?: "left" | "right";
  speed?: "slow" | "semislow" | "normal" | "fast";
  pauseOnHover?: boolean;
  className?: string;
  gradientFade?: boolean;
}

// 2026-12-25: all marquee durations +30% (30% slower).
const speeds = {
  slow: "45.5s",
  semislow: "36.4s",
  normal: "28.6s",
  fast: "16.9s",
};

export default function EnhancedMarquee({
  children,
  direction = "left",
  speed = "normal",
  pauseOnHover = true,
  className = "",
  gradientFade = false,
}: EnhancedMarqueeProps) {
  const animName =
    direction === "left" ? "wyzMarqueeLeft" : "wyzMarqueeRight";

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {gradientFade && (
        <>
          <div className="absolute left-0 top-0 bottom-0 w-16 z-10 pointer-events-none bg-gradient-to-r from-white to-transparent dark:from-transparent" />
          <div className="absolute right-0 top-0 bottom-0 w-16 z-10 pointer-events-none bg-gradient-to-l from-white to-transparent dark:from-transparent" />
        </>
      )}
      <div
        className={`wyz-marquee-track flex items-center whitespace-nowrap ${pauseOnHover ? "hover:[animation-play-state:paused]" : ""}`}
        style={{
          animation: `${animName} ${speeds[speed]} linear infinite`,
          width: "max-content",
        }}
      >
        {children}
        {children}
        {children}
        {children}
      </div>

      <style>{`
        /* One size for every text marquee on the site, regardless of the
           inline size classes a page passes in. Placement/format already come
           from this shared component. */
        .wyz-marquee-track { font-size: 2.25rem; }
        @media (min-width: 640px) { .wyz-marquee-track { font-size: 2.5rem; } }
        @media (min-width: 768px) { .wyz-marquee-track { font-size: 3rem; } }
        .wyz-marquee-track span { font-size: inherit !important; }

        @keyframes wyzMarqueeLeft {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes wyzMarqueeRight {
          0% { transform: translateX(-50%); }
          100% { transform: translateX(0); }
        }
        @media (prefers-reduced-motion: reduce) {
          .wyz-marquee-track { animation: none !important; }
        }
      `}</style>
    </div>
  );
}
