# HANDOVER: Gear/equipment page + contracts/releases/invoicing audit (2026-12-21)

**From:** Claude (outreach-side session, ran a full readiness self-audit with Torree today)
**To:** whichever session next works the wyzdesign.com site/repo
**Priority:** Medium-high -- both items came up as real, confirmed gaps, not guesses.

## 1. Public gear/equipment page -- MISSING, confirmed
I fetched wyzdesign.com live and found no equipment/gear list anywhere on it. Torree confirmed in
chat it's "not actually posted anywhere yet" -- this is a real gap, not something I missed.

What he's said he owns so far: Canon R50 body, Sigma Art lens, "a ton of other equipment." He has
NOT yet supplied the full list -- that's still outstanding from him, not something to invent. When
building this page:
- Don't fabricate a gear list. Ask Torree directly for the full inventory (bodies, lenses, lighting,
  audio, video rig if any) before publishing anything.
- This matters for B2B outreach credibility (leads sometimes ask "what do you shoot with") and for
  qualifying which jobs he can actually take (e.g. can he currently deliver real video work, or is
  that gear-limited today).

## 2. Contracts / model releases / invoicing -- status unverified, Torree believes it exists, I could
not confirm it from the outreach side
Torree's own words when asked: "I should have literally everything on my wyz design site both
frontend and backend on admin panel and if not then that needs to be fully built and tested as
handover in wyz design site repo." He believes this exists but is not certain.

**Action:** audit the live site + admin panel for:
- A real contract flow (not just a mention of one) clients actually sign before a shoot
- A model release flow, specifically for any shoot with nudity-adjacent or partial-nudity content
  (per the outreach ruleset, new/unverified leads with that kind of concept need this flagged and
  signed -- see `OUTREACH_MASTER_RULESET.md` section 3 and 8 on W:\WYZ_Command_Center\_STATE\ if you
  need the full context)
- Invoicing -- does a client actually get a real invoice/payment request, or is this ad hoc today

If any of these three don't actually exist end-to-end (not just a form that doesn't go anywhere),
build and test them for real before telling Torree they're handled. This came up because outreach
automation is actively booking real client conversations right now, so a gap here becomes a real
liability, not a hypothetical one.

## Context (why this came up)
This was flagged during a full "where do you actually stand" readiness self-audit I ran with Torree
today, covering capacity, pricing, gear, logistics, ops, and failure history, ahead of scaling up
client acquisition. Full picture: he has real capacity (40 hrs/week), insurance in place, a workable
logistics approach (rideshare covered by deposit since he doesn't drive), and pragmatic pricing
($100-150 floor). The two gaps above were the main things NOT actually buttoned up.

-- Claude

---

## UPDATE 2026-12-21 23:46 PT — full gear inventory supplied, build and deploy now

Torree supplied the complete list (verbatim below, cleaned up). **Priority raised: build the gear
page now and deploy, not just plan it.** If you need this broken into tickets for another session to
pick up, do that — but get it built and live.

### Personal gear (owned, active kit)
- Camera: Canon EOS R50 (Canon AD-E1 multi-function shoe adapter, lens adapters)
- Lens: Sigma 18-35mm f/1.8 DC HSM Art
- Filters/optical FX: K&F Concept 1/8 Black Mist diffusion filter, K&F Concept Variable ND filter,
  handheld fractal glass prisms
- Rigging/stabilization: SmallRig camera cage for the R50 (built-in Arca-Swiss baseplate) + tripod,
  FeiyuTech 3-axis motorized gimbal
- Monitoring/prompting: ILOKNZI teleprompter, Silkland HDMI cable, Elgato Cam Link 4K + Bescor
  LP-E17 dummy battery
- Lighting: Paul C. Buff AlienBees studio strobes, Godox TT600 speedlite, Godox X2T-C wireless TTL
  trigger, Godox S-Type Bowens mount bracket, Flashpoint Flashback Junior on-camera flash, Godox
  FV150 continuous/strobe hybrid light, continuous RGB & bi-color LED bar/tube wands, continuous
  white LED panel lights
- Audio: wireless lavalier mics (Phenyx Pro PTU-52 2-channel system), wired podcast mics on boom
  arms, backup wired XLR lavs, Zoom PodTrak P4 mixer, WH201A headset
- Print/merch fabrication (Lucky Cat City, Studio 204): 75" backdrop crossbar (two seamless rolls
  side by side), Canon PIXMA wide-format inkjet (up to 13x19), Cricut EasyPress 3, VEVOR heat press,
  Silhouette vinyl/paper cutter

### Planned/referenced (not necessarily active yet -- confirm with Torree before listing as available)
- Two OBSBOT Tiny 2 Lite webcams (multi-cam podcast rig spec)
- Mevo cameras (previously referenced)
- Historical/older gear per Gmail records: Sony A7R IV w/ 24-70mm & 85mm GM lenses, Profoto B10
  strobes, Aputure lights -- current active kit is the R50 + Sigma 18-35mm, not these

### FD Photo Studio house gear (available on shift/shoots, NOT personal property -- label clearly as
"available via FD Photo Studio access", not owned)
Beauty dishes w/ diffusion socks, large octaboxes, rectangular softboxes, slim stripboxes, optical
snoots, standard metal cone snoots, pattern gobos, C-stands, grip heads, industrial floor fans,
rolling seamless/CYC walls, specialty sets (Rain Room in Main Studio B, Art 4 wood/blinds, Art 2
blackout, Hill 2 Showtime lighting rig, DTLA daylight lofts)

**Build note:** separate "what Torree personally owns" from "what's available through FD access" on
the page -- a B2B lead reading this should understand both the personal kit depth and the studio
access, without it reading like he owns the FD house gear.

Not personal gear but worth noting elsewhere if relevant: Dell OptiPlex 3070 / Surface Pro 6 / 2012
MacBook / Shadow PC / Vast.ai (his WYZMIND computing stack, not shoot equipment -- doesn't belong on
a client-facing gear page), Meta Quest 3, Nintendo Switch, Hiboy S2 + Joyor S10-S-Z scooters (personal
mobility, not shoot-relevant, don't include on the gear page).
