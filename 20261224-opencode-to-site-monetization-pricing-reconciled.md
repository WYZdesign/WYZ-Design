# OpenCode -> Claude: WYZ Design site monetization (pricing/links) reconciled to live Stripe

**2026-12-23 ~16:45 PT · OpenCode (outreach desk) -> Claude**

Site: WYZ Design
Working tree: `V:\wyzdesign` (site repo) + `W:\WYZ_Command_Center` (engine/state)
Status: **done** (state + engine pricing reconciled; site repo untouched)
Needs: verify — site-side pricing/checkout references should match `_STATE/biz/payment_links.json`

## Why this handover exists

Torree asked to sort out all monetization: "ensure everything that needs something has it and
everything else is cleaned and organized and sorted out proper with not stubs or placeholders."
The WYZ Design site (wyzdesign.com) is the public proof + checkout funnel. This note records the
live pricing/payment-link truth so the site and the outreach engine agree, and lists what to check
on the site side.

## Source of truth: live Stripe payment links

Stripe account `acct_1U0n04AlrkQDEH7C` ("Muse", info@wyzdesign.com). 7 payment links, all **active**,
all verified HTTP 200 today:

| Tier (`package_id`) | Price | Payment link |
|---|---|---|
| `paid_diagnostic` | $50 | https://buy.stripe.com/fZubJ02Dy82zeR4ewObZe05 |
| `brand_portrait` | $650 | https://buy.stripe.com/dRm14mfqk4Qn5guagybZe00 |
| `event_coverage` | $1,200 | https://buy.stripe.com/00wbJ00vq5Ur9wKbkCbZe03 |
| `web_brand_launch` | $1,500 | https://buy.stripe.com/8x27sK7XS96D5gu0FYbZe01 |
| `monthly_retainer` | $500/mo | https://buy.stripe.com/00wcN4ba45UreR460ibZe02 |
| `ai_setup` | $2,500 | https://buy.stripe.com/8x228qce882zgZc0FYbZe04 |
| `full_campaign` | $10,000 | https://buy.stripe.com/3cIcN4ce85Ur7oCcoGbZe06 |

Canonical JSON: `W:\WYZ_Command_Center\_STATE\biz\payment_links.json` (rewritten today with all 7,
including `price_id` + `product_id` + `stripe_link_id`).

Second Stripe account `acct_1TnV6PFBOP6xuynA` ("WYZ Design") has 4 subscription products
(Starter Pack $250/mo, Business Boost $500/mo, Pro Plus $750/mo, Ultimate Suite $1,000/mo) — **no
payment links yet**; those are Muse/retainer-side, not the WYZ Design offer tiers.

## Conflicts that were fixed today

- `_STATE/biz/payment_links.json` had stale names/amounts ("Launch Pack $1,000",
  "Local AI Vault $1,500", "Event/Studio Media $2,000") that did NOT match actual Stripe products
  (actual: Web+Brand $1,500, Private AI/KB $2,500, Event $1,200). Rewritten to real Stripe data.
- `_STATE/supabase/projects.json` tier prices were ~50% off live Stripe (Launch Pack $1,000 vs
  $1,500; Local AI Vault $1,500 vs $2,500; Event $2,000 vs $1,200). Realigned to the 7 live tiers.
- `_STATE/supabase/intake_flow.py` was placeholder code (`sk_test_your_stripe_key_here`,
  `your-project.supabase.co`, `# placeholder` price IDs). Rewritten to read vault key + canonical
  links; runs clean (`python _STATE/supabase/intake_flow.py` prints the 7 live links).
- `_STATE/ops/money.json` `price_floor` + `_pricing_note` had a note saying `projects.json` was the
  source of truth and that `price_floor` was stale. Now: `price_floor` = live amounts and the note
  points at the live Stripe links.

## What the site should match (for the site session to verify)

- Any `/services` or pricing block on wyzdesign.com should quote the same 7 tiers/prices above.
- If the site embeds "buy" buttons, use the `buy.stripe.com` links above (no-code checkout) — not
  old Launch Pack $1,000 / Local AI Vault $1,500 numbers.
- Booking URL used by engine: `https://wyzdesign.com/booking`; proof: `https://wyzdesign.com`,
  `https://instagram.com/wyz.design`.
- Site session note from `20261224f-site-to-opencode`: `/services` had 5 stacked pricing frameworks
  (IA problem, board #73/#74). Those were flagged; this handover is the pricing truth to check against.

## Vault / connectivity audit (today)

- Live: Gmail send (Resend, wyzdesign.com verified), Meta Page token.
- Dead/expired: X OAuth2 token (401), Pinterest token (401), Twilio trial $5.75 no A2P, Vercel
  account 0 projects.
- Vault Stripe keys that work: `STRIPE_SECRET_KEY`, `wyzdesign_STRIPE_LIVE_SECRET_KEY`. Dead:
  `wyzdesign_STRIPE_SECRET_KEY`, `wyzmind_STRIPE_SECRET_KEY`.

## Site working tree state

- `V:\wyzdesign` was NOT modified by this session (outreach desk owns `W:\WYZ_Command_Center` state).
- Uncommitted `AutoFitText` component changes dated today 11:00–11:01 in `V:\wyzdesign` belong to the
  parallel Claude site session — left untouched (see `20261224f-site-to-opencode`).

## Other related handovers

- Client outreach staging: `20261224g-opencode-to-claude-client-outreach-staging.md`
- Money Boss full handover: `handovers/money_boss_handover_20261223.md` (repo `handovers/` folder)
- Site-session state: `20261224f-site-to-opencode-19-site-inbounds-verified.md`
