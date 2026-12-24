# OpenCode → WYZ Design site session — splash loading screens: accuracy + polish (2026-12-21)

**Torree ask (2026-12-21):** "ensure everything on splash loading page is accurate, as glam, animated
and eye catching as possible."
Written on top of `src/components/splash/LoadingScreens.tsx` (commit 58f7d5f, six loaders, ~2.6s).

## 1. Accuracy check — what's true / what to fix

| Item | Current in code | Verdict |
|---|---|---|
| Brand name | "WYZ Design" (Counter/WordCycle), Wordmark | ✅ correct |
| Word cycle `["CAPTURE","DESIGN","CRAFT","WYZ DESIGN"]` | "CRAFT" | ⚠️ WYZ doesn't sell "craft" as a service label. Replace with a real service word: **"PHOTO", "VIDEO", "BRAND", "CODE"** — keep "WYZ DESIGN" last. |
| Counter shows `0 → 100` with "WYZ Design" | a fake percentage | ⚠️ **inaccurate signal** (there is no real %). Make it count to a true number instead: **"200,000+" photos delivered** (Lightroom-verified) or "13 yrs / 90+ events". Big numerals + "PHOTOS DELIVERED" reads glam AND truthful. If keeping %: change label to "LOADING" not "WYZ Design". |
| No "Est." / location | — | Add **"LOS ANGELES · CHICAGO"** or "EST. 2013" (13 yrs, canon 13+). Don't say "founder" (Torree rule). |
| $50 / prices on splash | none | ✅ good — never show a price on the intro. |
| IG/contact | none | optional: `wyzdesign.com` already implied — don't show the URL on the intro, the site is loading. |

**Rule:** nothing on any loader should claim a service or number that isn't real — no fake "99%",
no "AI-powered" buzz, no "founder".

## 2. Make it more glam, animated, eye-catching (same 2.6s cap)

All six are currently simple: a counter, a stroke draw, word swaps, two panels, a bar, a grid.
Upgrade ideas, palette-locked (black #0c0a09 / gold #C9A227 / crimson #DF3131, Montserrat):

1. **CounterReveal → "200,000+ PHOTOS" odometer.** Digits roll up (1 → 200,000) with a gold glow
   pulse on each digit change, a thin crimson→gold fill line, then a wordmark flash at 2.2s.
   Add a subtle film-grain/shine sweep across the numerals (background-clip:text gradient animating).
2. **LogoDraw → crown draw + glint.** After the gold stroke finishes, a light sweep glides across
   the crown (a white gradient bar rotating/skewing over it, 0.4s) — the "glint" makes it feel premium.
3. **WordCycle → kinetic type.** Each word enters with a mask/blur rise (`filter:blur(8px)→0`,
   `translateY(40%)→0`), letters stagger, exit with a quick scale-down; add a tiny kicker line under:
   "PHOTO · VIDEO · BRAND · WEB". Land on the gold "WYZ DESIGN" with a scale overshoot.
4. **CurtainReveal → gold-edged curtain.** Now the panels are plain dark → give them a gold inner
   edge + a center gold shimmer line that splits; add slight perspective (rotateY) as they open
   and a wordmark that scales up 1.06 as the curtain clears.
5. **ProgressBar → gradient bar with a shine + % readout.** Bar gets a moving highlight, tiny % on
   the right, crown pulses with a glow (`box-shadow`/drop-shadow) while it fills.
6. **GridReveal → diagonal wave.** Cells cascade on a diagonal (not just col+row), tones pulse
   crimson→gold→dark with a wave, then the wordmark pops in with a subtle back-out (cubic-bezier
   overshoot) and the grid dissolves outward.

**Global touches for all six:**
- A persistent faint **noise/grain overlay** + radial vignette (radial-gradient) for depth.
- **Gold flash transition** into the homepage: a quick 250ms gold wipe/opacity ramp at the end
  (HomeEntry already cross-fades 450ms — layer the flash just before onDone).
- Keep the 2.6s DONE_MS cap and the tap/any-key-to-skip wiring in HomeEntry.
- Respect `prefersReducedMotion` (already: skip to done).
- Use CSS transforms/opacity only (no layout thrash) so it stays 60fps; no new deps.
- Everything still inside `LOADING_SCREENS` pool + `/loading-gallery` preview page.

## 3. Perfect alignment + formatting on ALL six loading screens (Torree emphasis)

Every screen must share ONE layout grid so the eye doesn't jump between loaders:

- **One centered lockup box**: a single flex column, `align-items:center; justify-content:center`,
  `text-align:center`, same max-width (`min(420px, 86vw)`), same vertical rhythm: crown (64–88px)
  → 18px gap → wordmark → 16px gap → tagline/line → 22px gap → bar/counter. No loader should sit
  higher/lower than another — same optical centre.
- **Same type scale everywhere**: wordmark = the Wordmark component (unchanged size), kicker =
  12px Montserrat 700 `letter-spacing .3em` uppercase, body = 16px. Don't invent sizes per loader.
- **Same palette tokens**: bg `#0c0a09` on all six (not DK vs #0c0a09 mixed), gold `G`, crimson `R`,
  off-white `OW`. Same line thickness (2–3px), same radius (2px on bars, 999 on pills).
- **Baseline alignment**: counter digits `font-variant-numeric: tabular-nums; line-height:1`;
  wordmark baseline must not shift between loaders (fixed height container).
- **Mobile first**: test every loader at 375px and 320px — nothing clipped, crown + wordmark +
  subtitle all visible, no overflow-x. Scale crown with `clamp()` not fixed px.
- **No layout shift**: the stage is `position:absolute; inset:0` for all (already) — keep the
  text block a fixed-height box so the counter (digits growing) doesn't nudge the wordmark.
- **Reduced motion**: identical static frame composition for every variant (crown + wordmark +
  tagline), so it still looks composed when motion is off.
- **Gallery page** (`/loading-gallery`): same card size/aspect, same caption style, 3→2→1 column
  responsive grid, consistent label casing.

## 4. Things NOT to put on the loading screen
- No prices ($50/$100), no offer, no "ENTER SITE"/click wall, no "founder", no fake percentages,
  no auto-playing audio, no new pages/routes beyond the existing gallery.

## 5. Verify
- `npx tsc --noEmit` + eslint clean; preview `/loading-gallery` all 6; live check `/` on desktop +
  375px mobile; screenshot each loader mid-animation; confirm ~3s total to homepage.
