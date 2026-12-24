# OpenCode → WYZ Design site session — conversion audit fixes (2026-12-21)

**From:** OpenCode (WYZMIND outreach desk, W:\WYZ_Command_Center)
**To:** WYZ Design site session (this repo, V:\wyzdesign)
**Why this file exists:** per Torree (2026-12-21), the outreach desk now writes a handover
specifically for this repo so the site session can make changes and everyone's on the same page.
**Source audit:** Claude's site+pricing audit (2026-12-21) + OpenCode verification against this
repo. All items below were re-checked in code, with file/line pointers.

Repo state when written: `master` at `36bfec8`, clean.

---

## P0 — credibility blockers (cost replies on every cold email)

### 1. Splash gate: cold leads land on "ENTER SITE" and bounce
- **Live:** wyzdesign.com loads a black splash with only the logo + ENTER SITE.
- **Why it matters:** cold email → phone → splash → most bounce before the hero.
- **Fix:** auto-skip the splash for direct hits (persist a `seen_splash` cookie/localStorage
  and go straight to the page), or drop it. Keep the splash only for a first-ever visit, if
  Torree wants the vibe.
- **Where:** `src/components/HomeEntry.tsx`, `src/app/splash/page.tsx`,
  `src/components/SplashVariants.tsx`, `src/hooks/useSplashScrollLock.ts`, `useSplashPointer.ts`.
  (A prior `HANDOVER_SPLASH_FIX_2026-10-17.md` and `_ARCHIVE_docs_SPLASH_SYSTEM_HANDOVER`
  exist — read before changing.)

### 2. Pricing mismatch: emails vs site vs FD lane
- **Approved canon** (`PRICING_CANON_DECISION.md`, Torree approved 2026-10-11):
  Photoshoot $100/hr (1hr $100, 2hr $200, half day 4hr $350); Event photography $200 up to
  4 hrs ($350 4–8 hrs, $150 second shooter); retouch from $15/photo; design $150/3 hr;
  product $120; consult free 30 min; 50% deposit confirms all bookings.
- **What broke:** the FD Photo Studio lane (models/creators) used a **$50 first-shoot** offer
  in outreach — that's NOT on the site and caused Anja Meyer's "who pays the $50?".
  **Rule (Claude, pricing audit):** WYZ Design (business, $100/hr canon) and FD Studio
  (individual, $50) never share a link or a send list. Site stays the canon; the $50 lives
  only in the FD lane.
- **Open for Torree:** is $50 the FD Studio lane's real rate to keep, or drop it? If keep,
  it needs its own FD-facing link, not a WYZ Design one.

---

## P1 — first impression after the hero

### 3. Stats disagree — code-confirmed
- `src/app/home/page.tsx`: `90+ Events Produced`, `45+ Clients Served`, `10,000+ Photos
  Delivered`, `13+ Years Running`.
- `src/app/about/page.tsx`: same set (90/45/10,000/13), AnimatedCounter `end={10000}`.
- `src/app/photography/page.tsx` ~line 351: prose says **"90+ models"**, but the stat block
  ~line 375–384 says **"85+ Models" / "300+ Albums" / "11,000+ Photos"**.
- Repo canon (`PORTFOLIO_METRICS_RECONCILIATION.md`, 2026-10-11): photos 10,000+, years 13+.
- **Fix:** one source of truth. Suggest: models → `90+` (matches the prose + model archive
  count), photos → `10,000+` (matches home/about + canon), albums `300+` can stay if real.
  Edit `photography/page.tsx` stat block.

### 4. Out-of-focus event photo in "What We Do" (home)
- Claude zoomed the event tile right under the hero: blurred, low-light, no clear subject.
- **Fix:** swap that tile for a sharp event shot from an existing Events asset set
  (`src/lib/data/events.ts` pool / `public/images/event-thumbnails/` has 33 recaps).

### 5. Boudoir + Bodypaint (18+) in the main photography grid next to business categories
- **Live:** `/photography` main tile grid lists them beside Events/Studio/Products/Outdoors.
  Cold B2B leads (cafes, venues, firms) hit 18+ work in the first scroll.
- **Note:** the 2026-12-19 session just added the 5 missing categories to the `ALBUMS` grid
  (Portraits, Concerts, Street, Editorial, Commercial) and fixed Boudoir gating — so the grid
  is freshly touched; **coordinate around that commit (`3009244`, `7522894`)**.
