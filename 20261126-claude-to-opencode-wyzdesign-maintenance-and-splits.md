# Claude → WYZMiND: WYZ Design maintenance + page splits (2026-11-26)

No git actions were taken. Please review, commit, and deploy.

## Done in the working tree (tsc 0, eslint clean on touched files)
- `src/app/community/page.tsx` split from 969 to about 252 lines. New `src/app/community/_components/`: types, highlights-data, CommunityStats, HighlightsGrid, NewsFeed, ThreadFilterBar, ThreadComposer, ThreadList, UpcomingEvents, SocialLinks, NewsletterCard, DiscordSections, AgeGateModal. Emoji in the sort filter replaced with plain text. "Subscribed" now uses `CheckIcon`.
- `src/app/printing/page.tsx`: the missing `rave-flyers-wallpapers.webp` now points to the existing `print_1.jpg`. Swap in the real asset if you have it. Line endings normalized to LF to match the index.
- `src/app/api/zeal/earn/route.ts`: the 500 response no longer leaks `e.message` (the `detail` field).

## Findings not yet fixed (for you)
- Backend: add rate limiting and `Cache-Control: no-store` to `api/order-summary` and `api/gift-card/lookup`. Consider rate limits on model-photos, models, loyalty, and zeal/status.
- Media: `nomadic-breed/article/[slug]` is missing author/hero images and is an orphan route. `src/lib/magazine/issue-001.ts` is dead data with 14 missing images.
- Dead code: 12 unused modules, and redirect-shadowed pages such as `/home`. Delete if you agree.
- Assets: videos over 3MB, `file.mp4.mp4`, and a 1.9MB `cover.jpg`. `.git` is 1.4GB.
- Splits still to do: designs, printing, events, booking, photography, my-account, model-archive, faq, featured-artist, legal pages, Navbar, SplashVariantComponents, layout, and `photography-category.ts` (7459 lines of data, move to JSON or lazy-load).
- `HANDOVER_FORMATTING_2026-11-25.md`: not started, awaiting Torreé's go-ahead.

## Verify
`npx tsc --noEmit` and `npx eslint src/app/community`. `next build` and vitest could not run on my device, so please run them in CI.

---

# Round 2 (2026-11-27): Torreé's punch list. All edits are in the working tree, tsc 0, no git actions.

