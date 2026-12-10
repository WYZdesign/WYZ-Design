"use client";
import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/utils";

const INTERACTIVE_SEL = "a, button, [role=button], input, textarea, select, label, .cursor-pointer";

function getContrastColor(el: HTMLElement): string {
  const bg = window.getComputedStyle(el).backgroundColor;
  const match = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!match) return "#FFD700";
  const r = parseInt(match[1]), g = parseInt(match[2]), b = parseInt(match[3]);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.5 ? "#111111" : "#FFD700";
}

interface CursorState {
  color: string;
  size: number;
  border: number;
  opacity: number;
}

const DEFAULT_STATE: CursorState = { color: "#FFD700", size: 32, border: 2, opacity: 0.95 };

export default function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: -100, y: -100 });
  const cursorPos = useRef({ x: -100, y: -100 });
  const isClicking = useRef(false);
  const currentStyle = useRef<CursorState>({ ...DEFAULT_STATE });
  const lastTarget = useRef<EventTarget | null>(null);
  const lastKind = useRef("");
  const applied = useRef({ size: -1, border: -1, color: "", opacity: -1 });
  const crownRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    if (isTouch) return;

    if (prefersReducedMotion()) {
      document.body.classList.remove("cursor-none");
      if (cursorRef.current) cursorRef.current.style.display = "none";
      return;
    }

    const classifyTarget = (target: HTMLElement | null) => {
      if (!target || target === lastTarget.current) return;
      lastTarget.current = target;

      const interactive = target.closest(INTERACTIVE_SEL);
      const image = target.closest("img, video, [data-cursor-view]");
      const heading = target.closest("h1, h2, h3, h4, h5, h6, .font-heading");
      const key = interactive ? "i" : image ? "m" : heading ? "h" : "d";
      if (key === lastKind.current) return;
      lastKind.current = key;

      let next: CursorState;
      if (interactive) {
        next = { color: getContrastColor(target), size: 44, border: 2, opacity: 1 };
      } else if (image) {
        next = { color: "#FFD700", size: 56, border: 1.5, opacity: 0.95 };
      } else if (heading) {
        next = { color: "#FFD700", size: 32, border: 1.5, opacity: 0.85 };
      } else {
        next = { ...DEFAULT_STATE };
      }

      const c = currentStyle.current;
      if (next.color !== c.color || next.size !== c.size || next.border !== c.border || next.opacity !== c.opacity) {
        currentStyle.current = next;
      }
    };

    const onMove = (e: MouseEvent) => {
      pos.current = { x: e.clientX, y: e.clientY };
      classifyTarget(e.target as HTMLElement);
    };

    const onDown = () => { isClicking.current = true; };
    const onUp = () => { isClicking.current = false; };

    let raf: number;
    let lastTime = performance.now();
    const animate = (time: number) => {
      const dt = Math.min((time - lastTime) / 16.67, 3);
      lastTime = time;
      const p = pos.current;
      const c = cursorPos.current;

      const cursorLerp = 1 - Math.pow(1 - 0.5, dt);

      c.x += (p.x - c.x) * cursorLerp;
      c.y += (p.y - c.y) * cursorLerp;

      const s = currentStyle.current;
      const shrink = isClicking.current ? 0.85 : 1;
      const el = cursorRef.current;

      if (el) {
        const a = applied.current;
        if (a.size !== s.size || a.border !== s.border || a.color !== s.color) {
          el.style.width = `${s.size}px`;
          el.style.height = `${s.size}px`;
          el.style.borderWidth = `${s.border}px`;
          el.style.borderColor = s.color;
          a.size = s.size;
          a.border = s.border;
          a.color = s.color;
        }
        if (a.opacity !== s.opacity) {
          el.style.opacity = `${s.opacity}`;
          a.opacity = s.opacity;
        }
        el.style.transform = `translate3d(${c.x - s.size / 2}px, ${c.y - s.size / 2}px, 0) scale(${shrink})`;
        const crown = crownRef.current;
        if (crown) {
          const cw = Math.max(10, Math.round(s.size * 0.38));
          crown.style.width = `${cw}px`;
          crown.style.height = `${Math.round(cw * 0.78)}px`;
          crown.style.fill = s.color;
          crown.style.opacity = s.opacity > 0.6 ? "0.95" : "0.75";
        }
      }

      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);

    document.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mousedown", onDown);
    document.addEventListener("mouseup", onUp);
    document.body.classList.add("using-mouse");

    return () => {
      cancelAnimationFrame(raf);
      document.body.classList.remove("using-mouse");
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("mouseup", onUp);
    };
  }, []);

  const isTouch = typeof window !== "undefined" && ("ontouchstart" in window || navigator.maxTouchPoints > 0);
  if (isTouch) return null;

  return (
    <>
      <div
        ref={cursorRef}
        className="fixed top-0 left-0 pointer-events-none z-[99999] hidden lg:block rounded-full"
        style={{
          width: 28, height: 28, borderWidth: 2, borderStyle: "solid",
          borderColor: "#FFD700", backgroundColor: "rgba(var(--wyz-primary-rgb),0.08)",
          boxShadow: "0 0 0 2px rgba(0,0,0,0.5), 0 0 16px rgba(0,0,0,0.3)",
          willChange: "transform",
        }}
      >
        <svg
          ref={crownRef}
          viewBox="0 0 18 14"
          aria-hidden="true"
          style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", width: 12, height: 9, fill: "#FFD700" }}
        >
          <path d="M1 13 L0.6 4.2 L4.9 7 L9 0.8 L13.1 7 L17.4 4.2 L17 13 Z" />
        </svg>
      </div>
    </>
  );
}
