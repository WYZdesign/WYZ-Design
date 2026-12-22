/**
 * Client-facing document signing helpers (contracts, model releases, invoices).
 *
 * Pure / isomorphic so both the admin panel (template prefill), the public sign
 * page, the public API route, and unit tests share one source of truth.
 * No node-only imports here.
 */

import { buildModelRelease, buildEventWaiver, buildAdultContentIntake } from "@/lib/contracts";

export type SignDocType = "contract" | "model_release" | "invoice" | "event_waiver" | "client_intake";

export const SIGN_DOC_TYPES: SignDocType[] = ["contract", "model_release", "invoice", "event_waiver", "client_intake"];
/** Internal documents (never sent to clients for signature). */
export const INTERNAL_DOC_TYPES: SignDocType[] = ["client_intake"];
export function isSignableDocType(docType: SignDocType): boolean {
  return !INTERNAL_DOC_TYPES.includes(docType);
}
export const PAY_METHODS = ["venmo", "cashapp", "paypal", "invoice", "stripe", "card"] as const;

/** Signing tokens are 16 random bytes hex-encoded (32 lowercase hex chars). */
export const SIGN_TOKEN_RE = /^[a-f0-9]{32}$/;

export function isValidSignToken(token: unknown): token is string {
  return typeof token === "string" && SIGN_TOKEN_RE.test(token);
}

export function buildSignUrl(siteUrl: string, token: string): string {
  return `${siteUrl.replace(/\/+$/, "")}/sign/${token}`;
}

export function parseClientIp(forwardedFor: string | null | undefined, realIp?: string | null): string {
  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim();
    if (first) return first;
  }
  if (realIp && realIp.trim()) return realIp.trim();
  return "unknown";
}

export function isSignableStatus(status: string): boolean {
  return status === "sent";
}

export function isCompletedStatus(status: string): boolean {
  return status === "signed" || status === "paid";
}

export interface SignSubmissionInput {
  signer_name?: unknown;
  signer_email?: unknown;
  signer_dob?: unknown;
  agreed?: unknown;
  confirm_18?: unknown;
}