## Done
- **Newsletter confirm bug**: `api/newsletter` token was split on "." but emails contain dots, so every confirm link failed. Now parsed from the right. Welcome and confirm emails link `/downloads/wyz-brand-audit-guide.pdf`.
- **Brand Audit guide**: rebuilt as a 12-page branded PDF plus an interactive HTML twin (`public/downloads/wyz-brand-audit-guide.{pdf,html}`). It has a cover, 7 scored questions, cited stats, scorecard, 30-day plan, and sources. Sources: Lindgaard 2006 (50 ms), Google/SOASTA 2017 (+32% bounce, 1s to 3s), Portent 2019, Stanford Web Credibility (46.1%), Edelman 2019 (81%), and Lucidpress 2019 (labeled as a vendor survey). **Please re-verify each figure against its source before launch.**
- **Services > Plans**: "PLANS + PRICING" title; flip cards now use a one-open-at-a-time accordion (no scrolling); auto-renew text is 12px at 80% width; free audit detached full-bleed with the hero gradient; calculator rebuilt (goal quick-start, tap tiles, level meter that unlocks plans).
- **Chatbot**: new `src/lib/chat-knowledge.ts` (accurate scoped knowledge, hard rules, input screening, output filter, whole-word fallback). `api/chat` screens input, drops forged assistant turns, and sanitizes profile names. `ai-chat.ts` gained an Anthropic provider. `ChatRichText` renders safe links in the widget and on /faq. **Action: set `ANTHROPIC_API_KEY` (and optionally `CHAT_MODEL`) in Vercel.** Before this, prod could only reach the keyword fallback, because the default Ollama URL is localhost and unreachable from Vercel. Also stop using `deepseek-coder` (a code model); default is now `llama3.1:8b` via `OLLAMA_CHAT_MODEL`.
- **Blog**: category strip is attached to the top of each post, full width, hover only (always visible on touch). "Featured" pill hugs its text.
- **FAQ**: hero "FREQUENTLY ASKED" stays on one line.
- **Merch**: Complete the Fit is center aligned, with at least 3 sets guaranteed via real pairings.
- **Rewards**: added "Free 11x17 print" (600 Zeal) to `ZEAL_REWARDS` and `loyalty/page.tsx`, so the grid is 6.
- **Designs**: Quick View is anchored to the bottom of the image; a "New drops / Shop all" tile fills the strip. A real extra product must be published in Printful. Case studies are 1x4 on desktop. Kid Bode is gold (#D4A017, darker ink in light mode).
- **Nomadic Breed / DBC**: CTA button uses theme colors; the dead "Back to all brands" link is removed.
- **Footer**: social links sit directly under the "Stay in the loop" text.
- **Themes**: ordered by hue (Classic, Sunset, Amber, Forest, Ocean, Sky, Indigo, Midnight, Rose). Ocean is now teal and Midnight is a true purple for separation. Nav-video `hue-rotate` values updated to match (173 and 271).
- **Dark mode**: no true black. `--dm-deep` is #19191B, and bg-black/#000/#0A0A0A fills are #161618. Desktop header text is near-black with a dark glow in dark mode, and white with a white glow in light mode.
- **Splash**: first visit to "/" now paints solid black immediately and hides the header and home until the splash takes over (inline head script plus the `wyz-splash-pending` class, cleared by HomeEntry).
- **Home carousels** (`SmoothCarousel`): the order is always photo, design, video (items are random per load). They preload everything before they appear, seamless loop with no gap, uniform height, natural width per item (no crop), and videos pause off-screen. Client logos are no longer in the gallery strips.
- **Home services cards**: icon turns white on hover in every theme; tab row has top padding (no crop) and is centered under "Services".
- **Events hero**: 13 optimized hero clips (`public/videos/diy-shows/hero/`, start at the 5s mark, 30s, silent, 0.7 to 2.9 MB), random per refresh. The Photo Mixers section is scaffolded (see To do).
- **Photography 18+ sign-in**: `signIn("google", { redirect:false })` never opens Google (that is why it did nothing). It now redirects, then the hook records age verification on return. Signed-in visitors no longer get bounced to a second sign-in screen. Per-tab fallback if the Redis flag fails to persist.
- **Titles**: `TitleDescBalancer` centers the description under each centered h1, scales the title up to 1.35x if the description is more than 40% wider, then clamps the description width.

## To do (WYZMiND or needs Torreé)
1. **Photo Mixers carousel**: copy the horizontal "recap" videos from `G:\My Drive\Videos\FD Events\FD Mixers` into `public/videos/photo-mixers/`. Optimize them the same way as the hero clips: `ffmpeg -an -vf scale='min(1280,iw)':-2 -c:v libx264 -crf 28 -movflags +faststart`. Then add `{ title, video }` entries to `PHOTO_MIXERS_RAW` in `src/lib/data/events.ts`. The section appears automatically under Client Events.
2. **Printing "Prints + Posters" card**: currently uses `print_1.jpg`. Waiting on Torreé to approve a stock photo (Unsplash license) of stacked posters.
3. **Upscaling photography and hero banners**: needs the original files. Run Real-ESRGAN (or Topaz) on the Shadow PC and re-export. Logo intro videos are 720p; re-render from the project files at 1080p if possible.
4. **Carousel uniformity elsewhere**: `designs/page.tsx` has its own copy of the carousel. Replace it with `SmoothCarousel` (add an `onItemClick` prop for the lightbox). Same for the photography filmstrips and `EventsVideo` carousels: fixed height, natural width, preload before showing.
5. **Page-title audit**: any h1 that isn't center-aligned is skipped by `TitleDescBalancer`; list them with `grep -rn "<h1" src/app | grep -v text-center`.
6. **Ordering of splits** from the first handover is still open.
7. Verify visually: the dark-mode header and nav-dropdown, the splash black guard (hard refresh on "/"), the 18+ Google redirect in prod, the carousels on slow 3G, and every theme in both modes (new Ocean/Midnight colors).

---

# Round 3 (2026-11-27): coverage sweep. tsc 0, eslint clean on all touched files, no git actions.

## Done
- **API hardening**: `order-summary` and `gift-card/lookup` now have IP rate limits, strict `cs_` session-id validation, and `Cache-Control: no-store`. Rate limits (30 to 120 per minute per IP) were added to `search`, `models`, `model-photos`, `album-images`, `printful-catalog`. `zeal/earn` no longer leaks error text. `stripe-status` was already admin-gated.
- **Glyph/emoji pass** (formatting packet P0): ✓, ★, ✕, ○ replaced with SVG icons in featured-artist, loyalty, model-archive, plans, web-design, designs. `src/app/api/pages/route.ts:91` (HTML string) and `src/lib/email.ts` (✦ in subjects) are still open.
- **Single h1 per page**: the desktop/mobile duplicate h1s on `/services` and `/photography` are now `div role="presentation"` on the hidden variant. `/` and `/contact` still need a check.
- **Chat bubble**: hides while a form field outside the chat is focused (it covered textareas on phones).
- **Designs carousels** now use the shared `SmoothCarousel` (uniform height, natural width, preload, seamless loop). The lightbox now actually opens on click (nothing dispatched the old `open-lightbox` event).
- **Nomadic Breed**: the section cards linked to non-existent `/nomadic-breed/category/*` pages (404); they now go to `/nomadic-breed/issue-001`. Sample article route is `noindex` until its hero/author images exist. `/nomadic-breed/tag/*`, `/category/*` and `/author/*` links inside the article page still 404.
- **Sweeps with no findings**: no local `/images`, `/videos` or `/downloads` reference points to a missing file (outside the sample article and `issue-001` data).

## Still open (needs a browser, real devices, or decisions)
1. **Overflow at 320/360/375/390** (formatting packet P0): `html{overflow-x:clip}` plus `body{overflow-x:hidden}` still mask wider-than-phone content. I could not reach prod from my sandbox to measure. Please run the 320px probe on every route with those guards removed, then fix the offenders listed in the packet (`/` hero wrapper, "WHAT WE DO" row, `/services` h3s, `/photography` `.wz-dot`, `/contact` partnership band and its VIEW SERVICES button). Use `min-w-0`, fluid `clamp()` headings, and `overflow-x-clip` on decorative wrappers.
2. **Tap targets under 44px** (logo link, footer/legal links); **hover audit** (translate at most 4px and scale at most 1.02, inside `@media (hover:hover)`).
3. **Remaining large-file splits** (by size): `designs/page.tsx`, `printing/page.tsx`, `events/page.tsx`, `booking`, `photography/page.tsx`, `my-account`, `model-archive`, `faq`, `featured-artist`, legal pages, `Navbar.tsx` (500+), `SplashVariants*`, `layout.tsx`, and the 7,459-line `photography-category.ts` data (move to JSON or lazy-load). Use the `_components/` + generated-slice approach from the community split.
4. **Dead code to delete**, if you agree: 12 unused modules, `lib/magazine/issue-001.ts`, redirect-shadowed pages such as `/home` and `events/route.ts` next to `events/page.tsx`. Oversized assets: videos over 3 MB, `file.mp4.mp4`, 1.9 MB `cover.jpg`, `.git` at 1.4 GB.
5. **Secrets/config to set**: `ANTHROPIC_API_KEY` (chatbot). Rotate nothing found; no secrets were found in the repo.
6. **Tests**: vitest and `next build` cannot run on my device. Run both in CI (`api.test.ts` and `routes.test.ts` now exercise rate-limited routes).

## Round 4 (2026-11-27) - overflow, tap targets, hover cap, print image
No git actions taken. tsc 0 (use `npx tsc --noEmit --incremental`; a cold run takes ~2 min).

Done:
- 320px overflow: `/partnerships` (also shown on /contact) h3s and CTA buttons now wrap/shrink; `LeadMagnet` h3 `break-words`; `web-design` "Book Consultation" button `px-8 sm:px-12`; `photography` stats row `flex-wrap`.
- Hover audit: every `hover:scale-105/110/1.03+` is now `hover:scale-[1.02]`; disabled on `(hover:none)` in globals.css.
- Tap targets: `@media (pointer:coarse)` rule gives footer links and the header logo link a 44px min height (globals.css, end of file).
- Printing: new `public/images/printing/prints-posters-spread.jpg` (fanned spread of 7 of Torreé's own flyers) used on the Prints + Posters flip card; scrim lightened so the image shows.
- Line endings normalized to LF on merch/page, ScrollToTop, EventsVideo, PhotographyModals (index is LF).

Needs WYZMiND:
- Set `ANTHROPIC_API_KEY` (chatbot provider). Re-verify the stats cited in `public/downloads/wyz-brand-audit-guide.pdf/.html`.
- Copy Photo Mixers recap videos (non-vertical) from `G:\My Drive\Videos\FD Events\FD Mixers` to `public/videos/photo-mixers/` and add entries to `PHOTO_MIXERS_RAW` in `src/lib/data/events.ts`.
- Designs strip needs a real extra Printful product; a "Shop all" tile fills the slot until then.
- Upscaling hero/photography images and 720p intro videos is a Shadow PC job (Real-ESRGAN/Topaz) and needs the originals.
- Delete dead code and oversized assets listed in Round 1; large-page splits (photography, Navbar, printing, designs, events, booking, model-archive, faq, featured-artist, legal, SplashVariants, layout, photography-category.ts) remain.
- Visually verify in prod: splash black guard, dark-mode header text, carousels, all 9 themes, the 18+ Google redirect, 320px on `/` and `/services`.
- Remaining glyphs: `src/app/api/pages/route.ts:91`, `src/lib/email.ts` subjects.

### Round 4 splits (tsc 0, eslint clean)
- `src/app/designs/page.tsx` 434 -> ~370 lines: `_components/SimpleLightbox.tsx`, `AccordionServiceCard.tsx`, `case-studies.ts`.
- `src/app/printing/page.tsx` 463 -> ~263 lines: `_components/PaperAccordion.tsx`, `StickerCard.tsx`, `FlipCardInline.tsx`, `print-data.ts`.
- `src/app/events/page.tsx` 419 -> ~270 lines: `_components/YouTubeSection.tsx`.
Still to split: photography, Navbar, booking, model-archive, faq, featured-artist, legal pages, SplashVariants*, layout, photography-category.ts.

### Round 4 close-out vs HANDOVER_FORMATTING_2026-11-25
- Glyphs: `api/pages/route.ts` checkmarks now inline SVG; `email.ts` subjects already glyph-free; no emoji left in tsx.
- Overflow: html/body already use `overflow-x: clip` (not hidden), so scroll/anchors are fine. Live probe at 320px on `/`: scrollWidth 320, only offender was the LeadMagnet h3 (fixed locally, `break-words`). `/contact`, `/services`, `/photography` offenders fixed locally. Please re-measure 320/360/375/390 on the deployed build.
- h1 count: source has one `<h1>` on home/services/photography/contact; the live DOM of `/` showed two (one zero-width), which looks like an older deploy. Re-check after deploy; if it persists, look at `HomeEntry` rendering `HomePage`.
- Chat bubble: already hides on input focus and avoids overlapping elements (ChatWidget).
- Not doable here: upscaling (needs originals + Shadow PC), Photo Mixers videos (WYZMiND copies from G:), remaining large splits.

## Round 5 (2026-11-28) - custom theme builder + more splits
No git actions. eslint clean on all touched files; tsc passes on the touched files (scoped config), full-repo tsc timed out on the device in this session, so please run `npx tsc --noEmit` in CI/locally.

New: **Custom theme** (Theme dropdown -> "Customize colors")
- `src/components/ThemeCustomizer.tsx`: color wheel (hue + saturation by drag/tap/arrow keys), Hue / Saturation / Shade / Tint sliders, hex field, reset. Any change switches the site to the live "custom" theme.
- `src/lib/custom-theme.ts` + `src/lib/color-utils.ts`: derive the full variable set (primary, hover, secondary, on-primary, primary-text, dark-mode pair) from the sliders with WCAG contrast guards (4.5:1 text), so every `--wyz-*` consumer, the `.wyz-red-gradient` remap and the dark mode variant follow it automatically.
- `src/lib/color-theme-context.tsx`: `ColorThemeName` now includes `"custom"`; context exposes `custom`, `setCustom`, `resetCustom`; `--wyz-hue-rotate` is set so the nav video recolors (`globals.css`, last rule). Signed-in users persist it (`wyz-color-theme-custom`); guests are preview-only like presets.
- `ThemeSwitcher.tsx`: panel scrolls (`max-h-[85vh]`), mounts the customizer.
- Verify visually: drag the wheel in light and dark, check buttons/text contrast on extreme shades/tints, nav video hue.

More splits (all `_components/` or `navbar/`): Navbar (`navbar/nav-data.ts`, `navbar/ThemeToggle.tsx`), booking (`booking-data.ts`, `CalBooking.tsx`), model-archive (`models-data.ts`), faq (`faq-data.ts`), featured-artist (`ArtistGallery.tsx`), photography (`PhotoFlipCard.tsx`).
Cleanup: delete untracked `tsconfig.check.json` and `tsconfig.check2.json` (my scoped typecheck helper; the sandbox would not let me remove it).
Still open: legal pages, SplashVariants*, layout.tsx, `photography-category.ts` (7.4k-line data), photography/events filmstrip carousel unification, upscaling (Shadow PC), Photo Mixers videos (copy from G:).

### Round 5 addendum
- Photography page carousels (`AutoScrollRow` in `PhotographyModals.tsx`) now delegate to `SmoothCarousel` (same engine as home/designs). Events `VideoCarousel` already uses uniform height + natural width; the `[category]` filmstrip (`PhotographyCategoryRows.tsx`) is a separate grid/row component and was left as is.

## Round 6 (2026-11-30) - vision-verified bug sweep
Visually walked the LIVE deployed site (desktop + dark/light) with the browser pane and caught 3 real, pre-existing bugs not mentioned in earlier packets. No git actions; these are in the working tree only until deployed, so they will not show on wyzdesign.com until applied.

1. **Hero heading could get permanently stuck invisible.** `TextMaskReveal.tsx` (used by the home hero) relies on a synchronous "already visible" check or an IntersectionObserver to reveal; both can race during the splash hand-off and never fire, leaving the heading translated off-screen forever (reproduced: skip splash via sessionStorage + reload). Fixed with a 1200ms watchdog timeout that forces it visible regardless. `TextSplit.tsx` has the same pattern but already degrades gracefully (per-character opacity 0, not a 105% translate that hides the whole line) -- left as is, lower risk, but worth the same watchdog if you see it stick.
2. **Dark mode: `.dark [class*="bg-white"]` was a substring match**, so it also caught every `bg-white/5`, `/10`, `/20`, `/70`, `/80` translucent overlay sitewide (nav "More" dropdown active item -- hid the brand video entirely, Navbar, admin panels x6 files, photography modals, events video, model-archive, featured-artist, printing, GalleryView, Testimonials, PhotographyCategoryRows) and solidified them to an opaque dark surface in dark mode. Narrowed to `[class~="bg-white"]` (exact token only) so `bg-white/NN` stays translucent as in light mode. Please re-check the "More" nav dropdown and the admin panels in dark mode after deploy.
3. **Plain-text hero headings could wrap one letter per line.** Global `h1,h2,h3 { overflow-wrap: anywhere }` + `.wz-stack { width: min-content }` (used on every hero h1) is a known CSS footgun: unlike `break-word`, `anywhere` counts its own break opportunities toward min-content intrinsic sizing, collapsing the box to a single character's width. Reproduced live on `/printing` ("DIGITAL PRINTING" rendered as one vertical letter per line). Pages whose h1 goes through `TextSplit` (home, services, etc.) were incidentally shielded by its per-word `white-space:nowrap` wrapper; plain-text h1s (printing, and check any others) were not. Changed `anywhere` -> `break-word` for h1/h2/h3 (same overflow protection, no intrinsic-size collapse). **Please visually re-check every hero title after deploy**, especially ones with long single words.

Also verified live and working as intended (no changes): dark-mode nav text (near-black + dark glow) vs light-mode (white + white glow); dark-mode page background is #252528, not pure black; light/dark toggle.

## Round 7 (2026-12-01) - 415 age-gate bug, carousel "+"-path 404, flip-card race
Reported directly by Torreé this round (not found by my own sweep): the 18+ category gate did nothing when clicked, home/designs/photography carousels "went blank" after the first 4-5 tiles, and the printing-page flip cards sometimes showed the front's title/text while flipped to the back. All three reproduced live and are fixed in the working tree (not yet committed by me, per the no-git-actions rule).

1. **18+ age-gate POST always 415'd, so "click Intimate/Bodypaint -> nothing happens" was never actually a sign-in bug.** `src/proxy.ts`'s Content-Type allow-list ran on every non-GET/HEAD `/api/*` request, but `AgeGateModal.tsx` / `useNsfwSession.ts` call `fetch("/api/nsfw/verify", { method: "POST" })` with **no body and no Content-Type header** (nothing to describe), so the middleware rejected it with 415 before the route handler ever ran. Fixed by only enforcing the allow-list when a body is actually present (`content-length > 0` or chunked transfer-encoding). Verified live: the same POST now reaches the handler and returns 401 (needs sign-in) instead of 415.

2. **Carousels (home, designs page, photography modals -- all share `SmoothCarousel`/`LogoCarousel` in `src/components/home/HomeCarousels.tsx`) silently 404'd on any image/video whose local path has a literal "+"** (e.g. `/images/models/TED + SYLVIA/Shoot-41.jpg`, `NICO + DRACO/...`), a known Vercel/Next static-handler quirk ("+" decoded as a space) that the existing `src/lib/static-src.ts` `staticSrc()` helper already solves for 7 other gallery components -- but `HomeCarousels.tsx` renders raw unoptimized `<img>`/`<video>` tags and never applied it. A dead tile collapses to ~0 width, which is what read as "goes blank after the first 4-5 items" (confirmed live: exactly one such tile had `naturalWidth:0`). Fixed by routing `getSrc()` through `staticSrc()`, which covers every call site (render, dedupe key, and the `preload()` probe) in one place. Audited `src/lib/data/*.ts` for other literal "+" paths: `design-galleries.ts` has several (already protected -- `DesignGalleryView.tsx` already uses `staticSrc()`), and `CoverGallery.tsx` (magazine) uses `next/image`'s optimizer, which encodes "+" on its own. No other unprotected call sites found.

3. **Printing-page flip cards ("back shows front info") -- a ScrollReveal/3D-transform race, not a FlipCardInline bug.** `FlipCardInline.tsx`'s front/back structure is the standard correct pattern (verified live in desktop hover, desktop click, and mobile tap -- all flip correctly *once the page has settled*). The actual bug: every flip card sitewide (printing, photography `PhotoFlipCard`, designs `AccordionServiceCard`, printing `StickerCard`/`PaperAccordion`) sits inside a `<ScrollReveal>` wrapper, and `ScrollReveal.tsx` animates its own entrance via an inline `transform` (`translateY(40px)` -> `none` over `duration+delay` seconds, right as the section scrolls into view) on a wrapper that had the default `transform-style: flat`. For roughly that one transition window -- which is exactly when a user who just scrolled to the section is most likely to tap -- the flat ancestor flattens the flip card's nested 3D `rotateY` context, so the front face isn't reliably hidden by `backface-visibility` behind the back. This is why it's intermittent/hard to catch: wait a beat after scrolling and it's fine, which is also why my own live clicks (scrolled, then clicked) never reproduced it until I reasoned through the timing. Fixed by giving the `ScrollReveal` wrapper `transformStyle:/WebkitTransformStyle: "preserve-3d"` -- a no-op for ordinary (non-3D) children, so this one change fixes the race for every flip-card/3D component sitewide without touching each one individually. **Please re-check all flip/accordion cards (printing, photography, designs) shortly after scroll-into-view on a real phone once deployed**, since I could not force the exact race in automated testing.

Files touched this round: `src/proxy.ts`, `src/components/home/HomeCarousels.tsx`, `src/components/ScrollReveal.tsx`. eslint clean on all three; scoped `tsc` (see cleanup note below) passes on all three (rc=0).

Cleanup: in addition to `tsconfig.check.json`/`tsconfig.check2.json` from Round 5, I also left `tsconfig.check3.json` and `tsconfig.check4.json` (same scoped-typecheck-helper reason, same "Operation not permitted" on `rm` from this sandbox) -- please delete all four.

Still not done (broader "find all other bugs" sweep): I verified the three reports above and the carousel/flip-card classes of bug sitewide, but have not yet done a full fresh interaction sweep of every other page (cart, booking/Cal, newsletter, contact form, theme customizer) this round -- flagging in case Torreé's "whatever else" turns up more before I get back to it.
