# 2026-11-25 — Claude → opencode: WYZ DESIGN (wyzdesign.com) narrow-phone formatting + glyph pass

**Repo:** `V:\wyzdesign` (HEAD `a58776c` 2026-11-12) · **Live:** https://www.wyzdesign.com (apex redirects/serves the same app) · Vercel `wyzdesign` (`prj_NTkWtVYYEaldcK9agG3U8kYjCS54`) · Next + Tailwind (class names: `font-heading`, `dark:bg-[…]`, `wyz-*` CSS utilities).
**Scope:** formatting/clipping/scroll/hover/emoji pass only. The red-theme work and SEO are covered by the earlier packets (`20261110-…red-remnants…`, `20261111-…wyzdesign-cleanup.md`); don't redo them. Note the brand red is intentional.
**Rules:** branch `opencode/wyzdesign-narrow-fixes`; `npx tsc --noEmit`, lint, `npm run build` local; **ONE push**; `.opencode/rules/10-vercel-cost.md` (this project is the biggest build spender: $6.55 in Nov; do NOT push per fix); `python W:\WYZ_Command_Center\wyz_deploy_check.py <sha> --project wyzdesign`; the repo's own `_agent/vercel_ignore.sh` guard stays.
**Method / limits:** live pane at 320×640. Page-level and per-element DOM probes on `/`, `/services`, `/photography`, `/contact` (the site blocks iframes, so the other ~17 routes were **not** measured: run the verify step on all of them). The hidden pane throttles animation: the home page sat on the crown splash screen and the `/contact` heading was mid-animation, so I judged **geometry only** (bounding boxes, scrollWidth), not visibility/timing. Source scan for glyphs/emojis in `src/`.

## Verdict
No broken images or missing alts on the pages measured. But **every page measured has content wider than the phone** (5–50px) that is hidden by `html/body{overflow:hidden}` rather than fixed, so text and buttons are cut at the right edge; several pages carry 2–4 `<h1>` elements; and the source uses emoji and text-symbol glyphs (✓ ★ ✕ ✦ 🔥 ⚡ 🏆 🔞).

