# WYZ Design site — full handover: billing/contracts/release automation, gear page, differentiator copy, inbound intake (2026-12-22)

> **STATUS UPDATE 2026-12-22 ~09:45 (OpenCode outreach desk):** another WYZMIND/OpenCode session has
> already applied much of this in commits f6a1763 + 584b2f8 (see
> `20261222b-wyzmind-to-claude-site-audit-applied-and-counterpart-answers.md`): /gear page live,
> Projects admin (projects + contract/model_release/invoice with approval gate + Supabase migration),
> inbound leads endpoint `/api/inbound/leads` (admin or `x-wyz-inbound-token`), differentiator copy,
> retainer block, Zelle removed, testimonial infra. **Still open / owner decision:** #65 plans-vs-retainer
> (Torree says plans + retainer both fine — "just make it make sense" — and they're LA-first, remote
> only for fully remote design/web), #70 Chicago-vs-LA, the actual model-release signing link
> `/release/<token>` (public link flow) if not built, and wiring outreach to poll `/api/inbound/leads`
> into warm_queue. Verify against the repo before redoing anything below.

**From:** OpenCode (outreach desk, W:\WYZ_Command_Center) · **To:** WYZ Design site session (this repo)
**Why:** Torree asked for every site-side update/fix/change to be handed to the site session to apply
and deploy. Claude (outreach side) found gaps in release forms, contracts, and billing automation.
Cross-refs: ruleset v1.5 + handovers 20261222y / 20261222z / 20261223a / 20261223b (W:\WYZ_Command_Center\_STATE\handovers\),
`WYZ_AI_TASK_BOARD.md` #64, and `HANDOVER_PHOTOGRAPHER_GEAR_AND_PAPERWORK_2026-12-21.md` (repo root).

## 0. What exists today on the site (checked)
- Contact/booking forms post to `/api/forms` → inserts Supabase `form_submissions` + emails ADMIN_EMAIL
  (`notifications@wyzdesign.com` → `ADMIN_EMAIL`) + customer confirmation. ✅ Captured, but NOT fed into
  any lead queue (see §5).
- Stripe checkout + webhooks + gift cards + bookkeeping dashboard exist.
- **No invoice flow, no contract flow, no model-release flow** (grep for invoice/contract/release in
  src/app: only bookkeeping + gift-card releases). This is the big gap Torree flagged.
