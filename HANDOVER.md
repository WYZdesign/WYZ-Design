# HANDOVER

## 2026-12-30 (round 10) -- last touch targets + form labelling a11y

- `/photography/archive` year controls: prev/next 36x44, card padding trimmed at phone -> year buttons now 38x44 at 320 (were 33 wide); row still fits 320 with no overflow.
- `/community` reply-count button min-w 44px (was 31px); footer/community small controls addressed earlier.
- A11y name scan across 125 routes at 390: found 2 unlabeled form fields -> added aria-labels to `/designs` concept textarea ("Describe your design vision") and `/community` newsletter email ("Email address for newsletter"). Scan now clean; all images have alt.
- Booking UI flow verified at 390: step 2 Continue advances to step 3, promo FIRSTSHOOT50 shows $50 total, zero page errors.
- tsc/build clean, 168 tests pass.

## 2026-12-30 (round 9) -- mobile flow checks (age gate, cookie banner, promo deep link)

- Cookie banner mobile: Close button was 30px wide -> now 44x44 with centered icon.
- Age gate at 320/390: modal fits, buttons are 47-51px tall, Close 47x47, no overflow.
- `/booking?promo=FIRSTSHOOT50` mobile deep link: Photoshoot preselected, $50 promo price shown, no overflow.
- Verified screenshots at 390 of home/services/photography/merch/booking/events/product/contact: no layout issues found.

## 2026-12-30 (round 8) -- mobile/tablet touch targets, cart drawer image bug, iOS viewport, home clipping

Full mobile/tablet audit at 320/375/390/768/1024 across 172 routes (0 horizontal overflow):
- **Cart drawer image bug**: global `.relative img` force-fit CSS stretched the 64px cart thumbnail to 280px, collapsing item text/quantity controls to 0-15px wide. Fixed with inline 64px size; quantity/remove controls 36px, `shrink-0`, tighter gaps. Cart drawer now clean at 320/390/768.
- **Cart page**: thumbnails fixed to 64px mobile / 96px tablet (`img.wyz-cart-thumb` CSS override, since Tailwind preflight height:auto + force-fit were stretching them to 111px tall); quantity buttons 36px; Remove button keeps 36px height at tablet+; shipping radios enlarged to 16px with taller clickable label rows. Merch order thumbnail pinned 64px.
- **Mobile side panel**: `100dvh` height (with `h-screen` fallback) so iOS toolbar doesn't clip the panel; chevron expand toggle min-height 44px; ThemeSwitcher close X 44x44 (top-right).
- **Touch targets**: booking stepper buttons min-height 44px, add-on checkboxes and option radios 16px; featured-artist carousel dots 44x44; AgeGate close X 44x44; community vote buttons 44x44 and reply-count button min-height 44px; testimonial dots 44x44; footer Cookie Preferences py-2.
- **Home clipping at 320**: Muse URL now `break-all` + smaller tracking at phone; "FLYERS | STICKERS | POSTERS | PRINTS" no longer clips at 320/1024 (reduced mobile/tablet tracking, wraps if needed). Community stat labels tightened at 320.
- Verified: zero horizontal overflow across all 172 route x 5 width checks; no form input under 16px on mobile (no iOS zoom); tsc/build clean, 168 tests pass.
- Previous round key detail: `add to cart` now works locally too because Printful catalog is live locally (new key in vault + `.env.local`).

## 2026-12-30 (round 7) -- unknown dynamic routes + sitemap/robots consistency + local Printful key

- Sitemap/robots consistency: removed `/status` and `/3pointprogram` from `sitemap.ts` (robots.ts disallows both); local sitemap now 117 URLs with 0 overlap against the disallow list.
- Unknown dynamic URLs now consistently hit the 404 boundary with noindex (before, `/photography/<bad>` rendered a fake category page and `/merch/<bad>` rendered a Product Not Found UI with 200 + Merch metadata):
  - `services/[slug]`, `designs/gallery/[category]`, `events/gallery/[event]`, `blog/[slug]`: `dynamicParams = false` + `notFound()` in generateMetadata.
  - `nomadic-breed/article/[slug]`: `generateStaticParams` for the 3 sample slugs, `dynamicParams = false`, `notFound()`.
  - `photography/[category]/layout.tsx`: validates category group/original key in generateMetadata and layout, `notFound()` otherwise.
  - `merch/[id]`: `notFound()` for invalid/missing product (removed 200 Product Not Found UI).
  - Note: because `app/loading.tsx` streams the shell, Next returns HTTP 200 with `<meta name="robots" content="noindex">` + client-rendered PAGE NOT FOUND for unknown dynamic params (Next streaming notFound behavior); static unknown URLs return true 404. Verified all 6 dynamic families show PAGE NOT FOUND client-side and carry noindex.
- Local Printful key fixed: new Printful token validated (200, 4 products), vaulted as `PRINTFUL_API_KEY`, written to `V:\wyzdesign\.env.local`; local `/api/printful-catalog` now 200 with 4 products (production still 200 with its own Vercel key).
- tsc/build clean, 168 tests pass.

## 2026-12-30 (round 6) -- article structured data repair

- Nomadic Breed article JSON-LD: removed the dead `/author/...` URL (404, no author route exists), made `image` absolute, omitted empty author `image` for initials-avatars, and fixed publisher logo from missing `/wyz-logo.png` to the existing `/wyz-crown-square.png`.
- Checked every absolute local asset URL in src: only `/wyz-logo.png` was missing; now fixed.
- Live console/network sweep of 10 main production routes (home, booking, services, merch, photography, designs, contact, loyalty, service detail, cart): 0 console errors, 0 page errors, 0 failed requests.
- Search flows checked desktop dropdown + mobile side-panel search: both navigate to `/search?q=...` with real results.
- Note: `/home` links in error/not-found/admin pages intentionally left because tests pin `/home` (301 -> `/` still works).

## 2026-12-30 (round 5) -- service alias shadowing fix + merch metadata

Found from metadata/SEO audit of 147 routes:
- `src/lib/service-catalog.ts` `getService()`: exact slug now wins over name/alias matches. Before, `headshot-session` alias `team-headshots` and `event-photography` alias `event-coverage` shadowed the real `team-headshots` and `event-coverage` services: `/services/team-headshots` and `/services/event-coverage` rendered the wrong service with the wrong canonical, and booking preselect could resolve the wrong service. Fixed; verified `/services/team-headshots`, `/services/event-coverage` now show their own title/H1/canonical, and `/booking?service=team-headshots` / `?service=event-coverage` select the right service.
- `/merch`: layout metadata now has `alternates.canonical` `https://www.wyzdesign.com/merch`.
- `/merch/concepts`: its existing `metadata.ts` was never wired (page fell back to Merch Store metadata); added `merch/concepts/layout.tsx` exporting it and normalized og url to www. Page now serves "Merch Concepts - Dying Breed Crew Design Archive" with canonical `/merch/concepts`.

Verified: tsc clean, build clean, 168 tests pass, eslint 0 errors. Deployed and live-checked.

## 2026-12-30 (round 4) -- full site QA sweep: links, sitemap, sample article pages

Ran a full crawl of 148 internal routes (all static app routes + sitemap + service catalog + sample articles) and a Playwright resource/image audit.

**Fixed**
- Nomadic Breed sample articles (noindex, unreachable from nav): broken hero/avatar/related images now use the real Issue 001 cover as hero and initials avatars for authors without photos (Torree uses existing `/images/torre-marcel.jpg`); removed 404 category, author, and tag links (now plain labels); no remaining 404 requests or dead links on those pages.
- `src/app/sitemap.ts`: removed 7 URLs that 301 redirect to other pages (`/web-design`, `/plans`, `/partnerships`, `/gift-card`, `/referral`, `/brands`, `/nomadic-breed`); added all 34 catalog `/services/[slug]` detail pages (previously only 4 were listed). Result: 119 canonical URLs, every one 200.
- `src/components/Footer.tsx`: "Our Brands" links to `/about` directly (was `/brands` -> 301).

**Verified**
- Internal link check across 148 routes: 265 unique internal hrefs, 0 broken (1 redirect link `/home` from error/not-found pages, expected).
- Local Playwright image audit: only remaining local 404s are the two `&`-in-filename design images on Windows `next start` (live Vercel optimizer returns 200 for all three tested, including `Hope & Pray 3.jpg` and `K&G Logo.jpg`) and local-only Printful 503 (invalid `.env.local` PRINTFUL_API_KEY; production catalog is 200).
- Live Supabase boudoir gallery loaded 506/506 images with 0 failures; local asset scan 686 present refs; MinIO 30/30 sampled on disk.
- tsc clean, build clean, tests 19 files / 168 pass, eslint 0 errors.
- Deploy + live re-check after push.

## 2026-12-30 (round 3) -- mobile side-panel polish + Site Theme module

Direct instructions from Torree on the mobile side panel:
- Login button and the Site Theme trigger bar end at the left edge of the top-right close X (side padding right, aligned at 320/390).
- Top account/theme/rewards/cart section always loads collapsed when the menu opens (and resets collapsed on every reopen).
- Removed the "Main" heading tag from the mobile nav list.
- Mobile search box moved inside the top section directly under the Rewards / Cart modules; placeholder "Search WYZ Design LLC", centered.
- Site Theme module: title + subtitle centered and stacked; title 15% larger (14px -> 16.1px); close X pinned to the top-right corner of the module (no longer vertically centered in the header); preview notice shortened to one line: "Preview only. Sign in to save." (works at 320px).
- Rewards card shows "0 Zeal" when points are 0/unloaded instead of a dash line ("- Zeal"); fixed the mobile wrapper selector that made every nested button full-width (was stretching the Site Theme close X across the panel).

**Verified:** `npx tsc --noEmit` clean, `npm run build` clean, `npm run test:run` 19 files / 168 tests pass, eslint 0 errors. Playwright at 320x740 and 390x844: collapsed on open, login/theme right edges align with close X left edge, search inside section, Site Theme centered/stacked, X 38x38 at top-right of module, preview one line, "0 Zeal", no horizontal overflow. Live check after deploy.

## 2026-12-30 (round 2) -- full responsive sweep + client-safe rate limits (post 3fb6e04)

Continuation of the booking/payments audit commit `3fb6e04`. Two classes of problems found and fixed:

**Rate limits that could block real clients behind a shared/NAT IP**
- `src/proxy.ts`: removed the per-IP page-GET rate limiter entirely (public booking/service/pricing links must always load), raised API limiter from 120 GET / 20 write to 300/min (admin 60/min).
- Raised public purchase/booking API limits from 20-30/min to 240/min: `/api/checkout`, `/api/checkout/session`, `/api/forms`, `/api/order-summary`, `/api/gift-card/lookup`, `/api/gift-card/validate`, `/api/printful-catalog`; billing portal 5 -> 60/min. Providers still validate everything server-side.

