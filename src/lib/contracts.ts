/**
 * Self-serve document generators (model releases, FD event waivers, adult-content
 * client intake checklist), modeled on the Vermont Avenue Records contract-builder
 * pattern: plain typed input in, fully templated document text out. Admin can edit
 * the draft before saving/sending in the Projects tab.
 *
 * Plain TS only (no node imports) so the admin UI, signing flow, and tests share it.
 */

function longDate(value?: string | null): string {
  if (!value || !value.trim()) return "[date to be confirmed]";
  const d = new Date(value + "T12:00:00");
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
}

function fallback(value: string | null | undefined, fb: string): string {
  return value && value.trim() ? value.trim() : fb;
}

export interface ModelReleaseInput {
  talentName: string;
  talentEmail?: string | null;
  shootDate?: string | null;
  location?: string | null;
  compensation?: string | null;
  noExplicitDistribution?: boolean;
  allowPublicPortfolio?: boolean;
  privateOnly?: boolean;
  otherRestriction?: string | null;
  photographer?: string;
}

export function buildModelRelease(input: ModelReleaseInput): string {
  const talent = fallback(input.talentName, "[talent name]");
  const photographer = fallback(input.photographer, "Torree Harris, WYZ Design LLC");
  const today = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  const noExplicit = input.noExplicitDistribution !== false;
  const privateOnly = input.privateOnly === true;
  const allowPublic = !privateOnly && input.allowPublicPortfolio !== false;
  const box = (checked: boolean) => (checked ? "[x]" : "[ ]");

  return `MODEL RELEASE (GENERAL, NOT THE 2257 FORM)

Effective date: ${today}
Model: ${talent}
Email: ${fallback(input.talentEmail, "[email]")}
Shoot date: ${longDate(input.shootDate)}
Location: ${fallback(input.location, "[location to be confirmed]")}
Photographer: ${photographer}

In consideration of the opportunity to be photographed or filmed by ${photographer} ("Photographer"), I, ${talent} ("Model"), being of legal age or having obtained consent of a parent/guardian, hereby agree as follows:

1. GRANT OF RIGHTS
I grant Photographer, their legal representatives and assigns, the irrevocable right to use my likeness, image, photograph(s), and/or video recordings (the "Images") taken on ${longDate(input.shootDate)} for any lawful purpose, including portfolio display, marketing, website and social media use, and print or digital publication, EXCEPT as limited in Section 4 below.
No resale: WYZ Design will not sell or resell the Images.

2. COMPENSATION
This release is given in exchange for: ${fallback(input.compensation, "[compensation to be confirmed]")} (for example "Time for Prints/TFP, digital images only", "$150 session fee", "studio time + $50 + 10% of ticket sales").

3. NO FURTHER CLAIM
I understand there is no obligation to use the Images, and I waive any right to inspect or approve the finished product, including written or electronic copy. I release Photographer from any claims arising from the use of the Images, including blurring, distortion, or alteration made in the normal course of post-production.

4. USAGE LIMITS (checked boxes apply)
${box(noExplicit)} Images may NOT be used for explicit/adult content distribution
${box(allowPublic)} Images may be used on WYZ Design's public portfolio/socials
${box(privateOnly)} Images may be used ONLY in a private/client-facing context, not public
${box(!!input.otherRestriction && !!input.otherRestriction.trim())} Other restriction: ${input.otherRestriction && input.otherRestriction.trim() ? input.otherRestriction.trim() : "_______________________"}

5. REPRESENTATIONS
I am 18 years or older (or a parent/guardian has signed below on my behalf). I have read this release and fully understand its contents.

Model Signature: signed below via the secure link    Date: ${today}
Printed Name: ${talent}
(If minor) Parent/Guardian Signature: ___________________________

Photographer Signature: ${photographer}    Date: ${today}

Template provided by WYZ Design LLC. This is a starting point and is not legal advice. Have a licensed attorney review it before relying on it.`;
}

export interface EventWaiverInput {
  attendeeName?: string | null;
  eventName?: string | null;
  eventDate?: string | null;
}

export function buildEventWaiver(input: EventWaiverInput): string {
  const name = fallback(input.attendeeName, "[attendee name]");
  const eventName = fallback(input.eventName, "FD Photo Studio event");
  return `FD EVENT PARTICIPATION ACKNOWLEDGMENT

Event: ${eventName}
Date: ${longDate(input.eventDate)}
Attendee: ${name}

CHECKBOX TEXT (Eventbrite question or door sign-in):
"By attending this session, I acknowledge I'm participating at my own risk in a working studio space, and I consent to being included in any recap photos/video WYZ Design captures of the event for promotional use. I understand ticket purchases are non-refundable within 48 hours of the event."

EXPANDED ACKNOWLEDGMENT:
I acknowledge that I am voluntarily participating in a photography session hosted by WYZ Design at a third-party studio space. I understand that studio equipment, lighting, and shared space carry ordinary risks, and I assume those risks by attending. I consent to appearing in any recap photo or video content WYZ Design produces from this event, to be used for promotional purposes across WYZ Design's social media and website. I may request not to be featured by notifying the photographer before the session begins.

Signature: signed below via the secure link
Printed Name: ${name}
Date: ${longDate(input.eventDate)}

WYZ Design LLC - Torree Harris`;
}

export interface AdultContentIntakeInput {
  clientName?: string | null;
  clientEmail?: string | null;
  notes?: string | null;
}

export function buildAdultContentIntake(input: AdultContentIntakeInput): string {
  const today = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  return `ADULT-CONTENT CLIENT VETTING / INTAKE CHECKLIST
INTERNAL USE ONLY. Do not send to the client.

Client: ${fallback(input.clientName, "[client name]")}
Email: ${fallback(input.clientEmail, "[client email]")}
Date: ${today}
Notes: ${fallback(input.notes, "[notes]")}

Purpose: quick, consistent way to size up a new adult-content-vertical lead BEFORE quoting, so sliding-scale pricing is applied consistently rather than ad hoc.

QUICK-SCORE CHECKLIST (tally, no need to check every box)
[ ] Has an existing audience/following of meaningful size (helps gauge budget realism)
[ ] Has posted/sold content before (not a first-timer, smoother production, fewer surprises)
[ ] Engagement quality looks real (not bot-inflated, comments not just follower count)
[ ] Responsive and clear in initial conversation (easier client, worth more rapport investment)
[ ] Budget signal present (mentions a number, a past shoot cost, or a platform tier that implies spend)
[ ] Content goals are clear and specific (not vague "whatever you think")
[ ] No obvious red flags (taboo/creepy/illegal requests, evasiveness about age/ID, pressure tactics)

TALLY: ____ / 7

PRICING GUIDANCE BASED ON TALLY
- High tally (5+ boxes): price toward the top of the sliding scale, treat like any premium client.
- Mid tally (3-4): standard rate, build rapport over the first shoot before scaling price.
- Low tally (0-2) but genuine interest: TFP or heavily discounted first session to prove value, same as the existing TFP philosophy. Not a flat "low quality = low priority".

HARD STOP (never proceed regardless of tally)
- Any indication of taboo, creepy, or illegal content requests.
- Cannot or will not confirm legal age and ID (required before any explicit shoot, 2257 process pending attorney confirmation).
- Pressure to skip ID verification "just this once".

Reviewed by: ___________________________    Date: ___________`;
}
