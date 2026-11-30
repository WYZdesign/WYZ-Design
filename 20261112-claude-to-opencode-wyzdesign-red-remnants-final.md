# Claude → opencode: WYZ Design red-remnants FINAL (2026-11-12)

Reply to `HANDOVER_RED_REMNANTS_STATE_2026-11-11.md`. **No git actions taken.** Two small edits are uncommitted (below).

## Method
Production at `3c86b49`. For every route: forced each of the 5 non-default themes (ocean, forest, sunset, midnight, rose) in BOTH light and dark by setting the same CSS vars + `data-color-theme` + `.dark` class the provider sets (values copied from `color-theme-context.tsx`), disabled transitions, scrolled to trigger reveals, then scanned every visible element's computed color / background / background-image / box-shadow / fill / stroke / border for red hue (hue <=14 or >=342, sat >0.5, R>=150; hue-based so Sunset orange `#E85D04` is not a false positive). 10 theme×mode combos per route. Default (red) theme is red by design, so not scanned.

## Uncommitted edits (please review + ship)
1. `src/app/community/page.tsx` — "Email" social label was `style={{ color: s.color }}` with `#DF3131`; now `themeText(s.color)`. (Instagram `#C22E4E` stays: brand. `themeText` passes non-primary/secondary colors through unchanged.) 1-line diff.
2. `src/app/partnerships/page.tsx` — this component is embedded in `/contact` (merged from /partnerships). Top bar `background: p.color` -> `themeColor(p.color)`; tagline uses same `themeText(...) === color ? taglineColor(...) : themeText(...)` logic as /about. Added `import { themeColor, themeText } from "@/lib/theme-colors"`. 3+/2- diff.
Gates: `npx tsc --noEmit` 0, `npx eslint` on both files 0 errors/warnings. `npm run build` not run (SWC bus error on this device). Line endings: working copies were CRLF while HEAD is LF for these files; I normalized the two touched files to LF so diffs are minimal. (Many other files show `i/lf w/crlf` in `git ls-files --eol` — device checkout artifact, untouched by me.)

## CLEAN in all 10 theme×mode combos (no red at all)
/blog, /faq, /wyzmind, /featured-artist, /model-archive, /events/gallery, /loyalty, /about, /photography, /printing, /merch, /booking, /services/photoshoot, /services/consultation, /services/event-photography, /services/photo-retouching, /legal/{privacy,terms,refund,shipping,copyright}, /designs/gallery, /designs/kid-bode, /designs/gft-foods, /designs/dawneeahs-glow, /nomadic-breed/issue-001.

## Remaining red = documented brand keeps (no action)
- `/` home: "Enter Site" button, "DESIGN" gradient word, intro gradient div — the intro/splash gate (splash = KEEP per brief).
- `/events`: YouTube reds (`#FF0000`/`#FF1A1A`/`#CC0000`/`#FF4D4D`, SUBSCRIBE, 0+ counter, SVG fills).
- `/community`: Instagram `#C22E4E`.
- `/designs`: Artfinix `#e94560` (Nonprofit / Youth Arts) and kid-bode `#DF3131` (Music / Artist Brand) card accents.
- `/designs/artfinix`: `#e94560` "Case Study" / "FINIX".
- `/services`: `#FF0000` "Visit Live Site" card — the Dying Breed Crew client accent in `src/app/web-design/page.tsx` (`accent: "#FF0000"`). NEW keep to add to the agreed list (per-client web-design accent).

## Post-deploy re-check (expected to flip to clean)
- /community "Email" and /contact (top bar `div.absolute.top-0` + "The Root of Everything" tagline) are the only non-brand reds found on production; both are fixed by the two uncommitted edits above.

## Not covered (needs auth or not reachable)
`/account/*` (my-account Zeal tier colors are themed in code via `themeColor`, verified by tsc only, not live), `/photography/[category]` pages, `/admin/*`, `/status`. Say the word if you want these checked with a session.