**Horizontal overflow / clipped headings on small and tablet widths**
- `globals.css`: the <=380px h1 rule was 34px after the 17px root (long hero words like PROFESSIONAL overflowed); stepped down to `clamp(1.15rem, 7.2vw, 2.1rem)`. Events hero override lowered to `clamp(1.1rem, 7.2vw, 2.05rem)` with 0.05em tracking. Mobile h1 clamp now `clamp(1.35rem, 7.2vw, 2.5rem)` with safe max-width.
- Booking: stepper becomes a 3-column compact grid on mobile (no clipped labels); step-2 info/change-service buttons wrap; footer total + Continue wraps on 320.
- Service detail pages (dynamic + 4 explicit): fluid H1 clamp with overflow-wrap, CTA buttons full-width/compact on mobile.
- Services flip-card h3 cap reduced to `clamp(1rem, 2.8vw, 1.45rem)` (titles no longer clipped at 1024); benefit tiles on `/photography` use responsive padding and fluid h3; archive placeholder date/badge scale for 320 two-column cards.
- `/designs` gallery CTA, `/3pointprogram` CTA/tabs, `/designs/artfinix` CTA, `/merch` DBC-in-the-wild heading, `/faq` heading, `/merch` hero h1 max-width, blog/merch filter rows (`justify-start sm:justify-center`), photography archive year buttons scaled down at 320 (smaller text/tracking).

**Verified (Playwright, local production build `npm run start -p 3007`)**
- 520 route x width checks at 320/390/768/1440, then 780 at 320/360/390/768/1024/1440: 0 horizontal overflow, 0 tiny (<=30px) submit/CTA buttons, 0 clipped headings/paragraphs other than known line-clamp false positives.
- `npx tsc --noEmit` clean; `npm run test:run` 19 files / 168 tests pass; `npm run build` clean; eslint on touched files 0 errors.
- Note: local `.env.local` PRINTFUL_API_KEY returns 401 (Printful store list); production `/api/printful-catalog` returns 200 with the live catalog, so prod merch is unaffected. Local key needs rotation separately.

## 2026-12-21 (part 4) -- made the $50 first-shoot offer real, as a promo code (not a standing price)

Torree's call on the open question from part 3 below: don't add "$50"
as its own permanent line item on /booking (that would've meant
amending the approved PRICING_CANON_DECISION.md, and it'd sit next to
the real $100/hr price looking like a second, competing price). Instead
make it a promo code, so it reads as a limited-time discount on the
existing Photoshoot service, not a parallel price list. Also asked
whether the existing credit-pack system (CREDIT_PACKS in
src/lib/stripe.ts) was touched by this -- it wasn't. That's a separate,
already-live feature (prepaid credit packs with a bonus, the gift-card
equivalent of FD Photo Studio's) and this work didn't need to go near
it.

**Built:**
- `src/lib/promo-codes.ts` -- new file, one config object (`PROMO_CODES`)
  mapping a code to the one existing service it discounts, a flat
  price, a label, and an expiry date. `getActivePromo(code)` looks a
  code up and returns null once it's expired. Currently holds one
  entry: `FIRSTSHOOT50` -> Photoshoot, $50, expires 2027-06-30.
- `src/app/api/checkout/route.ts` -- accepts an optional `promoCode` in
  the request body. When it's present, valid, not expired, and matches
  the service being booked, the server-side expected price becomes the
  promo price instead of the standing SERVICE_PRICES figure; otherwise
  checkout validates against the standing price exactly as before. The
  standing SERVICE_PRICES map itself is untouched -- Photoshoot is
  still $100/hr, Photo Retouching is still "from $15" per canon.
- `src/app/booking/page.tsx` -- added a "Promo code" field next to the
  existing gift-card field (deliberately separate -- a promo discounts
  one service, a gift card is a balance to spend, mixing them would
  confuse a lead reading an outreach message). `/booking?promo=CODE`
  deep-links in with the code pre-filled and the matching service
  pre-selected, so an outreach message can link straight to the $50
  offer without the lead having to find either field themselves. Shows
  a green "applied" confirmation (worded "limited-time, new clients
  only" per Torree's ask that this not look like a standing price), a
  message when a valid code doesn't match the selected service, and a
  quiet note when a code is unknown/expired.

**Tested:** `npx tsc --noEmit` and `npx eslint` both clean. Ran the
real dev server and hit `/api/checkout` directly (with a dummy Stripe
key so requests reach the real validation logic instead of 503ing on
"Stripe not configured") to confirm the server -- not just the UI --
rejects every bad combination: wrong service with the code, no code at
$50, an unknown/fake code at $50. All four correctly return "Invalid
service price"; the one valid combination (Photoshoot, $50,
FIRSTSHOOT50) passes validation and only fails downstream at the real
Stripe API call, which is expected with a dummy key. Also drove the
actual `/booking?promo=FIRSTSHOOT50` page with Playwright at the
390x844 mobile viewport and confirmed the deep-link preselect, the
applied-confirmation text, and the Pay Now button price all update
live.

**To retire this offer later:** delete (or let expire) its entry in
`src/lib/promo-codes.ts`. Nothing else needs touching -- the booking
page and checkout route both already treat "no active promo" as the
normal path.

**Still open, not done here (from the part-3 ideas list, Torree's call
whenever he wants it):** a homepage tile surfacing the $50 offer to
site visitors (currently it's link-only, by design, so it doesn't
dilute the standing price on the page itself); the About page's
"creative growth studio" subhead vs. the audit's single-lane
recommendation; outcome-based service packaging.

## 2026-12-21 (part 3) -- outreach-strategy session: cross-reference and open items (no code changes)

This entry comes from a separate, non-coding session working with Torree
directly on outreach strategy, client segmentation, and messaging -- not
the same session that made the "cold-outreach conversion audit" code
fixes in the entry just below. Writing this so both sides of the work
stay on the same page, per Torree's ask.

**Confirms, from the outreach side, that the fixes below (splash
auto-advance, stats reconciliation, Boudoir/Bodypaint reorder, weak
photo removal) match exactly what an independent outreach-side audit
found.** Good sign both audits converged on the same real issues.

**Resolves one of the two items the code-side audit flagged as "needs
Torree's own call, not a code fix":**
- The $50-first-shoot vs. $100/hr pricing mismatch is resolved on the
  business side, not the site. $50 is FD Photo Studio's own separate
  individual-shoot lane (a distinct brand and link from WYZ Design), not
  a WYZ Design price. WYZ Design's site price ($100/hr, per
  `PRICING_CANON_DECISION.md`) is correct and should not change. The
  actual fix was on outreach templates and links (FD Studio and WYZ
  Design now use separate sends and separate links, never blended in
  one email) -- no site code change needed here.
- The design-portfolio content-curation call (explicit album art,
  cannabis-product imagery sitting in the general design grid) is still
  open, still Torree's call, same as flagged below. From the outreach
  side: this matters most because WYZ Design's untouched high-value
  outreach targets (law firms, real estate, corporate clients,
  nonprofits) would land on this same grid from a portfolio link in a
  cold email -- the same B2B-mismatch shape as the Boudoir/Bodypaint
  placement already reordered. If Torree wants a default instead of
  waiting on a full curation pass, reordering those specific pieces to
  the end of the grid (same non-destructive pattern used for
  Boudoir/Bodypaint) is the lowest-risk option.

**New items from the outreach-side audit, not yet in any code
handover:**

1. **Products category is the weakest and most dated gallery** (126
   images across 8 albums, newest from Dec 2023; the flagship/lead
   image is a hoodie on a hanger with plastic ivy in the background).
   This is a content gap (needs a fresh shoot), not a code bug --
   flagging so whoever schedules Torree's shoot calendar knows this is
   the priority refresh, and so no one spends code time trying to fix
   it as a bug.
2. **Events/Concerts gallery skews heavily toward 2021-2023 Chicago
   content** (masked pandemic parties, a church-basement teen band, a
   2021 Halloween block party), which reads as a geography mismatch
   against "LA photo studio" positioning for a cold lead checking the
   portfolio. If recent LA event coverage exists in
   `src/lib/data/events.ts`'s `ALBUMS`/`DIY_SHOWS_RAW` and isn't
   surfacing near the top, the same reorder-don't-remove pattern used
   for Boudoir/Bodypaint could apply here too -- worth a quick check of
   actual album dates vs. display order before assuming a content gap
   like Products.
3. **Worth double-checking, not asserting as a bug:** outreach emails
   (e.g. "I cover full event docs + highlight reels") promise video as a
   deliverable, and the site clearly has video throughout (hero/
   background videos, event page video rows) -- but it's worth
   confirming the photography/events galleries actually surface a
   finished video reel as a work sample a lead can watch, not just
   decorative background video, since that's specifically what's being
   pitched.

**Where the fuller strategy docs live:** Torree's W: drive,
`WYZ_Command_Center` root (not this repo) has the full client
segmentation map, the platform-by-platform outreach playbook, the
search/lead-gen playbook, and ready-to-send message templates, all
dated 2026-12-21. Anyone picking up the Products/Events content gap or
the design-portfolio curation call can pull real target-segment
language from those files rather than guessing at who the new photos or
copy are for.

No files changed in this repo by this entry besides this one and a
matching set of rows in `WYZ_AI_TASK_BOARD.md`.


## 2026-12-21 (part 2) — replaced the click-through splash with 6 auto-timed loading screens

The old "/" splash (SplashVariants.tsx, still used for the archived
/splash-gallery preview) was an interactive brand moment that waited on a
click or phone tilt before letting a visitor in. Replaced what plays on
"/" with six short, self-contained loading screens, researched from
current awwwards.com loading-screen patterns and built in the site's own
black/gold/crimson palette and Montserrat type:

1. **Counter reveal** - a percentage ticks up to 100 with a thin gold-to-
   red fill line.
2. **Logo draw** - the crown's outline draws itself on in one gold
   stroke, then the real crown mark flashes in over it.
3. **Word cycle** - CAPTURE / DESIGN / CRAFT flash by before landing on
   the WYZ DESIGN wordmark.
4. **Curtain reveal** - twin dark panels pull apart off the crown and
   wordmark.
5. **Progress bar** - a slim gold-to-red bar fills in under the wordmark.
6. **Grid reveal** - a brand-colored (crimson/gold/near-black) grid
   staggers in over the wordmark, then clears.

