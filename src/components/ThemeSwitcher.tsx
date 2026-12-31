"use client";

import { useColorTheme } from "@/lib/color-theme-context";
import { useTheme as useLightDarkMode } from "@/components/ThemeProvider";
import { useState, useRef, useEffect } from "react";
import { FiDroplet, FiX, FiCheck, FiLock, FiUser } from "@/components/icons/wyz-icons";
import { useModalA11y } from "@/hooks/useModalA11y";
import { ThemeCustomizer } from "@/components/ThemeCustomizer";

// 2026-12-25 (Claude): `stretch` is a second opt-in variant (alongside
// `compact`) for the mobile side-panel instance -- Torree asked for the
// little color swatch itself (not just the surrounding button) to widen
// into a full-width centered bar there, since the text label is already
// hidden below the `sm` breakpoint and the swatch is the only visible
// content on an actual phone.
export function ThemeSwitcher({ compact = false, stretch = false }: { compact?: boolean; stretch?: boolean } = {}) {
  const { theme, setTheme, availableThemes, isPersisted } = useColorTheme();
  const { theme: mode } = useLightDarkMode();
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useModalA11y(() => setOpen(false), { active: open });

  if (!mounted) return null;

  const currentPair = mode === "dark" ? theme.dark : theme.light;

  // 2026-12-27 (Claude): on the mobile side-panel instance (`stretch`),
  // the dropdown used to be an `absolute` overlay that floated on top of
  // the Rewards/Cart row and nav links below it -- Torree asked for the
  // panel content to slide the rest of the menu down when it opens (and
  // slide back up when it closes) instead of covering it. Swapped that
  // one instance to an inline grid-rows height transition (same technique
  // already used for the panel's own account-section collapse above in
  // Navbar.tsx) so it participates in normal layout flow. The plain and
  // `compact` instances (desktop header, mobile top bar) keep the
  // original absolute dropdown -- those sit in a fixed-height bar where
  // pushing content down isn't wanted, and weren't part of what was
  // asked.
  const panel = (
    <>
      {/* 2026-12-30 (Torree): title + subtitle centered and stacked, title
          15% larger (14px -> 16.1px), close X pinned to the top-right corner
          of the module instead of vertically centered beside the title. */}
      <div className="relative px-4 pt-5 pb-4 border-b border-[#E2E2E2] dark:border-[#444] flex flex-col items-center text-center">
        <h3 className="font-heading font-black text-[#333] dark:text-white text-[16.1px] tracking-[0.04em] flex items-center justify-center gap-2">
          <FiDroplet className="w-4 h-4 text-[#DF3131]" /> Site Theme
        </h3>
        <p className="text-[11px] text-[#888] dark:text-[#999] mt-1 text-center">
          {mode === "dark" ? "Dark variant" : "Light variant"} &middot; follows the sun/moon toggle
        </p>
        <button onClick={() => setOpen(false)} className="absolute top-1 right-1 w-11 h-11 flex items-center justify-center text-[#666] dark:text-[#aaa] hover:text-[#DF3131]" aria-label="Close Site Theme">
          <FiX className="w-4 h-4" />
        </button>
      </div>

      <div className="p-3 grid grid-cols-3 gap-2 max-h-72 overflow-y-auto">
        {availableThemes.map((t) => {
          const pair = mode === "dark" ? t.dark : t.light;
          const active = theme.name === t.name;
          return (
            <button
              key={t.name}
              onClick={() => setTheme(t.name)}
              aria-pressed={active}
              className={`flex flex-col items-center gap-1.5 rounded-lg p-2.5 text-center transition-all border ${
                active
                  ? "border-[#DF3131] bg-[#DF3131]/5"
                  : "border-transparent hover:border-[#E2E2E2] dark:hover:border-[#444] hover:bg-[#F5F5F3] dark:hover:bg-[#2a2a2a]"
              }`}
            >
              <span className="relative block w-full h-5">
                <span className="absolute inset-0 rounded-full overflow-hidden">
                  <span
                    className="absolute -inset-[35%]"
                    style={{ background: `linear-gradient(90deg, ${pair.primary} 50%, ${t.swatch} 50%)` }}
                  />
                </span>
                {active && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#DF3131] text-white flex items-center justify-center">
                    <FiCheck className="w-2.5 h-2.5" />
                  </span>
                )}
              </span>
              <span className="text-[11px] font-bold text-[#333] dark:text-white leading-tight">{t.label}</span>
            </button>
          );
        })}
      </div>

      <ThemeCustomizer />

      <div className="px-4 py-3 border-t border-[#E2E2E2] dark:border-[#444] flex items-start gap-2">
        {isPersisted ? (
          <>
            <FiUser className="w-3.5 h-3.5 text-[#666] dark:text-[#aaa] mt-0.5 flex-shrink-0" />
            <p className="text-[11px] text-[#666] dark:text-[#aaa] leading-snug">
              Saved as your default -- it&apos;ll be here next time you&apos;re signed in.
            </p>
          </>
        ) : (
          <>
            <FiLock className="w-3.5 h-3.5 text-[#666] dark:text-[#aaa] mt-0.5 flex-shrink-0" />
            <p className="text-[11px] text-[#666] dark:text-[#aaa] leading-snug whitespace-nowrap">
              Preview only. Sign in to save.
            </p>
          </>
        )}
      </div>
    </>
  );

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setOpen(!open)}
        className={`flex items-center bg-white dark:bg-[#252528] border border-[#E2E2E2] dark:border-[#444] rounded-full text-[12px] font-bold tracking-[0.06em] text-[#333] dark:text-white hover:border-[#DF3131] transition-all ${compact ? "p-1.5" : "gap-2 pl-1.5 pr-3 py-1.5"}`}
        aria-label="Theme settings"
        aria-expanded={open}
      >
        <span
          className={`relative h-5 rounded-full overflow-hidden ${stretch ? "flex-1 w-full" : "w-8 flex-shrink-0"}`}
          aria-hidden="true"
        >
          <span
            className="absolute -inset-[35%]"
            style={{ background: `linear-gradient(90deg, ${currentPair.primary} 50%, ${theme.swatch} 50%)` }}
          />
        </span>
        {!compact && !stretch && <span className="hidden sm:inline">{theme.label}</span>}
      </button>

      {stretch ? (
        <div className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
          <div className="overflow-hidden">
            <div className="mt-2 w-full bg-white dark:bg-[#252528] border border-[#E2E2E2] dark:border-[#444] rounded-xl shadow-lg">
              {panel}
            </div>
          </div>
        </div>
      ) : (
        open && (
          <div className="absolute right-0 top-full mt-2 w-72 max-w-[calc(100vw-1.5rem)] max-h-[85vh] overflow-y-auto bg-white dark:bg-[#252528] border border-[#E2E2E2] dark:border-[#444] rounded-xl shadow-2xl z-50 animate-fadeIn">
            {panel}
          </div>
        )
      )}
    </div>
  );
}
