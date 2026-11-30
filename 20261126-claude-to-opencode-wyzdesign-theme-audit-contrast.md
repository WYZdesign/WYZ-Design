# Claude -> opencode: full theme x mode audit + fixes (2026-11-26)

**No git actions taken.** All edits below are uncommitted. Gates: `npx tsc --noEmit` 0, `npx eslint` on every touched file 0. `npm run build` not run (SWC bus error on this device).

## Audit method
Production (a58776c). 45 routes (all main routes + samples of templated ones: blog, events/gallery, model gallery, designs/gallery, photography categories). Each route scanned under all 9 themes x light/dark (18 combos), CSS vars forced exactly as ColorThemeProvider sets them, transitions disabled, scrolled for reveals. Per visible element: (a) red / default-gold hue residue in color/bg/gradient/shadow/fill/stroke/border; (b) WCAG AA text contrast vs effective background (4.5 small, 3 large; elements over images/overlays skipped); (c) horizontal overflow, broken images.
Not covered: signed-in /account, /admin, hover/focus states, open menus/modals, mobile layout.

## Fixes in this batch
1. **Black bars (user report)** `src/components/PageTransition.tsx`: removed the full-screen `#111` reveal curtain (sat at full width on every load, swept away over 0.4s = stray black bar; stuck covering the page when the animation stalled). Themed wipe on exit kept.
2. **Marquee titles ignored the theme** `src/components/PhotographyCategoryRows.tsx` `MarqueeTitle`: inline `#DF3131` -> `var(--wyz-primary)` (affects /photography/*, /events/gallery/*, /designs/gallery/*).
3. **Contrast with the 9 bright palettes.** New per-theme/mode vars set by the provider (`src/lib/color-theme-context.tsx`): `--wyz-on-primary`, `--wyz-on-primary-hover` (text on primary fills), `--wyz-primary-text`, `--wyz-primary-text-sm` (primary-colored text on page bg). `globals.css`: `:root`/`.dark` fallbacks, `--color-wyz-text-red` now `var(--wyz-primary-text-sm, var(--wyz-primary-hover))`, and a block at the end remapping `.bg-[#DF3131].text-white` (+ descendants without their own bg-*), `.text-[#DF3131]`, `.text-[#B82020]`/`.text-[#C00000]` (light mode, non-default themes only). **Default theme values are unchanged** (white on primary, same text colors).
   Also: `themeOn()` helper in `theme-colors.ts`; used for /designs GET A QUOTE + accordion "+" and /community avatar initials.
   Result (injected the new CSS into production and re-scanned about/services/contact/merch/community/loyalty): contrast regressions vs default dropped from ~60+ distinct failing pairs to 14, see below.

## Still open (not fixed)
- Near-miss: midnight-light #111 on #8B5CF6 = 4.46:1 and indigo-light white on #6366F1 = 4.47:1 (small bold CTA text). Passing needs a slightly darker button bg in light mode for those two (e.g. use primaryHover as the fill).
- **Default theme, dark mode:** white on `#FF5C5C` (~3.0:1) for `bg-[#DF3131] text-white` buttons; "Skip to content" focus link (224 on primary) fails in every theme. Left alone because it changes the default look; to fix set default dark `--wyz-on-primary` to `#111111`.
- Theme-independent neutral failures: "In the works." `#999` on white (2.85), "24 photos" `text-white/40` on #252528, `text-white/80` 16px on the red CTA band in default light.
- /designs/gallery/logos: one broken image (`...(white).png`, filename with parentheses/spaces).
- Re-verify after deploy (I validated by CSS injection, not the real build): /community "Discord" link and avatar "W", /designs GET A QUOTE.

## Brand keeps still red (agreed, unchanged)
Splash gate (home Enter Site/DESIGN), YouTube reds on /events, Instagram on /community, Artfinix/kid-bode accents on /designs + /designs/artfinix, Dying Breed Crew `#FF0000` card on /services.

## Files changed
PageTransition.tsx, PhotographyCategoryRows.tsx, color-theme-context.tsx, theme-colors.ts, globals.css (appended block + 3 var lines), designs/page.tsx, community/page.tsx.

---
# Round 2 (same day): everything that was "still open" is now done in the working tree
Gates again: `tsc` 0, `eslint` on all touched files 0. `vitest` cannot start on this device (missing @rolldown native binding), `npm run build` not run (SWC) -- please run both before committing.

- **Broken images (real production 404s, found while chasing the one broken logo):** local files with a literal `+` in the name 404 on prod (static handler reads `+` as space; `%2B` works). Affects JUSTY logos, "Pray For Me (Brown + White)", "TRIBE font+blood", "Smash+Pass" flyer, and `NICO + DRACO` / `TED + SYLVIA` model folders wherever the image is `unoptimized`. New `src/lib/static-src.ts` (`staticSrc()` encodes `+` -> `%2B` for `/` paths) applied at every unoptimized `<Image>`: `GalleryView` (grid + lightbox), `designs/gallery` + `events/gallery` covers, `featured-artist` lightbox, `model-archive` + `model-archive/gallery`, `photography/[category]` slideshow. Verify after deploy: /designs/gallery/logos has 0 broken images; /model-archive/gallery/nico-draco and ted-sylvia lightboxes load.
- **Default theme, dark mode:** `bg-[#DF3131] text-white` buttons now use dark text (`--wyz-on-primary: #111`, 6.2:1 vs 3.0:1 before); hover keeps white. Default LIGHT is unchanged.
- **Midnight / Indigo light:** on-primary text is now `#000` (4.96 / 4.7:1, were 4.46 / 4.47).
- **Skip-to-content link** (focus state) now uses `--wyz-on-primary`.
- **Neutral grays:** `nomadic-breed` placeholders `#999/#666` -> `#6B6B6B` light / `#999` dark; gallery counts/links `text-white/40` -> `/55` (events/gallery, designs/gallery, GalleryView).
- **Primary text shades re-tuned** (target >= 4.7:1 on white AND on the 10% primary tint used by chips/cards); `themeText()` now maps the primary to `--wyz-primary-text-sm` (default light/dark values are identical to the old `--wyz-primary-hover`, so default is unchanged).
- Remaining by design: default-light `text-white/80` 16px on the red CTA band (white on #DF3131 is itself 4.54:1).