New file: `src/components/splash/LoadingScreens.tsx`. Picking which one
plays reuses the exact shuffled-bag approach already in
SplashVariants.tsx (every one plays once, in random order, before any
repeat, tracked in localStorage under its own `wyz-loader-bag` key so it
never collides with the old splash's bag). None of the six wait on a
click or tilt. Each resolves on its own around 2.6s; `HomeEntry.tsx` then
does a 450ms cross-fade into the real homepage, landing the whole thing
around 3 seconds, same as the auto-skip timer from part 1 of this
session but with a real animation instead of a dead black screen with a
button. Clicking/tapping the loader or pressing any key still skips
straight through instantly, same as the old "Enter Site" button did,
just without a literal button cluttering up the animation. Reduced-
motion visitors skip the whole pool and go straight to the homepage. A
4.5s failsafe timer covers the case where a loader's own completion
callback never fires for some reason.

Added `/loading-gallery` (mirrors the existing `/splash-gallery`
pattern, same noindex layout) so these six can be previewed and clicked
through individually without waiting through the real homepage's
sessionStorage gate.

**Bug caught and fixed during testing:** the loaders use the shared
`Wordmark`/`CrownLogo` components from `SplashBrand.tsx`, but that
file's own CSS (`.wyz-lockup`, `.wyz-grad` -- the rules that give the
wordmark its real Montserrat size and gold/crimson gradient fill) was
never being injected alongside the new loader CSS. Without it "WYZ"
rendered in the page's default 18px body font and "DESIGN" was squeezed
down to a few pixels wide by the wordmark's own auto-scaling logic,
nearly invisible. Fixed by concatenating `SplashBrand`'s `CSS` export
into the `<style>` tag `RandomLoader` and the gallery both render.

