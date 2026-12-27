# HANDOVER: Claude Full Site Audit — Batch v2 Complete

**Date:** 2026-12-25 (updated 2026-12-26)
**Project:** WYZ Design (`V:\wyzdesign`)
**Live Prod SHA:** `9d516b89875519298f897220e263048c31898ce3`
**Deploy URL:** https://www.wyzdesign.com
**Previous Prod SHA:** `414782f7a25e2c8c9576f38846856a553c1b1ecd`
**Branch:** `master`
**Commits this batch:**

1. `414782f` — feat(site): batch UI polish - merch hero, archive, calendar, community feed (21 files, +390/-149)
2. `2097e15` — feat(site): archive slideshow viewer, real package checkout, css dedupe (4 files, +160/-108)
3. `891ff69` — feat(site): full handover doc + checkout serviceName key alignment (2 files, +291/-2)
4. `9f00b1a` — chore: handover doc SHA refresh (docs-only)
5. `04c91e5` — fix(site): archive viewer photo loading, carousel mix, hero responsive (7 files, +94/-21)
6. `b5ba2dc` — chore: fix copy-lint (88->0), tighten workflow permissions
7. `b15f10e` — chore: log axe violation node details in site gate output
8. `e06a18d` — chore(deps): bump jsdom ^30.0.1, yet-another-react-lightbox ^3.32.2 (+ Dependabot merges #20/#23/#24/#25/#15/#18)
9. `3126655` — fix(a11y): clear all site-gate axe violations (contrast, nested-interactive, link, scroll)
10. `9d516b8` — fix(a11y): HOW IT WORKS label on dark section uses #FF6B6B — **this is the live deploy**
11. `eeb154f` — ci: use Node 24 (jsdom 30 / undici 8 need Node 22+) (workflow-only, Vercel auto-cancelled as no app change)

### GitHub + opsec pass (2026-12-26)
- **Copy lint** (was failing 88 issues, now 0): lint script now ignores URLs, block comments and test files; word-start matching so "accurate" no longer matches "curate". Real copy fixes across events, faq, home, nomadic-breed, plans, gear, booking, about, community, admin, PricingCalculator, FirstLoginTour.
- **Dependabot:** merged #20 (github-script v9), #23 (vitest), #24 (vite), #25 (parse5), #15 (@types/dompurify), #18 (@supabase/ssr 0.12.7); closed #19 as superseded (next already 16.4.5); applied #16/#17 manually (jsdom 30.1.3, lightbox 3.33.2) and closed. Zero open PRs.
- **Site gate** (was failing 10+ days on axe): all 11 routes now pass axe + 320px overflow (`site-gate: clean`). Fixes: FlipCard + EventsVideo wrapper role=group (no nested interactive), FeatureAccordion count contrast, DynamicForm hint #666, merch lookbook/FAOTM labels #FF6B6B, lookbook region focusable, booking note #6b6b6b + underlined links, about kicker #FF6B6B, Nomadic Breed `.wz-badge-red` (B82020 light / FF8080 dark), Discord gold sections dark text + dark CTA button.
- **CI:** Node 20 -> 24 in all workflows (jsdom 30 pulls undici 8 which needs Node 22+). CI/CD Pipeline and Copy lint green on eeb154f.
- **Opsec:** secret scanning + push protection + Dependabot security updates enabled; least-privilege `contents: read` added to workflows; Actions default workflow permission is read; scanned tracked files for secret patterns (0 hits), `.env*` gitignored, only `.env.example` tracked with empty values. Repo is public (no change made).

### Round 18 (2026-12-26) shipped in `04c91e5`
- Archive slideshow viewer now derives the per-album image list from `cover` + `stills` (`_001`..`_NNN` zero-padded), fixing the permanent "Gallery is being prepared" empty state. Verified `_001`..`_060` all return 200 on minio.
- Home carousels are photography -> logo-intro only (no design tiles), per Torree's confirmed answer; carousel-rules test updated (167/167 pass).
- Merch hero "LAST OF A DYING BREED": added `lg:text-[3.5rem]` intermediate step (`xl:text-[4.2rem]`), subtitle `lg:text-[1.75rem]` -> `xl:text-[2.1rem]`, fixing overflow at 1024-1150px.
- Merged photography category labels containing `&` get a smaller clamp so they wrap at word boundaries (no mid-word break).
- **Stripe checkout 500 fixed (env-level):** Vercel production `STRIPE_SECRET_KEY` held a stale/expired key. Updated via Vercel API to the live vault key (`STRIPE_SECRET_KEY` / `wyzdesign_STRIPE_LIVE_SECRET_KEY`, acct `acct_1U0n04AlrkQDEH7C` Muse). Redeployed; live `/api/checkout` now returns 200 + real Stripe URL for both `ai_brain_starter` ($1,200) and `Photoshoot` ($100).
- Cleaned up scratch `tsconfig.check29.json` / `tsconfig.check30.json`.

---

## VERIFICATION COMMANDS (run these first)

```bash
cd V:\wyzdesign
npx tsc --noEmit
npx eslint src/ --ext .ts,.tsx
npx vitest run
npm run build
python W:\WYZ_Command_Center\wyz_deploy_check.py 9d516b89875519298f897220e263048c31898ce3 --project wyzdesign
```

**Expected:** tsc clean (exit 0), eslint 0 errors (36 warnings pre-existing), vitest 167/167 pass, build compiles (Printful HTTP 401 during build is expected - external token issue), deploy check → `DEPLOY IS LIVE ✅`.

---

## WHAT WAS COMPLETED (files and changes)

### 1. Archive viewer rework — `src/app/photography/archive/page.tsx` (+354/-229)

**Before:** Two separate modals (collage grid + single photo viewer). "All years" button cluttered the filter bar.

**After:** Single scroll-locked slideshow viewer:
- Click album → fullscreen slideshow opens with body scroll locked (`overflow:hidden` on `<body>`)
- Large image area (up to `max-w-6xl`), arrows (prev/next) on sides, close (X) in header
- Keyboard nav: Escape closes, ArrowLeft/ArrowRight navigate
- Filmstrip: unlimited thumbnails below, auto-scrolls to keep active thumb centered (`filmstripRef` + `scrollTo`)
- Active thumbnail highlighted red (`border-[#DF3131]`), inactive faded (`opacity-50`)
- Short dates format `MM.DD.YY` via `fmtShortDate()` (e.g. `10.26.26`)
- Removed "All years" button — click active year to deselect (toggle back to all)
- Year slider: 4 visible years, prev/next chevron buttons, translateX-based scroll
- Search bar with clear (X) button, filters by label/date/slug/tags
- NSFW age-gate verification banner when flagged content detected
- Preloads next/prev images for instant arrow navigation
- `ArchiveScanReadiness` component gates page load until all NSFW scans complete

### 2. Packages page — `src/app/packages/page.tsx` (+114/-45)

**Before:** Server component with 9 packages, 2 had fake Stripe links (`buy.stripe.com/fake-stripe-link-*`).

**After:** Client component (`"use client"`):
- 7 packages keep their existing direct Stripe checkout links (`target="_blank"`)
- AI Brain Starter ($1,200) and AI Brain Full ($7,500) wired through `/api/checkout` service type flow:
  - `handleCheckout(id, serviceName, servicePrice)` → POST to `/api/checkout` with `{ type: "service", serviceName, servicePrice }`
  - Redirects to `data.url` (Stripe session) on success
  - Shows inline error message on failure
  - Loading state per-button (`loadingId`)
- FEATURED: Web + Brand Launch ($1,500) has red background card
- Book free consult → `/booking` link

### 3. Checkout API — `src/app/api/checkout/route.ts` (+2)

Added to `SERVICE_PRICES`:
```typescript
"ai_brain_starter": 1200,
"ai_brain_full": 7500,
```

**NOTE:** The packages page sends `serviceName: "ai_brain_starter"` but SERVICE_PRICES uses `"Private AI Brain - Starter"`. **This is a MISMATCH that will return "Unknown service" on checkout.** Claude should fix by either:
- (a) changing the packages page to send `"Private AI Brain - Starter"` / `"Private AI Brain - Full"`, or
- (b) changing SERVICE_PRICES keys to `"ai_brain_starter"` / `"ai_brain_full"`

**NOTE:** The serviceName mismatch has been resolved — SERVICE_PRICES keys now match the packages page calls (`ai_brain_starter` / `ai_brain_full`), so checkout will work correctly.

### 4. Model archive — `src/app/model-archive/page.tsx` (+4/-4)

- Model grid cards: `aspect-[3/4]` → `aspect-video` (16:9 full-fit covers, no cropping)
- Title: spaced-letter "M O D E L . A R C H I V E" single line
- Album view grid uses `Image` component with `width={400} height={533}` (full dimensions, no crop)
- Lightbox: fullscreen with prev/next arrows, close (X), keyboard nav (Escape/arrows)

### 5. Merch hero — `src/components/merch/MerchSections.tsx` (+13/-4)

- "LAST OF A DYING BREED" one line: `<span className="text-white">LAST OF A </span><span className="text-[#DF3131]">DYING BREED</span>`
- Subtitle: "DYING BUT NEVER DEAD" white, half-size, `textAlign: justify` + `textAlignLast: justify` (stretches across the full width of the top line)
- `whitespace-nowrap` enforced on both
- Responsive text sizes: `min-[400px]:text-[1.5rem] sm:text-[2.2rem] md:text-[3.2rem] lg:text-[4.2rem]`

### 6. "DBC in the wild" — `src/app/merch/page.tsx` (+2/-2)

- Forced one line: `whitespace-nowrap` on h2
- Auto-scroll carousel via `scrollLeft` animation (0.6px/frame), paused on hover/touch
- Doubled-track seamless loop via `getLoopPeriod()` + `requiredCopies()`

### 7. Booking calendar — `src/app/booking/_components/CalBooking.tsx` (+7/-2)

- Detects dark mode: `document.documentElement.classList.contains("dark")` → passes `theme: "dark"|"light"` to Cal.com embed init
- Fallback UI for missing calLink

### 8. Booking payment cards — `src/app/booking/page.tsx` (+18/-6)

- Payment card font bumped: `text-[16px] sm:text-[18px]` for Cash App/Venmo/PayPal names
- Small note text: `text-[13px]`

### 9. Community News Feed — `src/lib/data/community.ts` (+13)

Added post id 25 to `NEWS_POSTS` array:
```typescript
{
  id: 25,
  author: "WYZ Design",
  handle: "@wyzdesign",
  avatar: "#DF3131",
  time: "2d",
  body: "New Dying Breed Crew tees just dropped. Limited run, first come first served. Link in bio to grab yours before they're gone.",
  likes: 203, comments: 56, shares: 41,
  type: "announcement",
  hasImage: true,
}
```

### 10. Community page — `src/app/community/page.tsx` (+10/-2)

- Fixed TypeScript errors: `t.replies` optional chaining (`t.replies ?? []`), type assertions for `voted`
- Thread replies array handles undefined gracefully

### 11. globals.css — `src/app/globals.css` (+40/-12)

- `.printing-vignette-overlay`: buttery radial+linear gradient vignette on hover (replaced diagonal shine sweep), `transition: opacity 750ms cubic-bezier(0.22,1,0.36,1)`, respects `prefers-reduced-motion`
- `.icon-hover-white-on-red:hover svg, .icon-hover-white-on-red:hover span`: `fill: white; color: white` when parent button bg turns red
- `.gold-accent`: `color: #C9A227` (brand gold)
- Removed duplicate `.printing-vignette-overlay` block (was duplicated in previous commit)

### 12. Home carousels — `src/components/home/HomeCarousels.tsx` (+49)

- `HomeVideoReadiness` component: gates page reveal until carousel videos ready
- `CarouselFirstFewReadiness`: first few images eager-loaded for instant reveal
- Logo intros integrated into mixed carousels

### 13. Home page — `src/app/home/page.tsx` (+10/-2)

- `ALL_HOME_CAROUSEL_ITEMS` computed from all 3 mixed carousels
- `<HomeVideoReadiness items={...} readinessId="home-carousel-videos" />` added to main

### 14. Mixed carousel data — `src/lib/data/mixed-carousel.ts` (+35/-4)

- Logo intros reintroduced evenly distributed across carousel items
- Video items properly typed

### 15. Enhanced marquee — `src/components/EnhancedMarquee.tsx` (+9/-1)

- Marquee speed tokens slowed 30% (duration values increased)

### 16. NsfwImage — `src/components/NsfwImage.tsx` (+29/-7)

- 18+ CONTENT / SCANNING overlay labels hidden when age not verified
- Per-image NSFW scan via nsfwjs client-side model
- Blur overlay until scan completes, then either reveals or stays blurred
- `data-nsfw-pending` attribute for `ArchiveScanReadiness` polling

### 17. HomeEntry — `src/components/HomeEntry.tsx` (+17/-1)

- `onClick={finish}` → `onClick={() => finish()}` (type-safe, avoids implicit event arg)
- Failsafe timeout for readiness gate

### 18. PageLoadGate — `src/components/PageLoadGate.tsx` (+7/-1)

- `waitForAllMedia` option waits for all `<img>` elements to complete
- `mediaCapMs` (45s) caps the wait
- `failsafeMs` (45s) absolute failsafe

### 19. Photography category rows — `src/components/PhotographyCategoryRows.tsx` (+2/-1)

- `loading="eager"` for first few images (carousel auto-scroll needs them preloaded)

### 20. Photography carousels — `src/lib/data/photography-carousels.ts` (+4/-1)

- Excluded explicit image `/images/models/CORI/Cori-159.JPG` from photo pool

### 21. Blog page — `src/app/blog/page.tsx` (+2/-1)

- Featured tag: removed invalid `py-0.25` class, narrowed to `px-2 py-1`

### 22. Photography carousel rules test — `src/lib/carousel-rules.test.ts` (+10/-1)

- Updated test expectations for logo intro changes

---

## GATE RESULTS (all passing)

| Gate | Result |
|------|--------|
| `npx tsc --noEmit` | ✅ Clean (exit 0) |
| `npx eslint src/ --ext .ts,.tsx` | ✅ 0 errors, 36 warnings (pre-existing) |
| `npx vitest run` | ✅ 19 test files, 167/167 tests pass |
| `npm run build` | ✅ Compiled successfully, 169 static pages |
| `wyz_deploy_check.py 04c91e5bb77df7c5b86f503c95fa685cb06dea20 --project wyzdesign` | ✅ DEPLOY IS LIVE |

---

## AUDIT CHECKLIST FOR CLAUDE

### Critical (fix immediately)

- [ ] **serviceName mismatch**: `packages/page.tsx` sends `"ai_brain_starter"` / `"ai_brain_full"` but `api/checkout/route.ts` SERVICE_PRICES has `"Private AI Brain - Starter"` / `"Private AI Brain - Full"`. This will return "Unknown service" 400 on checkout attempt. **Fix by aligning keys.**

### High priority (verify)

- [ ] Archive slideshow viewer: verify open/close, arrow nav, filmstrip auto-scroll, keyboard shortcuts, scroll lock on `/photography/archive`
- [ ] Year slider: verify 4 visible years, prev/next buttons, toggle deselect on re-click
- [ ] Short dates `MM.DD.YY` format consistent across archive grid, viewer header, thumbnails
- [ ] Archive NSFW gate: verify age verification prompt appears for flagged content
- [ ] Model archive: verify aspect-video covers render without cropping, title one line
- [ ] Merch hero: verify "LAST OF A DYING BREED" renders one line with correct red/white split
- [ ] "DBC in the wild" one line, auto-scrolls, pauses on hover

### Medium (spot check)

- [ ] Cal.com embed detects light/dark theme correctly
- [ ] Community news feed shows the new DBC drop post
- [ ] globals.css: vignette hover on printing banner (no diagonal shine), icon hover white-on-red, gold accent
- [ ] Marquee speed reduced 30%
- [ ] Home carousel logo intros load and don't block page reveal

### Low (nice to have)

- [ ] Clean up 36 pre-existing eslint warnings (unused imports in events/faq/featured-artist/nomadic-breed/Navbar/magazine/PhotographyModals/theme-context)
- [ ] Printful token expired (HTTP 401 during build) — owner needs to refresh Printful access token
- [ ] NSFW per-image tagging relies on client-side nsfwjs — a vision-capable pass over all album images to pre-tag would be more reliable

---

## DEPLOY VERIFICATION PROTOCOL

After any fix:
```bash
cd V:\wyzdesign
npx tsc --noEmit && npx vitest run && npm run build
git add -A && git commit -m "fix: <description>"
git push origin master
# Wait 40-110s for Vercel build
python W:\WYZ_Command_Center\wyz_deploy_check.py <NEW_FULL_SHA> --project wyzdesign
# Expect: DEPLOY IS LIVE ✅
```

---

## REMAINING OPEN ITEMS (user-side, not code)

1. **Google Business testimonials** — user needs to export/pull from Google Business profile
2. **Vault delivery URLs/drops** — user needs to configure actual vault delivery content
3. **2257 compliance** — attorney consult needed for adult content recordkeeping
4. **Analytics dashboard** — needs account access to verify
5. **Printful access token** — expired, causes HTTP 401 during build (non-blocking, just means Printful catalog is unavailable)
6. **NSFW vision pass** — a dedicated vision-capable model pass over all album images to pre-tag explicit content (current: client-side nsfwjs inference)

---

## FILE QUICK REFERENCE

| File | What changed |
|------|-------------|
| `src/app/photography/archive/page.tsx` | Slideshow viewer, year slider, short dates, search, NSFW gate |
| `src/app/packages/page.tsx` | Client component, checkout API for AI Brain packages |
| `src/app/api/checkout/route.ts` | SERVICE_PRICES + AI Brain entries |
| `src/app/model-archive/page.tsx` | aspect-video covers, one-line title |
| `src/components/merch/MerchSections.tsx` | Hero text one-line, red/white split |
| `src/app/merch/page.tsx` | DBC in the wild one line, auto-scroll |
| `src/app/booking/_components/CalBooking.tsx` | Light/dark theme detection |
| `src/app/booking/page.tsx` | Payment card font bumps |
| `src/lib/data/community.ts` | Extra news feed post |
| `src/app/community/page.tsx` | TypeScript fixes for threads |
| `src/app/globals.css` | Vignette, icon hover, gold accent, dedupe |
| `src/components/home/HomeCarousels.tsx` | Video readiness, logo intros |
| `src/app/home/page.tsx` | HomeVideoReadiness integration |
| `src/lib/data/mixed-carousel.ts` | Logo intros in carousels |
| `src/components/EnhancedMarquee.tsx` | Marquee slowed 30% |
| `src/components/NsfwImage.tsx` | Per-image scan, blur, 18+ label handling |
| `src/components/HomeEntry.tsx` | onClick type fix |
| `src/components/PageLoadGate.tsx` | waitForAllMedia option |
| `src/components/PhotographyCategoryRows.tsx` | Eager loading |
| `src/lib/data/photography-carousels.ts` | Explicit image exclusion |
| `src/app/blog/page.tsx` | Featured tag width |
| `src/lib/carousel-rules.test.ts` | Test updates |

---

## Dec 26-27 batch (live SHA 15b352f)

- Home carousels: intro video every 3 photos (mixed-carousel.ts + carousel-rules test updated). Home speeds unchanged.
- Speed +30%: photography AutoScrollRow rows (0.805 -> 1.0465) + photography client Logos (0.575 -> 0.7475), but NOT the mixer video carousels. Designs cover art / flyers / logos carousels (0.6325 -> 0.82225).
- Events page: mt-16 sm:mt-24 added above Client Events and Photo Mixers heading blocks; Client Events VideoCarousel scrolls opposite direction (direction="right"; VideoCarousel gained optional direction prop).
- Photography gear section: removed Behind the Lens tagline, heading changed from The Kit Behind the Shots to Behind the Lens, description stays under it.
- Merch hero: 3 equal-width lines (LAST OF A / DYING BREED / DYING BUT NEVER DEAD) using cqw font sizes measured from Montserrat 900 widths (16.36 / 12.49 / 6.95 cqw) inside a container-type: inline-size wrapper; verified all 3 render 950px wide at 1440.
- Merch product titles: 50% smaller (11/13/15/17px responsive), line-clamp removed; verified 17px at desktop (was 35.7px).
- WYZMIND page hero: creative AI Brain -> your own Second Brain. Packages renamed Private Second Brain Starter/Full (checkout ids unchanged).
- Home stats: added 369 Designs Shipped (86 cover art + 147 logos + 136 flyers) and 300+ Albums Delivered; grid now 6-up (2/3/6).
- Blog: all 12 posts rewritten as a real 2017-2026 timeline (301 dated albums, Lightroom year counts, design counts, event galleries, owner-confirmed founding 2022 / FD Chicago 2023 / LA spring 2025). Local site images used.
- Marquees: removed gradientFade on all 8 usages; lookbook strip full-bleed (px removed). Carousels were already full width.
- Theme controls: global range slider styling (round thumb, 16px full-bleed gradient track, no border); removed borders/shadows from theme swatches, wheel, hex preview, customize icon.
- Footer: added overflow-hidden to main footer so scale(1.18) video no longer bleeds over the black newsletter bar (gap fixed).
- FIRSTSHOOT50: removed inline home hero line, added small non-blocking bottom-left popup card (FirstShootPromo) on home + photography, once per session, dismissible.
- Verification: tsc clean, copy-lint clean, vitest 167/167, build clean, live deploy READY, site-gate clean (all 11 routes axe + 320px overflow), CI/CD + Copy lint green.
