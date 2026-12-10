"use client";
import { useEffect, useRef, useState, ReactNode } from "react";

type AnimationType = "fadeUp" | "fadeLeft" | "fadeRight" | "fadeIn" | "scaleIn" | "bounceIn" | "foldDown";

interface ScrollRevealProps {
  children: ReactNode;
  animation?: AnimationType;
  delay?: number;
  duration?: number;
  className?: string;
  threshold?: number;
}

const animationStyles: Record<AnimationType, string> = {
  fadeUp:    "translateY(40px)",
  fadeLeft:  "translateX(-60px)",
  fadeRight: "translateX(60px)",
  fadeIn:    "none",
  scaleIn:   "scale(0.9)",
  bounceIn:  "translateY(30px) scale(0.95)",
  foldDown:  "perspective(800px) rotateX(-90deg)",
};

export default function ScrollReveal({
  children,
  animation = "fadeUp",
  delay = 0,
  duration = 0.8,
  className = "",
  threshold = 0.12,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [hydrated, setHydrated] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setHydrated(true);
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVisible(true);
          obs.disconnect();
          if (el) el.style.willChange = "opacity, transform";
        }
      },
      { threshold, rootMargin: "200px 0px" }
    );
    obs.observe(el);
    const t = setTimeout(() => {
      setVisible(true);
      if (el) el.style.willChange = "opacity, transform";
    }, 800);
    return () => { obs.disconnect(); clearTimeout(t); };
  }, [threshold]);

  const from = animationStyles[animation];
  const show = !hydrated || visible;

  return (
    <div
      ref={ref}
      className={className}
      style={{
        transformOrigin: animation === "foldDown" ? "top center" : undefined,
        opacity: show ? 1 : 0,
        transform: show ? "none" : from,
        transition: hydrated ? `opacity ${duration}s ease-out ${delay}s, transform ${duration}s ease-out ${delay}s` : undefined,
        // 2026-12-01 (Claude): while this wrapper's own entrance transform is
        // mid-transition (translateY/scale -> none, ~duration+delay seconds
        // right after the section scrolls into view), its default
        // transform-style:flat flattens any nested 3D content -- e.g. the
        // printing-page flip cards' rotateY backface-visibility flip, which
        // a user scrolling-then-immediately-tapping can land on mid-flight.
        // Flattened, the front face can render through/over the "back"
        // instead of being hidden, which is exactly the bug report ("back
        // shows front info"). preserve-3d has no visible effect on ordinary
        // (non-3D) children, so this is safe for every other ScrollReveal use.
        transformStyle: "preserve-3d",
        WebkitTransformStyle: "preserve-3d",
      } as React.CSSProperties}
      onTransitionEnd={(e) => {
        if (e.target === ref.current && e.propertyName === "transform") {
          e.currentTarget.style.willChange = "auto";
        }
      }}
    >
      {children}
    </div>
  );
}
