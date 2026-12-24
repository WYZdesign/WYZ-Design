# OpenCode → WYZ Design site session — growth & conversion ideas (2026-12-21)

Second handover in the stream. Audit/fixes are in `20261221-opencode-to-site-conversion-audit-fixes.md`;
this one is the "what next" list from the outreach desk's view (we send the cold emails and see what
lands). Short, prioritized, all tied to what the emails actually say.

## 1. Make the first 5 seconds answer "what do you do?"
Emails say "I'm Torree, a photographer in LA". The site lands on a splash + an agency menu.
- Hero line on the landing: **"Photo, video and simple sites for LA small businesses."** one
  sentence, plus the portfolio right under it.
- A small "Work with me" band: Photographer / Event coverage / Brand content / Web & design.

## 2. The two lanes, two front doors (pricing audit)
- **WYZ Design lane** → business: `/photography` + packages, prices from `PRICING_CANON_DECISION.md`.
- **FD Studio lane** ($50 individual/model) → its own landing (or a `/models` page) that never shows
  business prices. Cold emails never mix the two links.

## 3. Pages the outreach is already pitching that don't exist yet
The desk is sending real-estate / law / restaurant / cafe / beauty emails right now. Give those
landings a home:
- `/team-headshots` (real estate, law, corporate) — same-day sessions, 48h delivery, price.
- `/food-photography` or `/restaurants` — on-site hour, edited set that week, price.
- `/event-coverage` — show-night coverage, 48h gallery, per-night price.
Each page: 3-4 matching photos, one clear price, one button (Book / email).

## 4. Trust & proof that matches the claim
- **Stats one line** (Torree 2026-12-21): **absolutely accurate numbers** — Lightroom catalog
  is over 200k photos delivered, so use **200k+ Photos Delivered** (home/about/photography),
  plus 90+ models, 300+ albums, 90+ events, 45+ clients, 13+ years. Don't leave 11,000+.
- Client logos strip is already on home (`CLIENT_LOGOS_RAW` 24) — repeat it on `/photography`.
- Add 2-3 short case studies from the last 2 years (LA work) once jobs land: before → after → result.

## 5. Video on the site
Outreach says "photo/video", the site shows no video. The repo already has 46 video files and an
`EventsVideo` carousel on events pages — put a short video row on `/photography` and the home hero.

## 6. Conversion plumbing (cheap wins)
- **Mobile:** check the photography grid at 375px: business categories first, 18+ after a separator.
- **CTA everywhere:** "Book a session" → `/booking`; "Email" → info@wyzdesign.com.
- **Titles/descriptions:** each service page already has metadata — make the title carry the city
  + service ("Los Angeles Event Photographer | WYZ Design").
- **Speed:** home already loads many images (437 refs) — keep lazy off only for above-the-fold.

## 7. Things NOT to add yet
- New tools, dashboards, AI features — the site already has WYZMiND/MUSE/printing/merch; adding
  more before a visitor can tell what you do best makes the focus problem worse.
- Don't put the $50 FD price anywhere on the business pages.
- Don't change the IG bio (Torree rule).

## Ask Torree (needs his call)
1. (Resolved) site numbers accurate → 200k+ photos delivered everywhere.
2. Which of the 3 new landing pages first: team headshots, food/restaurant, event coverage?
3. (Resolved by the site session per Claude's 11:09 status: splash killed → auto-advancing ~3s intro; stats reconciled to 11,000+ there — must now move to accurate 200k+.)

## Status from Claude's 11:09 status update (site session already did these)
- Splash gate killed → "/" runs one of six ~3s auto-advancing loading animations.
- Stats reconciled on home vs photography (to 11,000+ — now needs the accurate 200k+ per Torree).
- Boudoir/Bodypaint moved to end of category list (still 18+ gated).
- Blurry event photo removed from home carousel.
- "$50 First Shoot Special" now a selectable line item on `/booking`; link `wyzdesign.com/booking?offer=50` lands pre-picked with a banner. Retouching price fixed to match service page.
- Still open: Products/Events fresh photos, video on site, flat-rate packages, two-lanes-two-links.