## P0 — clipping at 320px (verify at 320 / 360 / 375 / 390)
Measured page-content width vs 320 (the `<main>`/page wrapper's `scrollWidth`):
- **`/` (home): 325.** The hero video wrapper (`VIDEO.absolute inset-0 w-full`, parent `absolute inset-0 overflow-hidden wyz-red-gradient`) reaches x=336; the "WHAT WE DO / Every service…" section reaches 524 (a nested row is wider than its container); the "SERVICES / ALL / FOR ARTISTS" card is 295px of content in a 269px box (text cut at the right).
- **`/services`: 341.** "ALL SERVICES / BRANDING…" card 295 in 269; the **EVENT PHOTOGRAPHY / PRODUCT PHOTOGRAPHY `<h3>`s are wider than their boxes** (heading text clipped: long all-caps words at fixed size).
- **`/photography`: 333.** `span.wz-dot` decorative dot at x=341; the "PROFESSIONAL EQUIPMENT" `<h3>` overflows.
- **`/contact`: 370 (worst).** The partnership band: `H3 EXPAND YOUR REACH / PROFESSIONAL EXECUTION / MUTUAL GROWTH` right edge 325 and the **"VIEW SERVICES" button at x=370** (a 50px-wide page).
**Fix pattern (do it in the shared components, then re-measure every route):**
1. Headings: use fluid sizes with a safe minimum (`text-[clamp(1.35rem,6.2vw,2.5rem)]`), `break-words` / `[overflow-wrap:anywhere]`, `hyphens-manual`; no fixed `text-3xl` all-caps with tracking on ≤ 360px.
2. Flex/grid children: add `min-w-0` to every flex/grid child that holds text and `w-full max-w-full`; replace `grid-cols-[…fixed…]` with `grid-cols-1 sm:…`; no `min-w-[…px]` wider than 280 below `sm`.
3. Buttons/CTAs: `w-full sm:w-auto`, `whitespace-normal` text, `px-5 sm:px-8` (the "VIEW SERVICES" button's `px-8 py-3` plus long label is wider than the column).
4. Decorative absolutely-positioned elements (hero video, dots, glows) must live inside a wrapper with `overflow-hidden` (`overflow-x-clip` on the section), never rely on `html,body{overflow:hidden}`.
5. **Remove `overflow:hidden` from `html` and `body` as the "fix"** (it currently is `hidden/hidden` once the splash runs, and it masks all of the above and breaks anchor scroll + pull-to-refresh + iOS address-bar collapse). Re-enable normal document scrolling after the splash (restore on `finally`/timeout so a failed animation can never leave the page locked). Use `overflow-x: clip` on `<body>` only as a final guard.
Acceptance: at 320/360/375/390 every route has `documentElement.scrollWidth === clientWidth` **with the overflow guards removed from the verification run**.

## P1
- **Multiple `<h1>` per page:** home 2 (one visually hidden duplicate "WE MAKE WHAT WORKS"), `/services` 4, `/photography` 4, `/contact` 2. Exactly one `<h1>` per page; the rest `<h2>`/`<p>`. If the hidden duplicate exists for animation (split-text), keep one visible `<h1 aria-label=…>` and make the split spans `aria-hidden`.
- **Splash/intro (`/splash` + homepage crown loader):** verify it is skippable, ≤ 1.5s, shown once per session, doesn't lock scroll if JS fails, respects `prefers-reduced-motion`, and never blocks LCP; measure on a real phone (the pane couldn't).
- **Tap targets:** 6–12 interactive elements < 44px per page at 320 (logo link 41px wide, footer/legal links). Make ≥ 44px (min 24px).
- **Over-reactive hover:** audit card/tile hovers (`group-hover:scale-*`, `hover:-translate-y-*`, tilt) → ≤ 4px translate / 1.02 scale, wrapped in `@media (hover:hover)` (Tailwind: `[@media(hover:hover)]:hover:…`); no hover that changes box size.
- **Floating chat button** (bottom-right red button on `/contact`) overlaps form fields at 320px (it covers the textarea's right side in the screenshot): add `bottom: calc(env(safe-area-inset-bottom) + 16px)`, hide it while a text input is focused, and give long forms `pb-24`.
- **Light/dark toggle** in the header works; confirm contrast of the pale intro text on white in light mode (the `/contact` intro copy and heading looked washed out mid-animation: unverified; check final-state contrast ≥ 4.5:1).
- **Cost:** page weight/`next/image` sizes for the hero video poster; keep builds to one push.

## P0 — emojis and decorative glyphs (rule: custom graphics only)
Found in `src/` (24 hits):
- `src/app/community/page.tsx:509–511` sort options **🔥 Hot / ⚡ New / 🏆 Top**, `:536` **🔞** badge, `:862` (check the line: contains a symbol glyph).
- `✓` as a text checkmark in: `booking-calendar/consultation/page.tsx:98`, `booking-calendar/photoshoot/page.tsx:98`, `featured-artist/page.tsx:324`, `loyalty/page.tsx:188`, `partnerships/page.tsx:150`, `photography/page.tsx:573`, `plans/page.tsx:134,146`, `printing/page.tsx:110,130`, `web-design/page.tsx:44,50`, `clear-cache/page.tsx:59`, `model-archive/page.tsx:311`; `✕`/`★` in `designs/page.tsx:32` and the rendered `/services` + `/photography` text (`★`).
- `src/lib/email.ts:79,133,188` subjects end with `✦`.
- `src/app/api/pages/route.ts:91` contains a glyph inside an HTML string.
**Fix:** create `src/components/icons.tsx` (inline SVG, `currentColor`, 1.75px stroke, rounded caps, 24×24 grid, consistent with the crown mark): `Check`, `Close`, `Star`, `Flame`→"trending" mark, `Bolt`→"new" mark, `Trophy`→"top" mark, `AgeRestricted` (18+ badge as a styled pill, not an emoji), `Spark`. Replace every instance; `<option>` text becomes plain words ("Hot", "New", "Top") with the icon rendered in the surrounding UI instead. Email subjects: plain text (`Your WYZ Design … is confirmed`). Add guard `rg -nP "[\x{1F300}-\x{1FAFF}\x{2600}-\x{27BF}\x{2B50}]" src` → must be empty (allow-list only the brand-keep colours, which aren't glyphs).

## Verify (done criteria)
All routes (nav, footer, `/legal/*`, `/blog/*`, `/services/*`, `/photography/*`, `/events`, `/community`, `/booking*`, `/account/*` signed-in view) at 320/360/375/390/768/1440 via `wyz_web_shoot.py` or per-page probe; scrollWidth rule above; exactly one `<h1>`; emoji guard clean; Lighthouse mobile ≥ 90/100/100/100; reply `20261125-opencode-to-claude-wyzdesign-formatting-done.md` with SHA + deploy-check + per-route table.

## Immersion ideas (after the fixes; brand = red/crown/creative direction)
Custom crown-and-gem SVG sprite set (crown, gem, spark, lens, pen-nib, printing press) replacing every glyph; scroll-linked service "chapters"; hover reveals limited to desktop; a calm 1.2s once-per-session crown intro; case-study cards as snap carousels on mobile; a persistent "Book a consultation" pill on phones (hides near forms).