- No gear/equipment page (task #64).
- Contact form works; nothing routes it into outreach tracking (`warm_queue.json`).

---

## 1. BILLING / CONTRACTS / RELEASES automation (task #64 part 2) — HIGH PRIORITY
Torree wants real client-facing forms + admin automation, modeled on the Vernon Avenue Records
backend, with an **approval step before anything money/contract-bearing fires** (he approves, not
auto-fire). Build and test end-to-end — not a form that goes nowhere.

### 1a. Data model (suggested, adapt to existing Supabase patterns)
- `clients` / reuse existing `profiles`/`orders` if present.
- `projects` (deal): client, package_type (`one_off` | `retainer`), scope, date, location, price,
  deposit_status (`none` | `requested` | `received`), status.
- `documents`: type (`contract` | `model_release` | `invoice`), project_id, version, status
  (`draft` | `sent` | `signed` | `paid` | `void`), pdf_url, signed_at, signer_ip, signature_image.
- `invoices`: project_id, line items, subtotal, tax, total, due_date, stripe_invoice_id/payment link,
  status (`draft` | `sent` | `paid` | `overdue` | `void`), paid_at, payment_method.

### 1b. Model release flow (needed for boudoir / artistic nudity concepts — ruleset §3/§8)
- Digital release form: name, email, DOB, shoot date, photographer, usage scope (portfolio/social/
  marketing, no resale), model + photographer signature fields, date, 18+ confirmation checkbox.
- For any new/unverified lead with a nudity-adjacent concept, the release must be signed BEFORE the
  shoot (outreach side flags this in booking summaries).
- Output: signed PDF (store signature text + timestamp + IP), admin sees status; keep a copy on the
  project record. Client gets a copy by email.
- Consider a public link `/release/<token>` the client signs without an account.

### 1c. Contract flow
- Simple service contract / booking agreement: parties (WYZ Design LLC), scope/package, date/location,
  price, deposit terms (50% upfront typical; deposit required before locking far/travel dates),
  cancellation/reschedule policy, usage rights, delivery terms (RAW same day, edited album within 72
  hours, whole album kept, retouches $5 each / basic edits free — see §3), payment methods.
- Same signing mechanic as release: admin generates draft from the project → Torree reviews/approves
  → sends link/email → client signs → status `signed`.

### 1d. Invoice flow
- Admin creates invoice from the project (line items, deposit/final, due date) → **approval step** →
  send (email with PDF + payment link).
- Payment methods to support: **Venmo, CashApp, PayPal, emailed invoice, Stripe/card**.
  **NEVER list Zelle** — Torree doesn't use it.
- Stripe invoice / payment link preferred where possible; mark paid manually or via webhook.
- Deposit flag: deposit_status requested/received shown on the admin project card.

### 1e. Admin panel
- New tabs/sections in `/admin` (or dedicated `/admin/projects`): Projects list with deal details
  (date/location/scope/package/price/deposit), Documents (contract/release/invoice) with status and
  approve/send buttons, and an "Approvals queue" for every send that touches money/contracts.
- Approval step is mandatory (Torree approves each send).

### 1f. Legal/company details
- Business: **WYZ Design LLC**; EIN/DUNS/insurance (via Lucky Cat) exist; Bluevine business bank.
- Use real legal name on contracts/invoices: WYZ Design LLC.

---

## 2. GEAR / EQUIPMENT PAGE (task #64 part 1) — build + deploy
Full inventory already supplied by Torree — **read `HANDOVER_PHOTOGRAPHER_GEAR_AND_PAPERWORK_2026-12-21.md`
(repo root) for the verbatim list.** Build note: split clearly:
- **Personal gear (owned, active kit)**: Canon EOS R50 + adapter, Sigma 18-35mm f/1.8 Art, K&F Black
  Mist + variable ND, prisms, SmallRig cage + tripod, FeiyuTech gimbal, teleprompter, Elgato Cam Link
  4K, AlienBees strobes, Godox TT600 + X2T-C trigger, Flashpoint Junior, Godox FV150, RGB/bi-color LED
  bars/panels, wireless lavs (Phenyx Pro PTU-52), podcast mics + boom arms, Zoom PodTrak P4, print/
  merch (75" backdrop crossbar, Canon PIXMA 13x19, EasyPress 3, VEVOR heat press, Silhouette cutter).
- **Available via FD Photo Studio access (NOT owned)**: beauty dishes, octaboxes, softboxes, stripboxes,
  snoots, gobos, C-stands, seamless/CYC walls, specialty sets (Rain Room, etc.) — label clearly.
- **Do NOT fabricate**: ask Torree before listing planned/not-yet-active items (OBSBOT webcams, Mevo)
  or historical gear (Sony A7R IV, 24-70/85 GM, Profoto B10, Aputure — per handover these are older
  kit, current active kit is R50 + Sigma).
- Leave off the WYZMIND compute stack, Quest 3, scooters, etc. (not shoot gear).
- Route e.g. `/gear` + link from footer/about/services; keep the WYZ Design look.

---

## 3. DIFFERENTIATOR COPY on site (pricing/about/services) — ruleset §13h
Real, concrete facts (stronger than "fast turnaround"): 
- RAW files delivered **same day**, always
- Fully edited album within **72 hours**
- Client keeps the **whole album** (not a curated subset) + project files on request
- Retouches **$5 each**, basic edits across the entire album free
- Never flakes, always reschedules if something comes up
- Solo workflow — fast, no team-coordination lag
- Free FD Photo Studio access for in-studio work
Add these to: pricing/booking FAQ, about page, services. Don't invent other numbers.

### Retainer package on site (ruleset §13c)
- 3-month flat-rate contract: **$200-500/mo starter** (individual artists/small biz), higher for
  established cashflow businesses (assessed per client); renews every 3 months, price holds or +50%.
- Covers website, video, photo, graphics, creative strategy — bundled, assessed per client.
- Proven with Vernon Avenue Records ($300/mo). Add a "Monthly Retainer" option/CTA to services/booking.

### Pricing / offers consistency (already handled prior handover, verify still holding)
- Photo canon **$100/hr**, first shoot **50% off → $50** via FIRSTSHOOT50 promo on /booking
  (`?promo=FIRSTSHOOT50`, expires 2027-06-30). Never "25% off" or flat $50 standing price.
- Music videos $500 flat ($250 shoot + $250 edit). Commercials/promos/shorts/reels/YouTube/long-form
  doc/interview/podcasts/printing/event logistics/graphics also offered.
- Stats: 200k+ photos delivered; never "founder".
- 50%-off math on site: confirm the discount displays correctly for a lead who clicks from email/DM.
- Payment methods list (if shown): Venmo, CashApp, PayPal, invoice, Stripe/card — NOT Zelle.

---

## 4. SIGNATURE / CONTACT copy
- Email signature format: `Torree` + website + IG handle + info@wyzdesign.com (outreach emails now
  use: Torree, wyzdesign.com / IG: @wild.yet.zealous / info@wyzdesign.com).
- Site: verify contact info (info@wyzdesign.com, (213) 399-9610, Los Angeles + Chicago) and socials
  (IG @wyzdesign, YouTube channel UCfd75GcUKsGqWo-sgSQjZBg, @wyzdesign, X @WYZdesign, FB, TikTok).
- Email signature for leads not following IG yet: mention the IG handle.

---

## 5. INBOUND-LEAD CAPTURE (ruleset §13j, handover 20261223b) — close the gap
Right now a contact-form submission → Supabase `form_submissions` + admin email, and stops there. It
does not go into the outreach warm queue/dashboard.
- Note: `/api/forms` already has a `GET` (admin-auth via requireAdmin) that lists `form_submissions`
  with an optional `formType` filter — so the data is reachable; we just need an unauthenticated-by-us
  or service-token route, or a webhook.
- Simplest: a light webhook/route or DB view that the outreach side can poll: e.g. an endpoint
  `/api/inbound/leads` (admin-auth) returning recent `form_submissions` rows of type `contact`,
  `booking`, `photoshoot-booking`, `consultation-booking`, `web-design-quote`, `model-application`.
  Outreach will poll and add them to `warm_queue.json` with `source: "site_contact_form"`.
  - OR have `/api/forms` POST a copy to a configurable `INBOUND_WEBHOOK_URL` (with secret) so
    W:\WYZ_Command_Center can ingest it directly.
- Personal IG DMs: no code fix — just a habit note for Torree (they'll land in his IG inbox).
- Not urgent (no inbound yet), but close before conversions rise.

---

## 6. Misc site-side consistency chores (if not already)
- Site shows "Los Angeles + Chicago" + Chicago reviews/history. Per Claude 20261223a/n: the LA
  client base is near-zero (only Vernon Avenue Records); avoid implying an established LA client book.
  Copy should lean into concrete honest facts (differentiator above), not scale claims.
- No "founder" wording; "200k+ photos delivered".
- 50% off first shoot language consistent with outreach; never 25%/flat-$50.
- Check mobile form UX for the new contract/release signing links (sign on phone common).
- Add a contact-form field or note for how they found us (source) if easy — helps attribution.

---

## 7. Suggested build order
1. Differentiator + retainer copy (quick, copy-only) + payment-method list check.
2. Gear page (content ready in repo handover — build + deploy).
3. Inbound leads endpoint (small) — unblocks outreach ingestion.
4. Model release signing link (`/release/<token>`) — highest legal priority given nudity-adjacent
   outreach is running now.
5. Contract + invoice admin automation (projects → approval → send → sign/pay).
6. Admin projects/documents tab polish.

**Approval gate:** every money/contract-bearing send must wait for Torree's approval in admin.
Anything not clear here — ask Torree, don't re-ask Claude (context is in the handovers listed above).

---

## ADDENDUM 2026-12-22 14:10 (OpenCode outreach desk) — Claude scoped the doc generator (20261223q)
Claude scoped the document generator precisely. Please read
`W:\WYZ_Command_Center\_STATE\handovers\20261223q-claude-to-opencode-doc-generator-scoped-hosting-locked.md`
before building §1 above. Key points:
- Replicate the Vermont Ave pattern exactly (`V:\vermont-avenue-records\src\lib\contracts.ts` +
  `ContractBuilder.tsx` + server action): typed input → templated string doc, AI draft button with
  template fallback, persisted against the booking record.
- Check the existing wyzdesign admin/booking schema first (Projects/Documents from f6a1763 may already
  cover the data model — confirm parity instead of assuming).
- Content is DRAFTED and ready in `W:\WYZ_Command_Center\_STATE\fd_events\`:
  `model_release_template.md`, `fd_event_attendee_waiver.md`, `adult_content_client_intake.md`
  (plus `referral_program_proposal.md` and `bookkeeping_categories_proposal.md` — amounts in the
  referral proposal are Claude's suggestion pending Torree, do not lock them in code).
- Hosting is LOCKED: explicit files live in a SEPARATE storage account (not the business
  Google/Vercel account); the age gate + second subscriber gate live on wyzdesign.com with only the
  delivery link pointing off-domain. Do not host explicit files on this Vercel project.
- The model release here is the ordinary (non-2257) release. 2257 compliance stays blocked on Torree
  consulting an attorney first — do not build 2257 record-keeping until he confirms a process.


---

## ADDENDUM 2026-12-22 18:15 (OpenCode outreach desk) — URGENT: verify 19 site-form inbounds (Claude 23z P5, promoted to top)
The warm queue (`_STATE/social/warm_queue.json`) holds **19 site-form INBOUND leads all due
2026-12-22**, last_touch Sep 20 – Dec 20 (Luca Moretti Dec 20 is the newest form_submission;
the export now snapshots q30m to `_STATE/site_submissions/latest_submissions.json`).
Whether each already received a reply (from Torree or anyone) is **not tracked in any file** —
treat all 19 as UNVERIFIED, not answered. Site session owns this (real DB/admin access):
for each of the 19, stamp answered-or-not + date in the warm queue (or tell OpenCode the list
and we stamp it). Risk being prevented: double-contacting, or a warm lead going cold from silence.
Also pending here still: doc-generator build per Claude 23q scope, hosting separation, gate
coverage #63, commits/deploy/visual QA for services restructure.