**Second bug caught and fixed during testing:** tested the shuffled-bag
rotation by reloading the dev server 14 times in a row and fingerprinting
which loader rendered each time. One of the six (Grid reveal) never
showed up once in 14 draws. Root cause: dev-mode React Strict Mode
double-invokes effects on mount to surface side-effect bugs, and
`RandomLoader`'s pick effect had no guard against that, so `pickLoader()`
ran twice per real page load and silently burned a second bag entry
every time, always overwriting the first pick with whatever came next in
the bag. This only happens in dev (production doesn't double-invoke), so
it would never have shown up on the live site, but it would have made
local testing look broken. Fixed with a `useRef` one-shot guard. Verified
after the fix: 18 reloads produced exactly 3 of each of the 6 loaders, no
loader skipped, no two most-recent draws within a cycle repeating before
every other loader had played.

Tested end to end with Playwright against the local dev server (a real
Chrome, not headless-flagged, since the site's own edge security in
`src/proxy.ts` blocks the literal "HeadlessChrome" user agent string):
all six loaders individually, the full "/" flow at the iPhone 13 mobile
viewport (load through to the real homepage, sessionStorage skip on
reload), and the click/key-to-skip path. `npx tsc --noEmit` and
`npx eslint` clean on every file touched.

## 2026-12-21 — acted on a cold-outreach conversion audit (site-side fixes only)

A site audit (first-time-visitor walkthrough, done to figure out why cold
outreach emails were underperforming) flagged several things undercutting
every email sent out. Fixed the site-side items; outreach copy/targeting and
the duplicate-send bug are a separate, non-code thread with Torree directly.

1. **Splash screen was a dead end for cold leads.** `/` showed a black
   screen with just the logo and an "Enter Site" button, with no time limit
   -- someone clicking a link mid-scroll on their phone has no signal there's
   real content behind it and will bounce before clicking through. Fixed in
   `src/components/HomeEntry.tsx`: it now auto-advances into the real
   homepage on its own after 3 seconds if nobody clicks. The brand moment
   still plays for anyone who waits, and manually clicking "Enter Site"
   still works immediately and cancels the timer.
2. **One genuinely weak photo in the homepage image strip.**
   `public/images/models/MARISSA/Blah-268.JPG` (out of focus, low light,
   motion blur, subject turned away with no face visible -- the filename
   itself was a reject/test shot name) was still live in `MODELS_RAW_RECORDS`
   in `src/lib/data/home.ts`, feeding the "Image Gallery Strip" carousel
   right below the hero on `/`. Removed just that one frame; the other two
   "Blah" shots from the same set are sharp and were left as-is.
3. **Stats didn't agree with each other across pages.** Homepage said
   "10,000+ Photos Delivered"; the photography page's own stat block said
   "11,000+ Photos" for the same catalog, and its body copy separately said
   "90+ models" right above a stat block that said "85+ Models." A lead
   comparing pages would notice the site doesn't add up internally. Matched
   both to the photography page's own numbers (11,000+ photos, 85+ models)
   since that page is the dedicated source for them --
   `src/app/home/page.tsx` and `src/app/photography/page.tsx`.
4. **Boudoir and Bodypaint (18+) sat in the middle of the main photography
   grid**, right next to Events/Studio/Products/Outdoors -- the first thing
   a B2B lead (venue, cafe, small business) sees after the portfolio link,
   which is a mismatch for that pitch. Both categories are already
   blur-gated with an 18+ lock until age verification, so this wasn't a
   gating problem, just a placement one. Reordered `ALBUMS` in
   `src/lib/data/photography.ts` to put both at the end of the list instead
   of removing them -- still fully present and reachable, just last instead
   of front and center.

**Not fixed, needs Torree's own call, not a code fix:**
- The $50-first-shoot-in-every-email vs. $100/hr-on-the-site pricing
  mismatch is an outreach-copy/business-pricing decision, not a site bug --
  the site's price IS the real price as far as I can tell, so this is about
  which number the outreach templates should quote, not something to change
  in code unilaterally.
- A couple of the design-sample graphics (explicit-content album art,
  cannabis-product imagery) sitting in the general design portfolio has the
  same B2B-mismatch shape as the Boudoir/Bodypaint placement, but changing
  what's shown there is a content-curation call, not something to reorder
  the way the photography grid was.

`npx tsc --noEmit` and `npx eslint` clean on every file touched.

## 2026-12-20 (part 4) — fixed 7 broken flyer images on /events/diy-shows,
## and explains the "unreproducible 404" flagged earlier today

Live-reverifying the preload fix (part 3) on `/events/diy-shows` turned up
9 fresh 404s from `/_next/image?url=%2Fimages%2Fevent-flyers%2F...` -- this
is almost certainly the exact same 404 this session's earlier console sweep
saw on `/services` and `/events` and couldn't reproduce fresh or explain
(logged as "inconclusive, deprioritized" in an earlier entry). It's real,
and reproducible every time on this specific page.

**Root cause:** `src/app/events/diy-shows/page.tsx`'s flyer gallery derived
each tile's image path by swapping the video's own filename
(`.mp4`→`.jpg`, `/videos/diy-shows/`→`/images/event-flyers/`), assuming a
flyer file exists under the exact same name as its video. For 7 of the 12
DIY shows that assumption is wrong -- the real flyer files in
`public/images/event-flyers` use inconsistent naming (extra words, a
"flyer" suffix, different casing) -- so those 7 tiles 404'd on every load.
The existing `onError` handler just hid the broken `<img>` (`display:
none`), so those 7 tiles were rendering as blank gaps in the gallery grid,
not just a console error.

**Fix:** added an explicit, per-show `flyer` override field to
`DIY_SHOWS_RAW` in `src/lib/data/events.ts`, so nothing relies on
filename-matching luck going forward. Cross-referenced each of the 7
against the real folder listing:
- Fixed with high confidence (clear single match, just a naming/casing
  difference): Action Sack Vol. 6, C.O. Reloaded Vol. 3 recap, Creative
  Cloud Vol. 2, Frequinox Vol. 3, Secret Stash Vol. 1, and Local Love Vol.
  4 (a pure case-sensitivity bug -- the real file is "vol. 4" lowercase,
  and the server filesystem is case-sensitive unlike whatever this was
  last tested on locally).
- Left as an honest placeholder tile (plain text, no broken image) for 3
  where the match is genuinely unclear, flagged here for Torree to confirm
  rather than guessed: **Action Sack Vol. 5** (no candidate file exists
  under any name), **Creative Cloud Vol. 1** (two untitled candidate
  flyers, neither says "Vol. 1"), **Frequinox Vol. 1** (only candidate is
  named "Frequinox *Reloaded* Vol. 1" -- could be a different/rebranded
  event, not this one).

`src/app/events/diy-shows/page.tsx`'s render logic now checks for the
`flyer` override first (undefined = use the derived path, null = show the
placeholder), and the gallery tile wrapper got an explicit `aspect-[4/3]`
so a placeholder tile reserves the same space a flyer would (no layout
shift either way). Both files pass `npx tsc --noEmit` and `npx eslint`
clean (pre-existing, unrelated warnings only).

## 2026-12-20 (part 3) — removed a dead, warning-spamming video preload

Continuing the "optimize further" pass: a full (not just `onlyErrors`)
console read on the home page turned up `<link rel=preload> uses an
unsupported \`as\` value`. Traced it to `src/app/events/page.tsx` and
`src/app/events/diy-shows/page.tsx`, both of which build a
`<link rel="preload" as="video">` tag by hand on every hero-video change,
intending to warm the cache for instant playback.

Checked it against the spec history: `as="video"` was proposed for
`<link rel=preload>` but Chrome and Safari both explicitly never
implemented it (https://bugs.chromium.org/p/chromium/issues/detail?id=977033)
-- it's not a bug in our code, the browsers just don't support that
destination value, so the preload silently does nothing in either browser
while logging the warning on every single page load on both pages.
Confirmed `heroReady` (used for the hero's fade-in) comes from the actual
`<video>` element's own `onCanPlay` handler, not from this dead preload
effect, so removing it has no effect on behavior -- the video's own
`preload="metadata"` attribute already starts it loading as soon as it
mounts. Removed the effect from both files.

Also checked the raw `<img>` usage site-wide (cart/order thumbnails,
archive page, splash logo) and `next/image fill` usages missing `sizes` --
nothing worth changing: the raw `<img>` spots are small, already
lazy-loaded where appropriate, and the two `fill`-without-`sizes` spots are
both `unoptimized`, where `sizes` has no effect anyway.

Both files pass `npx tsc --noEmit` and `npx eslint` clean (only pre-existing,
unrelated warnings remain).

## 2026-12-20 (part 2) — eliminated hidden duplicate hero/nav/footer video downloads

User asked to "optimize further and ensure everything is absolutely perfect."
Went looking for the same class of bug as the earlier home-page carousel fix
(a `<video autoPlay>` inside a CSS `hidden`/`display:none` ancestor still
downloads and plays -- CSS visibility does not stop a mounted video element
from fetching) anywhere else on the site. Found it in four more places, all
confirmed live via DOM inspection (readyState 4, not paused, despite
`display: none`) before fixing:

**Site-wide, every page (Navbar + Footer):** `src/components/Navbar.tsx` and
`src/components/Footer.tsx` each render a decorative background video
(`/videos/wyz-nav-bg-new.mp4`, ~605KB) marked `hidden lg:block`. On mobile
this was fully downloading and autoplaying behind a `display:none` on
*every single page of the site* for *every mobile visitor*, for zero visual
benefit (mobile users never saw either video, even before the fix). Fixed
by adding a new `useIsDesktopViewport()` hook in `src/lib/utils.tsx` (plain
`matchMedia`, shared so Navbar/Footer/future callers don't duplicate the
logic) and not mounting the `<video>` at all unless it actually measures as
desktop width.

**Hero sections with separate desktop/mobile video elements:** `/printing`,
`/photography`, and `/designs` each render a desktop hero video
(`ParallaxVideo` or a raw `<video>`) AND a *separate* mobile hero video of
the *same file*, swapped visually via `hidden md:grid`/`md:hidden` (or
`lg:` equivalents) -- the same bug as the one already fixed on `/events` in
an earlier session, just not yet applied here. Both copies were downloading
and playing simultaneously regardless of viewport:
- `/printing` -- `printing.mp4` is **~2.4MB**, so this was ~2.4MB of pure
  waste on every single page load.
- `/designs` -- `designs.mp4` is ~937KB.
- `/photography` -- `photography.mp4` is ~513KB.

Fixed the same way: only mount the real `<video>`/`ParallaxVideo` on the
side that `useIsDesktopViewport()` confirms is actually showing. The other
side (and the state before the viewport is known, i.e. SSR and the first
client paint) renders the hero's own static poster image instead, so there
is no layout shift and no flash of the wrong hero arrangement -- just the
video "starting up" very slightly later than before, which is normal for
an autoplaying video regardless. This is why the hook returns `boolean |
null` rather than a plain boolean: `null` means "not determined yet" and
is treated the same as "wrong side" by both branches, so a real desktop
visitor is never shown the mobile video (or vice versa) even for one frame
before hydration settles.

Did not find this pattern on `/services` or `/about`'s hero (those already
use a single shared video, or split desktop video / mobile `<Image>`
cleanly, no duplication) or the home page carousels (already fixed in an
earlier session this same day).

All four files pass `npx tsc --noEmit` and `npx eslint` clean.

**Live-verified after deploy (commit 13110a9):** on a 390x844 mobile
viewport, `/`, `/printing`, `/photography`, and `/designs` each now load
exactly one `<video>` element (down from 2-3 before: the nav/footer video
plus a duplicate hero video on the three hero pages). On a 1440x900 desktop
viewport, all three show exactly the nav video + footer video + one hero
video (no mobile video loaded alongside it), and a `PerformanceObserver`
layout-shift check came back at 0 CLS on both `/designs` and `/printing` --
confirms the poster-to-video swap doesn't cause any visible jump. Fix
confirmed complete and correct, no regressions found.

## 2026-12-20 — site-wide bug sweep: CSP console error fixed, mobile check clean

Continuing the post-perf-fix bug sweep across the site (console errors, nav
links, mobile viewport).

**Fixed:** `next.config.ts` — the `Content-Security-Policy-Report-Only` header
included `"upgrade-insecure-requests"`, which is a documented no-op in a
report-only policy (it can't upgrade or block anything there, only an
enforcing policy can). Chrome was logging "the directive is ignored" to the
console on every single page load site-wide because of it. Removed it from
the Report-Only header only. The enforcing `Content-Security-Policy` header
keeps it (line ~114), where it does real work.

**Checked, no bug found:**
- Nav links (`src/components/navbar/nav-data.ts`): all 28 hrefs resolve, `/gallery`
  correctly redirects to `/photography` via `next.config.ts` rewrites. Clean.
- Mobile viewport clipping (iPhone 13, 390x844) on `/services` and `/merch`
  hero sections: an automated overflow scan flagged both as having content
  taller than their `overflow-hidden` containers. Traced both down to
  full-bleed background `<video>`/`<img>` layers sized via `object-cover`
  intentionally overflowing their box so they crop to fill it (standard
  pattern, not a bug) — the actual heading/paragraph/button text in both
  cases sits fully inside its box with room to spare. No clipping.
- Duplicate `/api/auth/session` and `/api/analytics` network calls noted
  earlier (each firing twice per page load on `/services`): not yet
  root-caused, still open, see below.

**Update same day:** confirmed the CSP fix deployed (fetched the live
response headers directly — `Content-Security-Policy-Report-Only` no longer
contains `upgrade-insecure-requests`, `Content-Security-Policy` still does)
and swept console errors on every main nav page: `/`, `/services`, `/events`,
`/merch`, `/about`, `/contact`, `/designs`, `/blog`, `/booking`, `/community`,
`/faq`, `/featured-artist`, `/loyalty`, `/model-archive`, `/photography`,
`/printing`, `/wyzmind`. All clean, no fresh console errors on any of them.
Task #145 (console-error sweep) is done.

**Fixed (task #146, site-wide `priority` grep):** found and fixed two more
instances of the same below-the-fold-`priority` bug as the home page fix
above:
- `src/app/events/page.tsx` — the "Concert Crowd" background image in the
  second ("2. Sign-Up") section, below the hero video and the marquee, was
  wrongly marked `priority`. Removed.
- `src/app/about/page.tsx` — Torreé's bio photo in the third content
  section, well below the hero video, was wrongly marked `priority`.
  Removed.

Checked every other `priority` usage site-wide (`merch/[id]`, `services`,
`blog`, `blog/[slug]`, `loyalty` (false positive, just the word "priority"
in copy text), `events/photo-mixers` (a lightbox image, only rendered on
click, so `priority` there is correct), `home`, `featured-artist`): all are
genuinely above-the-fold hero images or conditionally-rendered images, left
unchanged.

**Checked, no bug found (task #148, footer + in-content links beyond nav):**
- Footer links (`src/components/Footer.tsx`): all static routes exist
  (including `/brands`, confirmed 200 live), and the hash anchors
  (`/services#plans`, `/services#web-design`, `/loyalty#gift-card`,
  `/loyalty#referral`) looked like dead anchors from a static grep (no
  literal `id="plans"` etc. in the page source), but confirmed live via
  `document.getElementById()` that all four ids exist at runtime (set by a
  client component, not visible to a static grep). Not a bug.
- All literal and template-string internal `href`s site-wide, cross-checked
  against the actual `src/app` route tree: every dynamic segment
  (`/designs/gallery/[category]`, `/photography/[category]`,
  `/events/gallery/[event]`, `/merch/[id]`, `/blog/[slug]`) has a real
  backing page and valid data keys. Nothing broken.
- Did not check Nomadic Breed's own internal links (e.g. its `/author/...`
  links) or touch that magazine or any site other than wyzdesign.com, per
  standing instructions.

**Investigated and closed: `/api/analytics` "firing twice."** Not a bug.
There are three independent, legitimate callers that all POST to this one
endpoint: `AnalyticsTracker.tsx`'s `trackEvent()` (event-driven, consent
gated), its own pageview tracker (fires once per page, 1s after mount,
consent gated), and `web-vitals-tracker.ts`'s `sendMetric()` (fires once per
web-vitals metric -- FCP, LCP, CLS, TTFB, INP -- as each becomes available,
so up to 5 times a page). Seeing 2+ POSTs per load is expected, not a
duplicate of the same event.

**Fixed while investigating:** `web-vitals-tracker.ts`'s `sendMetric()` was
sending performance data regardless of the user's cookie choice -- every
other tracker on the site (GTM, Facebook Pixel, Clarity, TikTok Pixel,
Vercel Analytics/SpeedInsights, and this file's own sibling pageview
tracker) is gated behind `wyz_cookie_consent`, this one wasn't. Exported
`hasAnalyticsConsent()` from `AnalyticsTracker.tsx` and gated `sendMetric()`
on it, instead of duplicating the consent-check logic in a second file.

**`/api/auth/session` firing twice per page load:** still unconfirmed as a
real bug vs. next-auth's normal session-revalidation behavior. Lower
priority than the analytics finding above since it's a lightweight GET with
no privacy implication either way; not chased further this session.

## 2026-12-13 — narrow-mobile header/hero overlap fix

**Fixed:** On the home hero, at narrow-mobile widths (verified at 320px), the fixed
header's real rendered height (~85px, due to the global `@supports (padding:
env(safe-area-inset-top))` rule bumping `nav.fixed` to `min-height: 5rem` plus a
few extra px) was taller than the hero content wrapper's effective top offset,
so the top ~5-6px of the "WILD VISION. ZEALOUS EXECUTION." eyebrow text sat
under the header with no visible gap.

Confirmed via live `getBoundingClientRect()` measurement on wyzdesign.com at
320x690: nav bottom = 85px, eyebrow top = 79.4px (overlap ~5.6px).

**Fix:** `src/app/home/page.tsx` — bumped the hero content wrapper's base
(narrow-mobile) top padding from `py-8` to `pt-14 pb-8` (keeps `sm:py-12` /
`lg:` sizing untouched), giving a clean buffer below the header instead of a
razor-thin/negative one. Verified `npx tsc --noEmit` clean.

Build/commit flow note for this session: `node_modules` had to be installed
with `--ignore-scripts` (native build of `better-sqlite3` fails in this
sandbox — no network access to nodejs.org for prebuilt headers) purely to run
`tsc --noEmit`; no functional dependency on that package was touched.

Next: re-verify live after deploy by re-running the same `getBoundingClientRect`
measurement (nav bottom vs eyebrow top) at 320x690 to confirm positive
clearance, then continue the deeper inner-page / narrow-mobile audit sweep
across thenewerra, mstracys.com, vermont-avenue-records.com and wyzdesign.com
per Torreé's "go" instruction.

**Live-verified 2026-12-13:** re-measured on production (wyzdesign.com) at
320x690 after deploy — nav bottom 85px, eyebrow top now 116px (31px clear
buffer, was -5.6px overlap). Screenshot confirms clean rendering, no overlap.
Also swept thenewerra.vercel.app at 320x690 (previously only checked at
390x844/1440x900): hero, chapter sections 01-02+, service-offer cards,
closing CTA section all clean at narrow-mobile, no clipping found.

**Continued audit (320x690 narrow-mobile sweep), 2026-12-13:**
- thenewerra.vercel.app: home page + chapter sections + service cards +
  closing CTA — all clean, no clipping.
- mstracys.com: home, /story, /tray — all clean. Font-load flash on /tray's
  big outline wordmark is transient (settles correctly), not a bug. The
  fixed bottom portal-switch pill transiently overlaps content while
  scrolling (expected for a floating nav) but never permanently traps any
  text at rest (checked true document bottom) — not a bug.
- vermontavenuerecords.com: /about, /services, /media — all clean, no
  clipping on italic descenders or headings, gallery grid wraps correctly
  at 320px.

No further issues found in this pass across all 4 sites at narrow-mobile
(320px). wyzdesign.com remains the only site with a confirmed-and-fixed bug
this session (hero/header overlap, see above).

**Deep inner-page / flow sweep (320-390px), 2026-12-13, continued:**
- thenewerra: /book, /contact, /store, /members — all clean, forms render
  full-width with no overlap, photos top-anchored correctly.
  FLAG (not a code bug): the "Book a session" CTA on /book links out to
  Acuity Scheduling (app.acuityscheduling.com/schedule/c6105758), which
  currently shows "Online scheduling is not currently available." This is
  an Acuity account-side setting, not something in this repo — Torreé
  should check that account/calendar.
- vermontavenuerecords.com: /book (full booking form), /login (sign-in +
  password) — both clean. Password field has a brief hydration delay
  before appearing, cosmetic only, resolves correctly.
- mstracys.com: /menu (full drop card, category tabs, product cards),
  /fund (progress thermometer, cost breakdown grid) — all clean. Re-
  confirmed the floating portal-switch pill transiently passes over menu/
  fund content while scrolling but never permanently traps text (verified
  by scrolling past each occluded spot — content underneath is always
  fully intact, not actually clipped).

No new layout bugs found in this deeper pass. The one open item across all
4 sites remains the Acuity scheduling flag above (external service config,
outside the codebase).

**MAJOR FIX, 2026-12-13 — thenewerra /visuals page was permanently blank:**
Root cause: the page's top-level wrapper div (10,000+px tall — heading +
full photo gallery) carried `data-scroll-reveal="up"`, whose vanilla-JS
IntersectionObserver (components/scroll-animations.tsx) uses
`threshold: 0.1` — 10% of the TARGET's own area must be visible to fire.
10% of a 10,000+px-tall element is over 1000px, more than any real
viewport can ever show at once, so `isIntersecting` could never become
true, `.is-visible` was never added, and the whole page stayed frozen at
its initial `opacity:0` state forever — on every device, not just mobile.
This had nothing to do with viewport width; it would have looked blank on
desktop too, just not been in a /visuals-specific narrow-mobile check
until I dug into why a "blank page" kept reproducing during this pass.

Audited every other use of `data-scroll-reveal` sitewide (store, members,
contact, about, book, collective, home chapters) — all of those scope the
attribute to a single intro section only (reasonably sized), so none of
them hit this. /visuals was the only page applying it to a whole-page
wrapper.

Fix: removed the attribute from that one wrapper in
components/visuals-client.tsx (the heading and gallery tiles already have
their own correctly-scoped Reveal/motion.div entrance animations, so
nothing is lost). Verified tsc clean, pushed to master (48426af),
live-verified on thenewerra.vercel.app/visuals: heading, filter pills, and
full photo gallery all render and animate in correctly now.

## Reveal-animation safety audit, 2026-12-13 (all 4 sites)

After finding and fixing thenewerra's /visuals permanent-blank-page bug (whole-page
10,000px+ wrapper carrying a scroll-reveal attribute whose IntersectionObserver
threshold could never be satisfied), audited every reveal/entrance-animation system
across wyzdesign.com, thenewerra, mstracys.com, and vermontavenuerecords.com for the
same bug class: an area-based IntersectionObserver `threshold` with no fallback,
applied to an element tall enough that the required percentage of its own height can
never be on screen at once.

Results:
- **vermont-avenue-site** (`RevealInit.tsx`/`Reveal.tsx`): safe by design. Does a
  synchronous position check at mount (`rect.top < innerHeight*0.96 && rect.bottom > 0`)
  and reveals immediately via rAF for anything already near the top of the page,
  before ever touching the observer. Only genuinely below-the-fold elements get
  observed.
- **tracys** (`scroll-animations.tsx`): safe by design. Uses framer-motion's
  `useInView` with the default `amount:"some"` (any pixel overlap counts), not an
  area threshold, so it can't get stuck the way a raw area-based observer can.
- **wyz-design**: four separate reveal components, all using a raw area-based
  `threshold` (0.05-0.15) the way thenewerra's buggy code did. Checked each:
  - `ScrollAnimator.tsx` -- already safe. Has its own 2s per-element `setTimeout`
    fallback that force-reveals anything the observer never fires for.
  - `ScrollReveal.tsx` -- already safe. Has its own 800ms `setTimeout` fallback
    (`setVisible(true)` regardless of observer state).
  - `TextReveal.tsx` -- already safe. Does a synchronous position check at mount
    (same idea as vermont's `RevealInit`) and skips the observer entirely for
    anything already in/near view.
  - `ImageReveal.tsx` -- **the one gap found**. Pure `IntersectionObserver`,
    `threshold: 0.15`, no fallback and no position pre-check at all. Its only
    current usage (`src/app/home/page.tsx` line 187, wrapping the image-gallery-strip
    carousel section) is a small element, not currently broken -- but nothing in the
    component itself would have caught a future usage on something tall. Added the
    same defensive-timeout pattern used elsewhere: force `inView = true` after 1.2s
    if the observer hasn't fired by then. No other usages of this component exist
    sitewide (confirmed via grep), so this is a pure hardening, not a user-visible fix.

No other reveal-animation bugs found. This closes out the proactive safety sweep
that followed the thenewerra /visuals fix.

Commit: (see below)

## mstracys.com remaining-pages audit, 2026-12-13

Covered the pages left over from the earlier pass: /gallery, /drops, /dip,
/tray/book, /tray/press, /tray/resume, /tray/card, and /account (login +
logged-in dashboard, using the site's own demo guest login). All narrow-mobile
(375px).

**Found and fixed**: on /gallery, the fixed Tracy's/Tray Harley portal-switch
pill (position:fixed, bottom:18px, ~54px tall) was sitting almost fully on top
of the "Follow @tray.harley" button at rest on page load -- not a scroll
artifact, a static collision. Root cause: `main`'s mobile padding-bottom was
64px (60px on Tray pages), short of the ~72px the pill actually needs for
clearance. /gallery is a short page whose last section happens to land right
in that gap; any other page that short would hit the same thing. Fixed in the
tracys repo (`app/globals.css`, both the `main` rule and the `.tray-world
main` rule) by bumping the buffer to 92px. Committed `75f1ea9`, pushed to
`origin main`.

Everything else checked clean: /drops (card, buttons, full footer all clear of
the pill), /dip (form, submit button, footer link), /tray/book (booking form
through to submit), /tray/press (bio, credits, press assets, download links),
/tray/resume (stats, credits, skills), /tray/card (share one-sheet, no portal
pill on this route by design), /account/login and the logged-in /account
dashboard (wallet credit, details, order history, sign out -- all render and
work correctly).

No other bugs found this pass.

## wyzdesign.com remaining-pages audit, 2026-12-13 (part 2)

Found and fixed two more real bugs:

1. **/faq "FREQUENTLY ASKED" heading split mid-word** ("FREQUENT" / "LY ASKED").
   Root cause: globals.css has two separate unlayered (non-@layer) rules that
   set text-wrap on all headings -- `h1,h2,h3,h4,h5,h6 { text-wrap: balance }`
   and `h1 { text-wrap: wrap; ... }`. Being unlayered, both outrank ANY
   Tailwind utility class regardless of specificity, including
   `whitespace-nowrap` -- so headings that opt out of wrapping were silently
   not actually doing so. Confirmed live: computed white-space was "normal"
   despite the class being present and correctly compiled. TextReveal renders
   text letter-by-letter as individual inline-block spans, so with wrapping
   silently re-enabled, the browser's line-breaking found it acceptable to
   split a break between two letter-spans mid-word. Fixed both rules with
   `:not(.whitespace-nowrap)` exclusions. Took two commits to find both
   sources (587e2df missed the second rule; 8e5aea5 caught it). This also
   protects every other heading sitewide that relies on whitespace-nowrap:
   Footer's "STAY IN THE LOOP", PricingCalculator's own "FREQUENTLY ASKED",
   CookieBanner, designs page, loyalty page, home hero, contact page,
   splash-showcase -- none of these were guaranteed one line before this.
   Live-verified post-deploy: computed white-space now "nowrap", heading
   renders on one line.

2. **/events/photo-mixers hero heading clipped under the fixed header**
   ("FD PHOTO" cut off). Same root cause as the earlier WYZ Design home-page
   hero fix (nav real height ~85px via the safe-area-inset-top CSS rule) but
   on a different page: this hero's shorter two-line heading, centered in a
   min-h-[60vh] box with pt-20, left it floating close enough to the top that
   the header ate into it (h1 top measured 67px against the header's 85px
   bottom edge). The sibling event pages (main hub, diy-shows, client-events)
   use the same hero pattern but weren't affected -- their own heading/
   content height combinations already cleared the header, confirmed by live
   measurement before touching anything, so only photo-mixers needed the fix.
   Bumped its base top padding pt-20 -> pt-28. Live-verified post-deploy: h1
   top now 144.9px, comfortably clear of the 85px header.

Checked and clean otherwise: Muse waitlist landing page (muse.wyzdesign.com/
muse/landing) end to end, /events hub + all three "view all" sub-pages
(diy-shows, client-events, photo-mixers) content and footers.

This closes out task #113 (wyzdesign.com remaining-pages audit).

## Major new backlog from Torreé, 2026-12-13

Torreé sent a large consolidated list of fixes and new features across all
four sites in one message. Logging the full list here as the source of
truth; working through it as tracked tasks (#115 onward) rather than in one
pass given the size. See the task list for the itemized breakdown; this
entry is just the pointer so a fresh WYZMIND/OpenCode session can find it.

## 2026-12-19 — billing portal, admin form-submission filtering, credit packs

Torreé asked for three things on wyzdesign.com: (1) a client billing portal
if one doesn't exist, (2) better admin filtering + an actual way to see form
submissions, plus whatever else is missing from the admin panel, (3) a
purchasable-credits system like FD Photo Studio's, framed to advertise and
sell, with the whole site "ready to make money and handle clients fr."

**1. Billing portal (new):** `src/app/api/billing-portal/route.ts` -- POST,
auth required, looks the signed-in user's email up directly on Stripe via
`stripe.customers.list({email})` (no new DB table needed -- Stripe indexes
customers by email) and opens a real Stripe Billing Portal session. Wired a
"Billing portal" button into `src/app/account/my-account/page.tsx` next to
Sign out. This covers anyone who has ever completed a Stripe checkout with
that email: subscriptions, gift cards, credit packs, merch.

**2. Admin form submissions (improved, not net-new -- it already listed and
type-filtered submissions):** `src/components/admin/AdminManageTabs.tsx`
`FormsTab` now has a search box (matches any field or form type), a
date-range filter (from/to), a "clear filters" action, a result count, and a
real detail view -- click "View" on a row to expand every field as
key/value pairs instead of a 120-char truncated JSON blob. The one-line
preview column now pulls name/email/service/message instead of raw JSON.

Still open from "whatever else is missing in admin panel" (not done this
pass, flagged for the next session): CSV export of a *filtered* submission
set (today's CSV export is all-or-nothing per the Export links in
AdminSystemTabs), a dedicated client/lead status tracker (new vs
contacted vs booked), and surfacing Stripe payment status per submission
where a submission has a matching checkout session.

**3. Credit packs (new):** Reuses the existing gift-card infrastructure
end to end (same `gift_cards` table, same balance redemption at checkout,
same webhook) rather than building a parallel system. `src/lib/stripe.ts`
adds `CREDIT_PACKS` (server-validated pay -> credited map: $100->$110,
$250->$290, $500->$600, $1000->$1250) and `createGiftCardCheckout` now
takes an optional `creditedAmount`/`productName` so the Stripe line item
charges `amount` while the webhook credits `creditedAmount` to the card
balance (metadata carries both `amount` = credited and `paid` = charged).
`src/app/api/checkout/route.ts` adds `type: "credits"`, validated only
against the fixed `CREDIT_PACKS` keys so a client can never forge a bonus.
`src/app/gift-card/page.tsx` (rendered inside `/loyalty`) now has a
"Credit Packs" section above the plain "Gift Cards" grid, each card showing
the bonus amount and using the same buy flow.

Verified `npx tsc --noEmit` and `eslint` clean on every touched file.

**Still queued from the 2026-12-13 mega-backlog** (tasks #115-127): all
thenewerra, vermont, and mstracys items, plus the rest of the wyzdesign.com
list (splash cursor-follow dot, carousel randomization/order/speed, pricing
section height animation, photography page mobile/gallery fixes, Model
Archive/Galleries merge, design gallery filters + dedupe, case-study Vercel
swap, events page copy + pagination, printing flip-card images, services
icon hover-invert, by-the-numbers accuracy -- needs real figures from
Torreé). Full revenue-readiness pass (#127) comes after admin/credits work
settles.

## 2026-12-19: Home page carousel gaps -- root-caused and fixed

Torreé's top-priority ask this round: the home page carousels "always show
gaps" / have "missing stuff," and the mixed carousels needed a fixed content
order (photo -> diy event recap video -> design -> logo intro). Investigated
live on production (DOM measurements via Chrome devtools, not guesswork)
before touching code. Found three real, confirmed causes:

**1. Logo strip (`LogoCarousel`) was rendering fully invisible on load.**
Live check showed all 72 tiles (24 client logos x3) at `naturalWidth: 0`,
`complete: false`. Root cause: it used `next/image`'s default `loading="lazy"`
with no `priority` and no ready-gating, on a strip positioned well below the
fold that also auto-scrolls via `translateX`. The browser's native lazy-load
threshold never fired until the section was scrolled very close, so the
entire strip was blank (a big, obvious gap) until then, and logos popped in
one at a time once it did -- on an already-moving strip. Fixed by switching
to the same preload-and-fade-in pattern `SmoothCarousel` already uses: plain
eager `<img>` tags, preloaded off-DOM first, strip kept at `opacity: 0` until
every logo has loaded (or hit a 3.5s cap), then faded in all at once.

**2. Fixed-duplication-count looping could gap on a short list or wide
screen.** Both `SmoothCarousel` (hardcoded `doubled = [...list, ...list]`)
and the old `LogoCarousel` (hardcoded `tripled`) assumed a fixed number of
repeats was always wide enough to cover the visible viewport twice over (the
minimum needed for the `translateX` wrap-around to always have a full screen
of track ahead of and behind the visible window). On a short list or a very
wide desktop monitor that assumption can fail, and the track runs out before
the wrap catches up -- a trailing gap. Both components now measure the real
rendered width of one copy against the container after load and compute how
many copies are actually needed, growing the repeat count (and re-measuring
on window resize) until there's always at least 2 full viewports of track,
regardless of list length or screen width.

**3. A broken/missing file used to leave a permanent hole.** `preload()`
used to resolve the same way whether a file loaded or errored, so a
genuinely broken asset still got mounted, failed on its own, and had its
tile's `display` set to `none` *after* layout -- a hole exactly where that
tile should be, forever. `preload()` now distinguishes success/cap-timeout
(both still "good to show") from a real `onerror`, and a confirmed-broken
tile is filtered out of the list before it's ever rendered, so a dead file
produces no tile and no gap at all. (Every file in the 4 data pools below was
actually confirmed present in `public/` on this check, so this is a
forward-looking hardening, not a fix for a presently-broken asset.)

**Content order, fixed as requested.** `src/lib/data/mixed-carousel.ts`'s
`buildOrderedGallery` was a 3-way `photo, design, video` round-robin where
"video" was actually sourced from logo-intro clips (`LOGO_INTROS_RAW`), not
real DIY recap footage. Rebuilt as a 4-way cycle in the exact order asked
for: photo (photography) -> diy event recap video -> design (flyers/logos/
cover art) -> logo intro, repeating. The real DIY-recap pool is
`DIY_HERO_CLIPS` from `src/lib/data/events.ts` (13 pre-cut, 30s, silent,
<=1280px hero copies of the real DIY show recap videos -- built earlier for
the events-page hero, reused here since it's exactly the right shape for an
always-on looping strip). `rounds` dropped from 20 to 15 so the 4-way cycle
produces the same ~60 tiles per carousel as the old 3-way cycle at 20 rounds,
keeping SmoothCarousel's wait-for-everything-before-reveal preload weight
the same as before (not slower).

Files touched: `src/components/home/HomeCarousels.tsx` (both carousel
components), `src/lib/data/mixed-carousel.ts` (4-way order + real DIY pool).
No `src/lib/data/home.ts` changes -- all of HERO_IMAGES_RAW, DESIGN_SHOWCASE_RAW,
LOGO_INTROS_RAW, MODELS_RAW_RECORDS, CLIENT_LOGOS_RAW paths were confirmed to
exist in `public/` (counts match: 30, 30, 21, 181, 24).

Verified `npx tsc --noEmit` and `eslint` clean. Live verification on
production after deploy still needed: confirm logo strip fades in fully
(never blank) on both desktop and a narrow-phone viewport, confirm the
4-category order renders correctly, and watch a full loop cycle on all 3
mixed carousels + the logo strip for any residual trailing gap.

## 2026-12-19 (same session, follow-up): logo carousel was rendering at full native size

After the fix above deployed, live-checked the logo strip again and found a
second, previously-hidden bug the first fix exposed: logos now loaded fine,
but rendered at their full native pixel dimensions (one was a 400x400 PNG
showing 400px tall) instead of the intended small `h-10 sm:h-12` thumbnail.
`getComputedStyle` confirmed `height: 400px` on an image classed
`h-10 sm:h-12 ...` -- the same documented cascade-layers bug already noted
and patched for `img.h-full` a bit further up this file (Tailwind's
preflight `img{height:auto}` wins over the height utility for a raw `<img>`
in this build). It was invisible before because the logos never painted at
all (previous bug). Fixed the same documented way: gave the logo `<img>` a
dedicated `wyz-client-logo` class and added a plain (unlayered) override
rule in `globals.css` right after the existing `img.h-full` one, forcing
the real height/max-width with `!important`. Verified via
`getComputedStyle` that this is a targeted, class-keyed fix rather than a
fragile attribute-substring selector.

Files touched (in addition to the ones above): `src/app/globals.css`.

## 2026-12-19 (same session): live verification, both fixes confirmed

Verified both carousel fixes live on production after deploy:

- **Desktop** (Chrome, wide viewport): logo strip now fades in fully loaded
  (`getComputedStyle` confirmed real height ~51px matching `sm:h-12`, not
  the 400px native-size bug from the first pass), no zero-width or oversized
  tiles anywhere, `img`/`video` tag sequence in the mixed carousels strictly
  alternates (confirmed photo -> diy-video -> design -> logo-intro order is
  actually rendering, not just coded), survivor-filtering dropped a couple
  confirmed-bad tiles with zero visible gap.
- **Mobile** (375x812 viewport via the built-in browser pane's device
  emulation -- Chrome's own `resize_window` tool doesn't reliably hit exact
  mobile dimensions in this sandbox, so used the browser pane's real
  viewport emulation instead): both the mixed carousels and the Clients logo
  strip render edge-to-edge with correctly-sized small logo tiles and no
  gaps, scrolled through several sections to confirm.

No console errors on either pass. Carousel gap/order task is done.

## 2026-12-19 (same session): audited every other auto-scrolling strip on the site for the same bug family

Torreé didn't believe the carousel fix and asked for anything similar or
adjacent to be checked across the whole site, not just the home page. Did a
full sweep (grep for `requestAnimationFrame` + `scrollWidth`/`translateX`
across every component) rather than just re-checking the home page, and
found real, separate, confirmed bugs in three more places:

**1. `/photography/[category]` NSFW-gated rows (Intimate, Bodypaint) --
froze the whole tab.** This is a severe one, not just a visual gap. Loading
`https://www.wyzdesign.com/photography/Bodypaint` in Chrome produced a
renderer that stopped responding entirely (confirmed via a hung
`Runtime.evaluate` call, not a guess). Root cause: `AutoScrollRow` renders
every album photo 3 times for the loop, and the old `NsfwImage` component
called `await nsfwjs.load()` (a TensorFlow.js model load) and ran its own
`model.classify()` independently inside every single instance's `onLoad` --
3x redundant model loads per photo, times every photo in the album, all
firing on first paint. Fixed in `src/components/NsfwImage.tsx`: the model
now loads at most once per page (a module-level memoized promise), and a
second map dedupes classification per unique src so the 2nd/3rd (tripled)
copy of a photo awaits the 1st copy's in-flight scan instead of starting
its own. Also fixed two things this bug had been hiding: the NSFW branch
used `loading="lazy"` (same gap bug as the home page logo strip, on an
always-scrolling row), switched to eager; and the component applied its
caller's sizing className to a `width:auto` wrapper div around a
hardcoded `width:100%` image -- a circular size dependency inside a
shrink-to-fit flex item that could collapse to zero width. Sizing now goes
directly on the `<img>` (a replaced element resolves height:100% +
width:auto cleanly, no circularity), and switched `object-cover` to
`object-contain` so NSFW photos render uncropped like every other photo on
the site instead of being silently crop-cover'd to an indeterminate box.