export interface SignSubmissionValue {
  signer_name: string;
  signer_email: string;
  signer_dob: string | null;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DOB_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Age in whole years on `today` (UTC date-only, no time-of-day edge cases). */
export function ageOnDob(dob: string, today: Date = new Date()): number | null {
  if (!DOB_RE.test(dob)) return null;
  const [y, m, d] = dob.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  const nowY = today.getUTCFullYear();
  const nowM = today.getUTCMonth() + 1;
  const nowD = today.getUTCDate();
  let age = nowY - y;
  if (nowM < m || (nowM === m && nowD < d)) age -= 1;
  return age;
}

export function validateSignSubmission(
  docType: SignDocType,
  input: SignSubmissionInput,
  today: Date = new Date()
): { ok: true; value: SignSubmissionValue } | { ok: false; errors: string[] } {
  const errors: string[] = [];
  const name = typeof input.signer_name === "string" ? input.signer_name.replace(/\s+/g, " ").trim() : "";
  const email = typeof input.signer_email === "string" ? input.signer_email.trim().toLowerCase() : "";
  const dobRaw = typeof input.signer_dob === "string" ? input.signer_dob.trim() : "";

  if (name.length < 2) errors.push("Type your full legal name to sign.");
  if (name.length > 120) errors.push("Name is too long.");
  if (!EMAIL_RE.test(email)) errors.push("Enter a valid email address.");
  if (input.agreed !== true) errors.push("You must agree to sign this document electronically.");
  if (docType === "model_release" && input.confirm_18 !== true) {
    errors.push("You must confirm you are 18 or older to sign a model release.");
  }

  let signer_dob: string | null = null;
  if (docType === "model_release") {
    const age = dobRaw ? ageOnDob(dobRaw, today) : null;
    if (age === null) fieldsError(errors, "Enter your date of birth (YYYY-MM-DD).");
    else if (age < 18) fieldsError(errors, "Model releases require the signer to be 18 or older.");
    else signer_dob = dobRaw;
  }

  if (errors.length) return { ok: false, errors };
  return { ok: true, value: { signer_name: name, signer_email: email, signer_dob } };
}

function fieldsError(errors: string[], msg: string) {
  if (!errors.includes(msg)) errors.push(msg);
}

export interface TemplateProject {
  client_name?: string | null;
  client_email?: string | null;
  scope?: string | null;
  shoot_date?: string | null;
  location?: string | null;
  agreed_price_cents?: number | null;
}

function money(cents?: number | null): string {
  if (cents == null) return "[amount]";
  return "$" + (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

function orDash(v?: string | null, fallback = "[to confirm]"): string {
  return v && v.trim() ? v.trim() : fallback;
}

const PAY_LINE = "Payment methods: Venmo, Cash App, PayPal, emailed invoice, Stripe or card. No Zelle.";

export function defaultDocumentTitle(docType: SignDocType): string {
  if (docType === "contract") return "Service Agreement";
  if (docType === "model_release") return "Model Release";
  if (docType === "event_waiver") return "Event Waiver";
  if (docType === "client_intake") return "Client Intake Checklist";
  return "Invoice";
}

/**
 * Starter text for each document type, pre-filled from the project record.
 * Admin can edit freely before submitting for approval. Never includes Zelle.
 */
export function buildDocumentTemplate(docType: SignDocType, project: TemplateProject): { title: string; body: string } {
  const client = orDash(project.client_name, "[client name]");
  const email = orDash(project.client_email, "[client email]");
  const scope = orDash(project.scope, "[scope of work]");
  const date = orDash(project.shoot_date, "[date]");
  const location = orDash(project.location, "[location]");
  const price = money(project.agreed_price_cents);
  const title = defaultDocumentTitle(docType);

  if (docType === "contract") {
    return {
      title: `${title} - ${client}`,
      body: [
        "SERVICE AGREEMENT",
        "WYZ Design LLC (Torree Harris) and " + client + " (" + email + ")",
        "",
        "Scope of work: " + scope,
        "Date: " + date,
        "Location: " + location,
        "Total fee: " + price,
        "",
        "PAYMENT",
        "- A 50% deposit (" + (project.agreed_price_cents ? money(Math.round(project.agreed_price_cents / 2)) : "[50%]") + ") confirms the booking and locks the date.",
        "- The remaining balance is due on the day of the shoot.",
        "- " + PAY_LINE,
        "",
        "DELIVERY",
        "- RAW files are delivered the same day, always.",
        "- The fully edited album is delivered within 72 hours.",
        "- You keep the entire album, plus project files on request.",
        "- Basic edits across the whole album are free. Individual retouches are $5 each.",
        "",
        "RESCHEDULING AND CANCELLATION",
        "- Need to reschedule? Give at least 48 hours notice and the deposit moves to the new date.",
        "- WYZ Design never cancels without rescheduling. If something comes up on our end, we reschedule at no cost to you.",
        "",
        "USAGE RIGHTS",
        "- You receive full usage rights to your delivered images.",
        "- WYZ Design LLC may use selected images for portfolio, website, and social media unless you request otherwise in writing.",
        "",
        "SIGNATURES",
        "- Photographer: Torree Harris, WYZ Design LLC (approved electronically in the WYZ Design admin).",
        "- Client: signed below via the secure link.",
      ].join("\n"),
    };
  }

  if (docType === "model_release") {
    return {
      title: `${title} - ${client}`,
      body: buildModelRelease({
        talentName: client,
        talentEmail: project.client_email,
        shootDate: project.shoot_date,
        location: project.location,
        compensation: project.agreed_price_cents ? `${money(project.agreed_price_cents)} session fee` : null,
      }),
    };
  }

  if (docType === "event_waiver") {
    return {
      title: `${title} - ${client}`,
      body: buildEventWaiver({
        attendeeName: client,
        eventName: project.scope,
        eventDate: project.shoot_date,
      }),
    };
  }

  if (docType === "client_intake") {
    return {
      title: `${title} - ${client}`,
      body: buildAdultContentIntake({
        clientName: client,
        clientEmail: project.client_email,
        notes: project.scope,
      }),
    };
  }

  return {
    title: `${title} - ${client}`,
    body: [
      "INVOICE",
      "From: WYZ Design LLC, Los Angeles, CA",
      "Bill to: " + client + " (" + email + ")",
      "Date: " + new Date().toISOString().slice(0, 10),
      "",
      "Description: " + scope,
      "Amount due: " + price,
      "Due date: [due date]",
      "",
      PAY_LINE,
      "Stripe or card payment links are sent separately on request.",
      "",
      "Thank you for working with WYZ Design LLC.",
    ].join("\n"),
  };
}

/** Simple word wrap for the PDF renderer. */
export function wrapLine(line: string, maxChars = 86): string[] {
  if (line.length <= maxChars) return [line];
  const out: string[] = [];
  let rest = line;
  while (rest.length > maxChars) {
    let cut = rest.lastIndexOf(" ", maxChars);
    if (cut < maxChars * 0.5) cut = maxChars;
    out.push(rest.slice(0, cut).trimEnd());
    rest = rest.slice(cut).trimStart();
  }
  if (rest) out.push(rest);
  return out;
}
