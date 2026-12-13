# HANDOVER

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
