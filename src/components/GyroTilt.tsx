"use client";

import { useRef, useCallback, useEffect } from "react";
import { prefersReducedMotion } from "@/lib/utils";
import { useGyroPermission } from "@/hooks/useGyroPermission";

interface GyroTiltProps {
  children: React.ReactNode;
  intensity?: number;
  className?: string;
  enableOnDesktop?: boolean;
  // 2026-12-10 (Claude): when true, stop applying the live orientation
  // transform and reset the wrapper to neutral. Used by flip cards so the
  // gyro tilt (which writes directly to this div's style.transform,
  // independent of the card's own rotateY flip) can't compound with the
  // flip animation and make the card appear to shift position mid-flip.
  disabled?: boolean;
}

export default function GyroTilt({ children, intensity = 15, className = "", enableOnDesktop = false, disabled = false }: GyroTiltProps) {
  const ref = useRef<HTMLDivElement>(null);
  const intensityRef = useRef(intensity);
  intensityRef.current = intensity;
  const disabledRef = useRef(disabled);
  disabledRef.current = disabled;
  // Reset to neutral the instant we're disabled (e.g. a flip card starts
  // flipping), so the gyro tilt never fights the flip's own transform.
  useEffect(() => {
    if (disabled && ref.current) ref.current.style.transform = "";
  }, [disabled]);

  const onGranted = useCallback((setCleanup: (fn: () => void) => void) => {
    if (prefersReducedMotion()) return;
    const isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    if (!isTouch && !enableOnDesktop) return;

    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (disabledRef.current) return;
      if (e.gamma !== null && e.beta !== null && ref.current) {
        const x = Math.max(-intensityRef.current, Math.min(intensityRef.current, e.gamma / 45 * intensityRef.current));
        const y = Math.max(-intensityRef.current, Math.min(intensityRef.current, (e.beta - 45) / 45 * intensityRef.current));
        ref.current.style.transform = `perspective(800px) rotateY(${x}deg) rotateX(${-y}deg)`;
      }
    };

    window.addEventListener("deviceorientation", handleOrientation, { passive: true });
    setCleanup(() => window.removeEventListener("deviceorientation", handleOrientation));
  }, [enableOnDesktop]);

  useGyroPermission(onGranted);

  return (
    <div ref={ref} className={`will-change-transform ${className}`} style={{ transformStyle: "preserve-3d", transition: "transform 0.1s ease-out" }}>
      {children}
    </div>
  );
}