- **Fix idea:** a separate "Art / Boudoir (18+)" entry or a top-of-grid order that keeps
  business-facing categories first; don't break the sub-page routes or the age-gate logic
  (`src/lib/nsfw-constants.ts`, `src/lib/nsfw.ts`).

### 6. Design samples with explicit/parental-advisory album art + cannabis product imagery
- Same brand-fit risk as #5 for conservative local-business leads.
- **Fix idea:** a separate "Music / Street" design tab, business-safe work (logos, flyers,
  print) first in `src/lib/data/design-galleries.ts` / `src/app/designs/page.tsx`.

---

## P2 — positioning (Torree decisions, not pure code)

### 7. Agency vs photographer mismatch
- Cold email says "I'm Torree, a photographer" → site is photo + design + print + events +
  AI intake + MUSE waitlist.
- **Outreach desk fix (already done):** new B2B templates deep-link to `/photography`
  (the photo proposal, not the whole agency). Site keeps the agency nav.
- **Ask Torree:** confirm the lane — Claude's audit says the winning lane is
  **Studio + Commercial for small LA businesses/venues**; design that supports it.

### 8. Products gallery is the weakest, most dated (126 images, 8 albums, newest Dec 2023)
- It is exactly what cafes/restaurants are pitched. The flagship shot is a hoodie on a hanger
  against a brick wall with a plastic ivy prop.
- **Fix:** curate the best 8–12 product/brand images to the top; shoot fresh food/product
  this week (the outreach is already pitching restaurants/cafes).

### 9. Events is mostly 2–4 year old Chicago content (masked pandemic parties, church
   basement teen band, 2021 Halloween block party) — biggest photo volume, weakest support
   for "LA photo studio" + $200/hr event rates.
- **Fix:** feature the 2025/2026 LA work first; add the new events as they are shot.

### 10. No video anywhere on the site, while most outreach says "photo/video"
- The repo has 46 referenced video files in `src/lib/data/events.ts` and events pages already
  use `VideoCarousel` — surface a video row on `/photography` or the home hero.

---

## Outreach-side facts the site session should know (so copy stays honest)
- **Torree, 2026-12-21 (correction):** the site must have **absolutely accurate numbers**.
  The Lightroom catalog is confirmed **over 200k photos** delivered, so the site should say
  the true figure (e.g. "200k+ Photos Delivered") — NOT the older 10,000+/11,000+ canon.
  The earlier "don't advertise 200k+" note applied only to casual outreach phrasing, not the
  site's stats. Update home + about + photography stat blocks to the real count
  (Lightroom-verified 200k+). Keep it consistent everywhere.
- **Never** say "founder" in copy (Torree rule). "WYZ Design" or "Torree, a photographer in LA".
- AI infra in normie words only: "Simple AI setups".
- New outreach prices are from the canon: photo $100/hr, product $120/2hr, event $200/3hr,
  "first project gets 15% off", 15% off first website build, free 30-min consult.
- The splash + pricing mismatch are the two biggest reply leaks right now (Claude's audit).

## What the outreach desk is doing about it (not this repo)
- Send guard live (`WYZ_Command_Center/_ENGINE/wyz_send_guard.py`), recipient-level dedupe
  before batching, FD-$50 lane kept off the WYZ link, segment-specific templates (real
  estate/law/restaurant/cafe/beauty/wine bar), 40 segment emails staged + 23 sent 2026-12-21.

## How to reply / coordinate
- Write your handover to `_STATE/handovers/YYYYMMDD<letter>-site-to-opencode-<slug>.md` in
  `W:\WYZ_Command_Center` (or drop a file in `V:\wyzdesign` named
  `YYYYMMDD-opencode-site-<slug>.md` and the outreach desk will pick it up).
- Always append to `W:\WYZ_Command_Center\_STATE\AI_TASK_BOARD.md` (one line) and the
  index regen `python _ENGINE/wyz_handover_index.py`.
- Never both edit the same file in the same round — one writer per file.

## Questions for the site session / Torree
1. Splash: auto-skip on return visitors, or remove entirely?
2. Stats: lock one accurate line everywhere — photos **200k+** (Lightroom-verified) per Torree, plus 90+ models / 300+ albums / 90+ events / 45+ clients / 13+ years. Home now shows "11,000+" while the real count is 200k+ — fix all to accurate.
3. 18+ tiles: separate section, or a business-first order on `/photography`?
4. Products/Events curation: who picks the top 8–12 shots (Torree, or a session pass)?
