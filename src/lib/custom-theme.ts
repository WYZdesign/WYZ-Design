import { clamp, hexToRgb, hslToRgb, mix, onColor, rgbToHex, ensureContrast } from "@/lib/color-utils";

export interface CustomThemeSettings {
  hue: number;        // 0-360
  saturation: number; // 0-100
  shade: number;      // 0-60  : % mixed toward black
  tint: number;       // 0-60  : % mixed toward white
}

export const DEFAULT_CUSTOM: CustomThemeSettings = { hue: 355, saturation: 72, shade: 0, tint: 0 };

type Pair = {
  primary: string; primaryHover: string; secondary: string; secondaryText: string;
  onPrimary: string; onPrimaryHover: string; primaryText: string; primaryTextSm: string;
};

const WHITE: [number, number, number] = [255, 255, 255];
const PAGE_DARK: [number, number, number] = [22, 22, 24];
const BLACK: [number, number, number] = [0, 0, 0];

export function sanitizeCustom(s: Partial<CustomThemeSettings> | null | undefined): CustomThemeSettings {
  return {
    hue: clamp(Number(s?.hue ?? DEFAULT_CUSTOM.hue), 0, 360),
    saturation: clamp(Number(s?.saturation ?? DEFAULT_CUSTOM.saturation), 0, 100),
    shade: clamp(Number(s?.shade ?? 0), 0, 60),
    tint: clamp(Number(s?.tint ?? 0), 0, 60),
  };
}

/** Base colour the sliders produce (before light/dark adaptation). */
export function customBase(s: CustomThemeSettings): [number, number, number] {
  const base = hslToRgb(s.hue, s.saturation, 50);
  return mix(mix(base, BLACK, s.shade / 100), WHITE, s.tint / 100);
}

export function customHex(s: CustomThemeSettings): string {
  return rgbToHex(customBase(s));
}

export function buildCustomPairs(raw: CustomThemeSettings): { light: Pair; dark: Pair; swatch: string } {
  const s = sanitizeCustom(raw);
  const base = customBase(s);
  const sec = mix(hslToRgb(s.hue + 35, Math.max(30, s.saturation), 58), WHITE, 0.1);

  const lightHover = mix(base, BLACK, 0.18);
  const light: Pair = {
    primary: rgbToHex(base),
    primaryHover: rgbToHex(lightHover),
    secondary: rgbToHex(sec),
    secondaryText: rgbToHex(ensureContrast(sec, WHITE, 4.5, true)),
    onPrimary: onColor(base),
    onPrimaryHover: onColor(lightHover),
    primaryText: rgbToHex(ensureContrast(base, WHITE, 4.5, true)),
    primaryTextSm: rgbToHex(ensureContrast(base, WHITE, 5.5, true)),
  };

  // Dark mode: lift the colour so it reads on near-black pages.
  const darkBase = ensureContrast(mix(base, WHITE, 0.25), PAGE_DARK, 4.5, false);
  const darkHover = base;
  const darkSec = ensureContrast(mix(sec, WHITE, 0.3), PAGE_DARK, 4.5, false);
  const dark: Pair = {
    primary: rgbToHex(darkBase),
    primaryHover: rgbToHex(darkHover),
    secondary: rgbToHex(darkSec),
    secondaryText: rgbToHex(darkSec),
    onPrimary: onColor(darkBase),
    onPrimaryHover: onColor(darkHover),
    primaryText: rgbToHex(darkBase),
    primaryTextSm: rgbToHex(ensureContrast(darkBase, PAGE_DARK, 5.5, false)),
  };
  return { light, dark, swatch: rgbToHex(darkSec) };
}

export function isHex(v: string): boolean { return /^#?[0-9a-f]{6}$/i.test(v.trim()); }
export { hexToRgb };
