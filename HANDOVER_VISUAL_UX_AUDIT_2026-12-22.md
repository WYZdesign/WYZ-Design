# Visual + UX audit -- wyzdesign.com (2026-12-22, Claude, outreach-side session)

Scope: live rendered pass (Chrome, cloud browser) at desktop width and at 500px (narrowest this
browser tool allows -- not true 390px iPhone 13, noting that limitation honestly rather than claiming
a mobile pass I couldn't fully do). Covered home (full) and /services (full, very content-heavy page).
Did not have budget this pass to do the same full depth on every other page (about, photography,
designs, events, printing, contact, booking) -- flagging that as a gap, not claiming full coverage.

## Biggest finding: /services is overloaded -- works against "easy to ingest despite many services"

One single page currently stacks, in order: hero + 5 differentiator chips, a scrolling marquee of
service names, a filterable service-card grid (6 cards), a "Strategy Wizard" CTA, 4 monthly
subscription tier cards, the new retainer block, a subscription legal disclaimer paragraph, a
full pricing calculator (3-step), an FAQ accordion, a "Build Your Own Plan" lead form, an email
capture for a free guide, a capabilities grid (6 items), a 5-step process timeline, a 9-item client
portfolio grid, ANOTHER pricing section (3 flip-cards for website packages), a CTA band, AND
**two separate lead forms at the very bottom** ("Start a Website" and "Book a Service") that do
different things but aren't visually distinguished from each other at a glance.

That's roughly a dozen major content blocks and **five different pricing frameworks** (per-service
á la carte cards, the calculator's own per-unit prices, 4 subscription tiers, the retainer block, and
a separate 3-tier website-package deck) on one page. For a first-time visitor trying to understand
"what does this cost me," that's a lot of parallel pricing systems to reconcile before landing on an
action. This is the main thing standing between the current site and "easy to ingest despite the vast
amount of services" -- not a visual bug, an information-architecture one.

**Suggested fix** (flagging as a recommendation, not something I built, since it's a real
restructuring job, not a copy tweak): split by intent rather than stacking everything linearly.
Three real options, roughly in order of effort:
1. Collapse the two bottom forms into one ("What do you need?" dropdown already exists on one of
   them -- just needs the other's options folded in), since having two forms with unclear scope
   differences right next to each other is the single easiest redundancy to cut.
2. Move the separate web-design-specific "WEBSITE PRICES" flip-card deck to live directly under/beside
   the web design service card in the main grid instead of appearing a full scroll-length later, so
   web pricing isn't presented twice in two different visual languages.
3. Longer-term: let the existing "Strategy Wizard" (4 questions -> personalized recommendation) be the
   primary path for new visitors, with the full card grid as a secondary "browse everything" tab --
   right now the wizard is a small CTA buried between the grid and the pricing section rather than
   positioned as the fast path it's built to be.

## Smaller findings
- **Possible default-filter bug**: on load, the service grid's "6 SERVICES AVAILABLE" count and all 6
  visible cards are Photography-category items, even though "All Services" is the first/leftmost
  filter tab and reads as the default. Worth a quick check of whether the grid actually defaults to
  "All Services" (and there just happen to be 6 photography services with nothing else loaded yet) or
  whether "Photography" is wrongly set as the initial active filter.
- Cookie-consent banner covers most of the hero viewport on first load (by design, not a bug, but
  combined with the page length above it's one more thing between landing and getting oriented).
- At the narrowest width tested (500px): hero, plan cards, and footer all rendered cleanly -- no
  clipping, no overlap between the scroll-to-top and chat-widget floating buttons, no obvious wrapping
  issues in what was checked. Genuinely could not test true 390px (iPhone 13) from this cloud browser
  tool (hard floor of 500px) -- if a real mobile pass matters here, it needs the actual
  computer-use/device-bridge route at the proper viewport, not this tool.
- Content/pricing accuracy: now fully consistent after today's $5-retouch sync -- checked the service
  card, the calculator, and FAQ copy on the live page and all three agree. No contradictions found on
  anything checked this pass.

## Not re-litigated here
Board rows #60-63 (gallery curation, Chicago-vs-LA content skew, video-reel-as-portfolio-piece,
explicit-content curation call) already cover content-level gaps on other pages -- this audit is
additive to those, not a replacement.