**2. `AutoScrollRow` in `src/components/PhotographyCategoryRows.tsx`
(every photography category page) had the same fixed-duplication-count
risk as the home page carousels.** Was a hardcoded "tripled" (3x). Now
measures itself and grows the copy count the same way the home page fix
does (`src/components/home/HomeCarousels.tsx`), so a short album or a wide
desktop monitor can't reintroduce a trailing gap.

**3. `VideoCarousel` in `src/components/events/EventsVideo.tsx`
(DIY Shows / Client Events / Photo Mixers event pages) had the same
fixed-duplication-count risk**, even though it already had its own prior
fix for a version of this bug (2026-10-10 note in the file, hardcoded to
3x after an earlier incident). Same dynamic-measure-and-grow fix applied.
Checked (and ruled out) a second theory here: whether any of the 33 event
recap videos were missing their poster thumbnail (`videoThumb()` helper) --
all 33 (12 DIY Shows + 7 Client Events + 14 Photo Mixers) have a matching
file in `public/images/event-thumbnails/`. Not a bug; confirmed, not
assumed.

**4. "DBC in the wild" lookbook strip on `/merch`**: `loading="lazy"` on an
always-auto-scrolling strip (`src/app/merch/page.tsx`) -- same bug as the
home page logo carousel, just on the merch page. With 24 tiles total and
most starting off-screen to the right, this showed as a trailing wave of
blank/pop-in tiles following the scroll animation. Switched to eager (only
24 lightweight tiles, cheap to load up front). Also gave its fixed 2x
duplication the same dynamic-measure-and-grow treatment as everywhere else,
for consistency, though 12 unique images already comfortably covered 2
viewports at normal widths.

