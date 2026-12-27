"use client";

import { useCallback, useRef, useState } from "react";
import { FiChevronDown, FiRotateCcw } from "@/components/icons/wyz-icons";
import { useColorTheme } from "@/lib/color-theme-context";
import { customHex, isHex, hexToRgb } from "@/lib/custom-theme";
import { rgbToHsl, clamp } from "@/lib/color-utils";

/** Color wheel + hue / saturation / shade / tint sliders. Every change becomes the live "Custom" theme. */
export function ThemeCustomizer() {
  const { theme, custom, setCustom, resetCustom } = useColorTheme();
  const [open, setOpen] = useState(false);
  const [hexDraft, setHexDraft] = useState("");
  const wheelRef = useRef<HTMLDivElement>(null);
  const active = theme.name === "custom";
  const hex = customHex(custom);

  const pick = useCallback((clientX: number, clientY: number) => {
    const el = wheelRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const dx = clientX - (r.left + r.width / 2);
    const dy = clientY - (r.top + r.height / 2);
    const radius = r.width / 2;
    const dist = Math.min(Math.sqrt(dx * dx + dy * dy), radius);
    const hue = (Math.atan2(dy, dx) * 180 / Math.PI + 90 + 360) % 360;
    setCustom({ hue: Math.round(hue), saturation: Math.round((dist / radius) * 100) });
  }, [setCustom]);

  const rad = ((custom.hue - 90) * Math.PI) / 180;
  const knobX = 50 + Math.cos(rad) * (custom.saturation / 2);
  const knobY = 50 + Math.sin(rad) * (custom.saturation / 2);

  const applyHex = (v: string) => {
    setHexDraft(v);
    if (!isHex(v)) return;
    const [h, s, l] = rgbToHsl(hexToRgb(v.startsWith("#") ? v : "#" + v));
    // Map the picked colour onto the sliders: lightness above/below 50 becomes tint/shade.
    setCustom({ hue: Math.round(h), saturation: Math.round(s), shade: Math.round(clamp((50 - l) * 2, 0, 60)), tint: Math.round(clamp((l - 50) * 2, 0, 60)) });
  };

  const slider = (label: string, key: "hue" | "saturation" | "shade" | "tint", max: number, track: string) => (
    <label className="block">
      <span className="flex items-center justify-between text-[11px] font-bold text-[#555] dark:text-[#bbb] mb-1">
        {label}<span className="font-normal tabular-nums">{Math.round(custom[key])}{key === "hue" ? "°" : "%"}</span>
      </span>
      <input
        type="range" min={0} max={max} step={1} value={custom[key]}
        onChange={(e) => setCustom({ [key]: Number(e.target.value) })}
        aria-label={label}
        className="w-full h-4 rounded-full appearance-none cursor-pointer accent-[var(--wyz-primary,#DF3131)]"
        style={{ background: track }}
      />
    </label>
  );

  return (
    <div className="border-t border-[#E2E2E2] dark:border-[#444]">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-2 px-4 py-3 min-h-[44px] text-left text-[12px] font-bold tracking-[0.04em] text-[#333] dark:text-white hover:bg-[#F5F5F3] dark:hover:bg-[#2a2a2a]"
      >
        <span className="flex items-center gap-2">
          <span className="relative w-5 h-5 rounded-full overflow-hidden" aria-hidden="true">
            <span className="absolute -inset-[30%]" style={{ background: "conic-gradient(red,yellow,lime,cyan,blue,magenta,red)" }} />
          </span>
          Customize colors{active ? " (active)" : ""}
        </span>
        <FiChevronDown className={`w-4 h-4 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="px-4 pb-4 space-y-3">
          <div
            ref={wheelRef}
            role="slider"
            aria-label="Color wheel: hue and saturation"
            aria-valuemin={0} aria-valuemax={360} aria-valuenow={Math.round(custom.hue)}
            tabIndex={0}
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); pick(e.clientX, e.clientY); }}
            onPointerMove={(e) => { if (e.buttons === 1) pick(e.clientX, e.clientY); }}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowUp") setCustom({ hue: (custom.hue + 5) % 360 });
              if (e.key === "ArrowLeft" || e.key === "ArrowDown") setCustom({ hue: (custom.hue + 355) % 360 });
            }}
            className="relative mx-auto w-40 h-40 rounded-full cursor-crosshair touch-none"
            style={{ background: "radial-gradient(circle, #808080 0%, rgba(128,128,128,0) 70%), conic-gradient(from 0deg, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)" }}
          >
            <span
              className="absolute w-5 h-5 -ml-2.5 -mt-2.5 rounded-full border-2 border-white shadow-md pointer-events-none"
              style={{ left: `${knobX}%`, top: `${knobY}%`, background: hex }}
            />
          </div>

          {slider("Hue", "hue", 360, "linear-gradient(90deg,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)")}
          {slider("Saturation", "saturation", 100, `linear-gradient(90deg,#808080,hsl(${custom.hue},100%,50%))`)}
          {slider("Shade (darker)", "shade", 60, `linear-gradient(90deg,hsl(${custom.hue},${custom.saturation}%,50%),#000)`)}
          {slider("Tint (lighter)", "tint", 60, `linear-gradient(90deg,hsl(${custom.hue},${custom.saturation}%,50%),#fff)`)}

          <div className="grid items-center gap-2" style={{ gridTemplateColumns: "2.5rem minmax(0, 1fr) 2.75rem" }}>
            <span className="w-full aspect-square rounded-md" style={{ background: hex }} aria-hidden="true" />
            <input
              value={hexDraft || hex}
              onChange={(e) => applyHex(e.target.value)}
              onBlur={() => setHexDraft("")}
              aria-label="Hex color"
              maxLength={7}
              inputMode="text"
              autoCapitalize="characters"
              autoCorrect="off"
              spellCheck={false}
              className="w-full min-w-0 min-h-[44px] px-3 py-2.5 text-[16px] leading-none font-mono tracking-[0.04em] rounded-md border border-[#E2E2E2] dark:border-[#444] bg-white dark:bg-[#1C1C1E] text-[#333] dark:text-white"
            />
            <button
              type="button"
              onClick={resetCustom}
              aria-label="Reset custom colors"
              className="w-full min-w-0 min-h-[44px] h-11 flex items-center justify-center rounded-md border border-[#E2E2E2] dark:border-[#444] text-[#555] dark:text-[#bbb] hover:text-[var(--wyz-primary-text,#DF3131)]"
            >
              <FiRotateCcw className="w-4 h-4" />
            </button>
          </div>
          <p className="text-[10px] text-[#888] dark:text-[#999] leading-snug">
            Text colors, hover states and the dark-mode variant are generated automatically so contrast stays readable.
          </p>
        </div>
      )}
    </div>
  );
}
