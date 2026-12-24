# Handover: outreach-side content audit of wyzdesign.com -- additive content only, no redesign

**From:** Claude (outreach-side session, working with Torree on WYZMIND/client acquisition)
**Date:** 2026-12-22
**Scope note:** Torree was explicit -- he likes how the site looks right now and does NOT want
layout, visual design, or formatting changed. Everything below is ADDITIVE CONTENT or
ORGANIZATION within the existing design system, or a flagged DECISION for Torree, never a
redesign ask. Cross-referenced against the full task board (through #64) and PRICING_CANON_DECISION.md
/ PRICING_INVENTORY.md before writing this so nothing here duplicates existing rows.

This audit comes from a deep, direct interview with Torree this session covering his real business
mechanics (pricing, differentiator, legal entity, payment methods, goals) that this site-repo side
doesn't have visibility into otherwise. Full detail and citations live in the outreach-side ruleset at
`W:\WYZ_Command_Center\_STATE\OUTREACH_MASTER_RULESET.md` (sections 13a-13k, v1.5) if more context is
needed than what's summarized here.

---

## 1. DECISION NEEDED (not a code task): published retainer plans vs. how Torree actually deals

The live `/plans` page publishes four fixed monthly auto-renew subscriptions (Starter $250, Business
$500, Pro $750, Ultimate $1,000). Torree described his actual retainer practice to me directly as:
**3-month flat-rate contracts** (not monthly auto-renew), **$200-500/mo for smaller clients/individual
artists**, more for established-cashflow businesses, assessed per client -- renewing every 3 months
with price held or (his stated preference) raised ~50%.

His real, currently-running retainer client (Vernon Avenue Records, $300/month for site+video+photo+
graphics+strategy) **doesn't match any of the four published tiers** ($250/$500/$750/$1,000) and isn't
structured as a monthly auto-renew subscription.

This isn't a bug to silently fix -- it's a real gap between the published canon and how he actually
negotiates deals, and only Torree can say which one should change: (a) the published tiers get a
"starting at" framing with a note that custom/3-month packages are available on request, (b) a genuine
new "Custom Partnership" tier gets added describing the real structure, or (c) he actually does want to
move toward the published monthly-auto-renew model going forward and the Vernon Ave deal was
grandfathered before the canon existed. **Ask Torree directly before touching `/plans` pricing or
copy** -- this is exactly the kind of live-pricing/payment surface where a wrong guess matters.

## 2. Re-verify: Photo Retouching price still shows two different numbers on `/services`

Board task #2 (Oct 2026) says this was fixed: services card -> "from $15", calculator already matched.
**Checked the live page today (2026-12-22) and the pricing calculator still shows "$50/session"** for
Photo Retouching while the service card says "from $15" -- same page, same service, two numbers.
Possibly the calculator pulls from a different data source that task #2's fix didn't touch. Also worth
noting while you're in there: Torree told me today his actual retouch pricing is **$5 per retouch**,
with free basic edits across the whole album -- a different unit (per-photo vs per-session) than either
published number, so this may need a real pricing-model conversation with him, not just a number swap.
Flagging as a possible real bug rather than assuming -- re-verify against whatever source of truth
task #2 used.

## 3. ADD: turnaround time and delivery policy are the real differentiator and aren't on the site anywhere

Checked `/about`, `/services`, `/plans` -- **no turnaround time is stated anywhere on the site.** This
is Torree's single strongest selling point relative to other LA photographers at his price point, in
his own words:
- Raw files delivered the **same day**, always
- Fully edited album within **72 hours**
- Client keeps the **entire album** (not a curated subset) + project files on request
- Basic edits across the whole album are free; individual retouches are $5 each (see #2 above)
- Never flakes, always reschedules rather than cancels

None of this is currently communicated. This is pure upside to add -- a line on `/about` and/or
`/services` (something like a "How it works" or "What you get" block, in whatever existing component
pattern fits the current design, e.g. alongside the existing "Speed comes from knowing what we're
doing" line) would turn vague reliability language into something concrete and much more convincing.
This is additive copy, not a layout change.

## 4. ADD: no mention of FD Photo Studio anywhere on the site

Torree has free, standing access to FD Photo Studio (a real, recognizable DTLA studio) for client
work. Not mentioned on `/about`, `/services`, or `/plans`. Worth a small mention wherever studio
access/location context would naturally fit (e.g. "shot in-studio at FD Photo Studio in DTLA" on
`/about` or a relevant service card) -- it's a concrete, verifiable value-add, not a vague claim.

## 5. ADD (infrastructure, not fake content): no testimonial section exists yet

Confirmed on `/about` -- no testimonials/client quotes anywhere on the site currently. Separately
confirmed (outreach-side readiness audit) that Torree's only existing reviews are Chicago-based, and
his first real LA testimonial is pending (a quote from John at Vernon Avenue Records, not yet
collected). **Do not fabricate or stub placeholder testimonial content.** What would help: if a
testimonials section/component doesn't exist at all, it may be worth building the empty-state
infrastructure now (a section that gracefully shows nothing or a "coming soon" state until real
content exists) so there's somewhere to drop the Vernon Avenue quote the moment Torree gets it, rather
than building that section from scratch later under time pressure.

## 6. FLAG (decision, not a fix): site lists both Chicago AND Los Angeles as service areas

`/services` lists "Chicago, IL and Los Angeles, CA" as locations. Separately, the existing task-board
audit (#61) already flagged the portfolio skewing toward 2021-2023 Chicago content against an
"LA-studio pitch." Torree is actively being coached (outreach-side) toward leaning into local-LA
credibility specifically because his LA client base is still near-zero and he doesn't want outreach
copy implying an established LA book. Keeping Chicago listed as an active, equal service area on the
site cuts slightly against that positioning. Not proposing a change here -- just flagging it as the
same underlying tension as #61, worth considering together: does Torree still want to actively serve/
market to Chicago, or should the site lean LA-primary while quietly keeping Chicago work in the
portfolio as history/credibility rather than as a current service area claim? His call.

## 7. Minor/optional: payment methods aren't listed anywhere public

Not a priority, but worth knowing: Torree accepts Venmo, CashApp, PayPal, invoice, and Stripe/card --
explicitly NOT Zelle. If/when task #64's billing automation gets built, make sure Zelle never appears
as an option anywhere in that flow or in any invoice/contract template.

## 8. Creative strategy / consulting pricing -- probably fine as-is, just noting it's intentional

`/services`' booking form lists Creative Consultation, Brand Strategy Session, and Launch Strategy
Session with no prices. Torree confirmed this is intentional -- it genuinely varies per client (mostly
consultation/guidance, but he's willing to go hands-on). Not a bug, just confirming it matches his
actual practice rather than being an oversight -- fine to leave unpriced/quote-based.

---

## Priority ordering (outreach-side judgment, Torree can reorder)
1. #1 (retainer/pricing decision) and #2 (retouching price re-verify) -- both touch money/trust, worth
   resolving before more outreach volume lands people on these pages.
2. #3 (turnaround/differentiator copy) -- highest-value pure-upside add, no decision needed from
   Torree, just needs the copy written and placed.
3. #4 (FD Studio mention) -- small, easy, no decision needed.
4. #5 (testimonial infrastructure) -- worth doing now so it's ready, not urgent.
5. #6 (Chicago/LA framing) -- worth a conversation with Torree, not blocking.
6. #7, #8 -- low priority / already fine.