Scoped the sweep to every component that actually auto-scrolls on its own
(the real "carousel" pattern: `requestAnimationFrame` driving `translateX`
or `scrollLeft`/`scrollWidth`), not every image on the site -- a static
grid or a lightbox correctly uses native `loading="lazy"` and isn't part of
this bug family. `PhotographyModals.tsx`'s own `AutoScrollRow` already
delegates straight to `SmoothCarousel` (the home page component), so it
was already covered by the first round of fixes with no separate work
needed there.

Verified `npx tsc --noEmit` and `eslint` clean on every touched file:
`src/components/NsfwImage.tsx`, `src/components/PhotographyCategoryRows.tsx`,
`src/components/events/EventsVideo.tsx`, `src/app/merch/page.tsx`.

## 2026-12-19 (same session): accuracy audit -- are photos in the right categorized/keyworded albums

Second request this session: check that pictures are actually in the correct
categorical and keyworded albums, not just that carousels don't have gaps.
Ran a structural check against the real source of truth (the Supabase
storage folder paths and local file paths baked into each image URL),
rather than eyeballing photos -- this catches a real misfile with
certainty, where a visual skim could miss one.

**Photography (`src/lib/data/photography-category.ts`, auto-generated from
Supabase storage): 0 mismatches.** Every one of the 5,877 image URLs across
307 albums and 13 categories (Events, Outdoors, Studio, Boudoir, Bodypaint,
Urbex, Products, Conceptual, Portraits, Concerts, Street, Editorial,
Commercial) has its own storage-folder category segment
(`.../portfolio/<Category>/<album>/<file>.jpg`) checked against the
category it's actually listed under in the code -- not one photo is filed
under a category key that doesn't match its own storage folder. Also
checked for duplicate album names inside a category (0 found).

**Designs (`src/lib/data/design-galleries.ts`, auto-generated from
`public/images/designs`): 0 mismatches, 0 missing files.** Cover Art only
pulls from `cover_art_jpegs`/`cover_art_pngs`, Logos only from
`logos_jpegs`/`logos_pngs`, Flyers only from `flyers_jpegs`/`flyers_pngs` --
no cross-category file references. All 369 referenced files exist on disk.

**Home page carousels (`src/lib/data/home.ts`): 0 missing files** across
437 unique local image references. **Merch (`src/lib/data/merch.ts`): 0
missing** across the product/archive images, including the 12 "DBC in the
wild" lookbook photos fixed earlier this session. **Events
(`src/lib/data/events.ts`): 0 missing** across all 46 referenced video
files.

No "keyword" tagging layer exists separate from category/album names (the
`keywords` arrays elsewhere in the codebase are SEO meta tags per page, not
per-photo tags), so category + album name is the real keywording for
photos, and that's what this check verified.

Net result: no misfiled photos found anywhere on the site. If a specific
photo looks wrong to Torreé when he's looking at the live site, that's
worth flagging directly since this check only catches a categorization
error, not a wrong caption/album *name* for a correctly-filed photo (e.g.
an album correctly filed under Events but given a date/name that doesn't
match what's actually in it) -- that needs a human glance at the album
name vs. its first photo, which wasn't done here given the volume (307
albums).

## 2026-12-19 (same session): found and fixed the real "wrong gallery" bug -- 6 categories were unreachable/broken on the main photography page

Torreé's follow-up: "i just dont want studio photos in bodypaint or anything
dumb and all sub pages for galleries should be properly formatted and there
should be cover images for all albums and galleries that need one too."

The per-image category-vs-folder check from earlier (0 mismatches across
5,877 images) was real but too narrow -- it couldn't catch a whole
*category* being unreachable or misrouted, only a photo filed in the wrong
one. Went back and checked the actual navigation path from the main
`/photography` page and found two real, confirmed, serious bugs:

**1. The "Intimate" tile linked to an empty gallery; the real Boudoir
gallery was unlinked from site navigation.** `src/lib/data/photography.ts`'s
`ALBUMS` list (used only by the main `/photography` landing page's tile
grid) still had a category called `"Intimate"`. The real category, with 14
real albums, is `"Boudoir"` (`src/lib/data/photography-category.ts`). These
names never matched, so clicking the "Intimate" tile took you to
`/photography/Intimate` -- a page with zero albums, confirmed live
(screenshotted it: age gate shows, but `CATEGORY_ALBUMS` has no `"Intimate"`
key so the page behind the gate has nothing in it). Meanwhile
`/photography/Boudoir`, which actually has the 14 real albums, was never
linked from anywhere on the site -- reachable only by typing the URL.
Renamed `"Intimate"` to `"Boudoir"` everywhere in `photography.ts` (the
album list, description, and cover image, which already pointed at
`Boudoir.jpg` -- only the key was wrong).

**2. 5 whole categories (158 albums) had no tile on the main photography
page at all: Portraits, Concerts, Street, Editorial, Commercial.** These
exist and work fine at their direct URLs
(`/photography/Portraits` etc, confirmed via the category-vs-folder check
earlier), but `ALBUMS` only ever listed 8 of the 13 real categories, so
there was never a way to discover them by browsing from `/photography` --
a dead end hiding more than a third of the site's categories. Added all 5
to `ALBUMS`/`ALBUM_DESC` (descriptions copied from `CATEGORY_META` for
consistency) and gave each a real cover image pulled straight from that
category's own first album on Supabase (already whitelisted for next/image
in `next.config`) rather than uploading new local assets -- a real,
verified, correctly-categorized photo, not a placeholder.

**3. Root cause of bug #1 traced one layer deeper and fixed there too:**
`src/lib/nsfw-constants.ts`'s `NSFW_CATEGORIES` was also `["Intimate",
"Bodypaint"]` -- the same stale name. Its own file comment says "Boudoir/
lingerie are also gated", but the actual array never said "Boudoir", so the
age-gate check (`isGated = GATED_CATEGORIES.some(g => g.toLowerCase() ===
category.toLowerCase())` in `[category]/page.tsx`) silently always failed
for the real Boudoir category. The entire Boudoir gallery -- 14 albums of
intimate/boudoir content -- was rendering with **no age verification and
no NSFW blur at all**, the opposite of the Bodypaint page's behavior one
category over. Fixed by changing the constant to `["Boudoir", "Bodypaint"]`.
This also means Boudoir now gets the eager-load + model-dedup fix from
earlier in this session automatically, since it shares the same gated code
path as Bodypaint.

`npx tsc --noEmit` and `eslint` clean on both touched files
(`src/lib/nsfw-constants.ts`, `src/lib/data/photography.ts`).

**Separate, smaller finding, not fixed (needs WYZMIND, not this repo):**
`src/lib/data/dated-albums.json` (powers `/photography/archive`, a
different, older "by date" archive separate from the 13 named categories)
has 301 albums; 12 have no `cover` field. The archive page already
degrades gracefully for a missing cover (a styled gradient placeholder
showing the day number, not a broken box), so this isn't visually broken,
but several of these are real, sizable albums that deserve a real
thumbnail instead of a placeholder:

- dated-2026-10-13-2026-10-13 (2026-10-13) -- 546 stills
- dated-2025-10-25-2025-10-25 (2025-10-25) -- 453 stills
- dated-2025-10-19-2025-10-19 (2025-10-19) -- 97 stills
- dated-2025-06-18-2025-06-18 (2025-06-18) -- 177 stills
- dated-2024-03-27-2024-03-27 (2024-03-27) -- 2,058 stills
- dated-2024-03-26-2024-03-26 (2024-03-26) -- 2,834 stills
- dated-2021-06-15-2021-06-15 (2021-06-15) -- 317 stills
- dated-2021-06-10-2021-06-10 (2021-06-10) -- 257 stills
- dated-2021-06-06-2021-06-06 (2021-06-06) -- 193 stills
- dated-2026-10-14-2026-10-14 (2026-10-14) -- 0 stills, 3 videos
- dated-2024-11-22-2024-11-22 (2024-11-22) -- 3 stills
- dated-2025-08-03-icloud-2025-08-03 (2025-08-03) -- 1 still

This file's covers point at `minio.wyzmind.tech`, Torreé's own local
object storage -- not reachable from this cloud session, so I can't pick a
real photo from each of these albums to use as a cover myself. WYZMIND, with
local access to that storage, should be able to pull the first (or best)
still from each of these 12 slugs and set its `cover` field the same way
the other 289 albums already have one.

**Visual category-content spot check (the "no studio photos in bodypaint"
ask):** live-checked the Bodypaint, Boudoir, and several other category
pages after the fixes above -- no out-of-place content spotted by eye.
Given the volume (307 albums / 5,877 photos total), a full photo-by-photo
visual pass of every single image wasn't done; the per-image
folder-path-vs-category check earlier in this session (0 mismatches) is
the structural guarantee that covers all 5,877 images exactly, since the
folder path is independent, ground-truth data, not something the display
code could get wrong on its own.

## 2026-12-19 (same session): found 2 more stale "Intimate" references, and confirmed a split-brain NSFW config

Kept pulling the same thread live on the deployed site after the ALBUMS fix
(checking the actual rendered page, not just the data file) and found the
brand marquee banner on `/photography` still scrolling "INTIMATE" instead
of "BOUDOIR" -- a second, separate hardcoded category list in
`src/app/photography/page.tsx` (purely decorative, line ~319) that nobody
had updated either, and missing the same 5 categories as `ALBUMS`. Fixed
to match the real 13-category list.

Also found the on-site AI assistant's own knowledge text
(`src/lib/chat-knowledge.ts`) telling visitors the photography categories
are "Events, Outdoors, Studio, Boudoir, Bodypaint, Urbex, Products, and
Conceptual" (missing the same 5) and that "Boudoir, Intimate and Bodypaint"
are age-gated, as if Intimate were a third, separate category. Fixed to
list all 13 categories and only the 2 real gated ones.

**Worth flagging, not changed:** there are two separate files both
defining `NSFW_CATEGORIES`/`isNsfwCategory` -- `src/lib/nsfw.ts` (server
side, used by the age-verification and admin API routes, backed by Redis)
and `src/lib/nsfw-constants.ts` (client side, used by the page components).
`nsfw.ts` already had the correct `["Boudoir", "Bodypaint"]`; only
`nsfw-constants.ts` had the stale `"Intimate"` fixed earlier this session.
That split is almost certainly *why* this bug existed at all: whoever
renamed Boudoir updated the server-side copy and missed the client-side
one. Didn't merge the two files into one shared source of truth since
`nsfw.ts` imports server-only Redis code (`getRedis` from `@/lib/wyzmind`)
that a client component can't pull in -- that'd need an actual refactor
(shared constants-only file, server logic in its own file), not a drive-by
fix. Flagging for WYZMIND/a dedicated pass so the same category rename
can't silently split the two again.

Also checked `PHOTO_COVERS` in `src/app/api/album-images/route.ts` (missing
the same 5 categories) but confirmed it's dead code for this path: the only
place that would call it with a category name (`AlbumModal` via
`activeAlbum` state in `src/app/photography/page.tsx`) never actually has
`setActiveAlbum` called with a real value anywhere in that file, so the
modal never opens from the category tiles. Not fixed since it isn't
reachable, but worth knowing before building anything new on it.

tsc --noEmit and eslint clean on all touched files.

---

## 2026-12-20 — Dated-albums missing covers: investigated, blocked on raw photos (WYZMIND to finish)

Follow-up to Torreé's "there should be cover images for all albums and galleries
that need one too." Checked `src/lib/data/dated-albums.json` (powers
`/photography/archive`, the by-date archive — separate from the 13 named
categories). 301 albums total, 12 missing a `cover` field (archive page
degrades gracefully to a placeholder, so not visually broken, but a real
content gap):

- dated-2026-10-14-2026-10-14
- dated-2026-10-13-2026-10-13
- dated-2025-10-25-2025-10-25
- dated-2025-10-19-2025-10-19
- dated-2025-08-03-icloud-2025-08-03
- dated-2025-06-18-2025-06-18
- dated-2024-11-22-2024-11-22
- dated-2024-03-27-2024-03-27
- dated-2024-03-26-2024-03-26
- dated-2021-06-15-2021-06-15
- dated-2021-06-10-2021-06-10
- dated-2021-06-06-2021-06-06

**What I found, read-only, via the device bridge to Torreé's machine (no writes
made there — `W:\WYZ_Design_Site` and `V:\wyzdesign` are outside my allowed
write zone per CLAUDE.md's hard rules, and I was not going to touch raw photo
files anyway without a clear export step):**

- Neither `export_dated_albums.py` nor `export_dated192.py` (both under
  `W:\WYZ_Command_Center\_assets\wyz-design\`) writes the `cover` field into
  `dated-albums.json` — they only export WebP images and copy them into the
  local MinIO disk tree. Some other, not-yet-located step writes `cover` for
  the other 289 albums (all pointing at `https://minio.wyzmind.tech/...`).
- All 12 slugs exist in `catalog-albums.json` with real `source_folders`/
  `carousel[].dir` metadata pointing at Lightroom catalog folders on `W:\` (one
  pointed at `G:\`, which isn't mounted in this bridge session at all).
- Checked each of those folders directly via `device_list_dir`. Result:
  **every one of them contains only unprocessed raw camera files (`.CR3`/
  `.CR2`)** — no rendered JPEGs/previews. `dated-2026-10-14` specifically has
  zero stills at all, only `.MP4` video files (matches its `stills: 0` count in
  the JSON — it may just never get a photo cover, or could use a video-frame
  thumbnail if that's ever wanted).
- I can't turn a raw camera file into a usable cover from here — that needs
  Lightroom to render a preview/export first (which is presumably what the
  missing step in WYZMIND's pipeline does for the other 289 albums), not
  something a script can do by just reading the folder.

**What's needed to finish this:** for each of the 11 slugs that do have
stills (all but 2026-10-14), export one Lightroom-rendered JPEG/WebP per
album, run it through the existing `export_dated_albums.py`-style pipeline
(resize, push to MinIO), and set that album's `cover` field in
`dated-albums.json` to the resulting `minio.wyzmind.tech` URL. This is a
WYZMIND/local-pipeline job, not something I can complete from the cloud side.

---

## 2026-12-20 — Consolidated nsfw.ts/nsfw-constants.ts duplication, added category name-consistency check

Two follow-ups from the Boudoir bug, both flagged earlier this session as
"worth doing eventually" -- did them now since they're small, safe, and
close off the exact failure mode that caused that bug:

1. **`src/lib/nsfw.ts` no longer duplicates `NSFW_CATEGORIES` /
   `NSFW_CONFIDENCE_THRESHOLD` / `isNsfwCategory`.** It now re-exports them
   from `src/lib/nsfw-constants.ts` (which has no server-only deps), so
   there's a single source of truth instead of two copies that can drift
   apart -- which is exactly how "Intimate" survived in one file after being
   renamed to "Boudoir" in the other. `nsfw.ts` keeps only the Redis-backed
   server utilities that genuinely need to stay server-only. The three API
   routes importing from `@/lib/nsfw` (`api/nsfw/scan`, `api/nsfw/admin`,
   `api/nsfw/verify`) are unaffected -- they're all server-only already.

2. **Added `scripts/check-category-consistency.mjs`** (`npm run
   check:categories`). Treats `CATEGORY_META` in
   `src/lib/data/photography-category.ts` as the source of truth (it's
   auto-generated straight from the real album data) and diffs it against
   `ALBUMS` in `photography.ts` and `NSFW_CATEGORIES` in `nsfw-constants.ts`.
   Fails with a clear message if either list has a stale name not in the real
   category data, or (for `ALBUMS`) is missing a real category. Currently
   passes clean (13/13 match). This won't catch everything, but it would have
   caught the Intimate/Boudoir split instantly instead of needing a live
   browser sweep to find it.

`npx tsc --noEmit` clean. `npx eslint` clean on both touched files (the new
script is outside eslint's app-code include patterns, as expected for a
standalone CLI script).

---

## 2026-12-20 — Home page performance pass: stopped ~90 videos from mass-preloading on load

Direct instruction: "wyz design needs optimizations and compression... ensure
site runs super fast and smooth. especially home page... make sure all media
and anything that would slow down the pages or load is optimized."

Audited the home page end to end (images, video, fonts, scripts) before
touching anything. Fonts (`next/font/local`, self-hosted WOFF2, `display:
swap`, preloaded) and analytics (consent-gated, `next/script`, async) were
already in good shape -- no changes needed there. Found one real, large
problem and one smaller one:

**1. All 3 home-page `SmoothCarousel` instances mass-preloaded on mount,
regardless of scroll position.** Each carousel (`MIXED_CAROUSEL_1/2/3`) has
60 tiles built from a 4-way photo/diy-video/design/logo-intro cycle --
roughly half of each carousel's unique tiles are video clips. The existing
(carefully-built, anti-gap) preload logic ran its full `Promise.all(...)`
preload pass the instant each carousel mounted -- meaning on a single page
load, up to ~90 video-tile readiness probes could fire at once, including
for `MIXED_CAROUSEL_3` sitting 3+ screens down the page, all fighting the
actual hero content for bandwidth before anything was even visible.

Two changes, both additive, neither touching the existing anti-gap/anti-freeze
logic (same preload-and-wait pattern, same 3500ms cap, same broken-tile
filtering):

- The hidden `<video>` element used just to test "does this tile load" was
  set to `preload="auto"` (full-file fetch) -- changed to `preload="metadata"`.
  The cap timeout already treats "no load event yet" as success, so this
  doesn't change timing guarantees, it just stops over-fetching during the
  probe itself.
- Added an `IntersectionObserver` (800px rootMargin) gating the *start* of
  each `SmoothCarousel`'s and `LogoCarousel`'s preload effect, so a carousel
  only begins downloading once it's getting close to the viewport instead of
  the instant the page mounts. The first carousel near the top still starts
  right away; the ones further down (including the client-logo strip, which
  sits past the pricing/plans section) now wait their turn instead of
  competing with everything above them.

**2. The home page's only `next/image` usage had a misplaced `priority`
flag.** The "Digital Printing" banner image sits well below the fold (after
the hero, services tabs, and pricing tabs) but was marked `priority`, which
tells the browser to fetch it eagerly at high priority -- directly competing
with the actual hero video for bandwidth on first load, for a section the
visitor hasn't scrolled to yet. Removed it; plain lazy-by-default `next/image`
loading is correct here since nothing on this page needs `priority` (the hero
itself is a `<video>` via `VideoPlaylist`, not an `<Image>`).

Checked file sizes too: the `DIY_HERO_CLIPS` pool used by the home carousels
is already well-optimized (13 clips, ~20MB total, already cut to 30s/
<=1280px/silent per an earlier session) -- the problem was concurrency and
preload mode, not oversized source files. The much larger FD Photo Studio
recap videos (10-21MB each) live under `/events`, not the home page, so they
were out of scope here.

`npx tsc --noEmit` and `npx eslint` clean on both touched files.

---

## 2026-12-20 — Home page perf, part 2: the real <video> tags were still mounting eagerly

Live-checked the previous fix on production right after it deployed and
found it was incomplete: the IntersectionObserver gate only delayed the
*hidden probe* elements used for readiness-checking (`preload()`'s
`document.createElement("video")`), not the real, visible `<video autoPlay>`
tags the carousels actually render. Those real tags were still being mounted
into the DOM immediately for all 3 carousels on page load (just hidden via
the track's `opacity:0`), and a mounted `<video autoPlay>` tag starts
fetching on its own the instant it exists, independent of any JS-level
"ready" gating -- live network inspection on wyzdesign.com confirmed over
150 real `<video>` elements already sitting at `readyState: 4` (fully loaded)
shortly after load, well before a user would ever scroll to carousels 2/3.

Fixed by not rendering the tile list at all until `shouldLoad` (the same
IntersectionObserver flag from part 1) is true, for both `SmoothCarousel` and
`LogoCarousel`. The outer wrapper keeps its layout space reserved the whole
time (`CAROUSEL_H` for SmoothCarousel, an explicit `min-h` matching the logo
size for LogoCarousel), so there's no layout shift once tiles do mount --
this only changes *when* the real elements get created, not how they look
once they do.

`npx tsc --noEmit` and `npx eslint` clean.
