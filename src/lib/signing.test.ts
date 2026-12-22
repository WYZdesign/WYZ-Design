import { describe, it, expect } from "vitest";
import {
  isValidSignToken,
  buildSignUrl,
  parseClientIp,
  isSignableStatus,
  isCompletedStatus,
  ageOnDob,
  validateSignSubmission,
  buildDocumentTemplate,
  defaultDocumentTitle,
  isSignableDocType,
  SIGN_DOC_TYPES,
  wrapLine,
} from "@/lib/signing";
import { buildModelRelease, buildEventWaiver, buildAdultContentIntake } from "@/lib/contracts";
import { buildSignedDocumentPdf } from "@/lib/sign-pdf";

const TOKEN = "a".repeat(32);

describe("signing token + url helpers", () => {
  it("accepts 32 lowercase hex chars and rejects anything else", () => {
    expect(isValidSignToken(TOKEN)).toBe(true);
    expect(isValidSignToken("A".repeat(32))).toBe(false);
    expect(isValidSignToken("a".repeat(31))).toBe(false);
    expect(isValidSignToken("../../etc/passwd")).toBe(false);
    expect(isValidSignToken(null)).toBe(false);
  });

  it("builds sign urls without double slashes", () => {
    expect(buildSignUrl("https://www.wyzdesign.com", TOKEN)).toBe(`https://www.wyzdesign.com/sign/${TOKEN}`);
    expect(buildSignUrl("https://www.wyzdesign.com/", TOKEN)).toBe(`https://www.wyzdesign.com/sign/${TOKEN}`);
  });

  it("parses client ip from forwarded headers", () => {
    expect(parseClientIp("1.2.3.4, 5.6.7.8")).toBe("1.2.3.4");
    expect(parseClientIp(null, "9.9.9.9")).toBe("9.9.9.9");
    expect(parseClientIp(null, null)).toBe("unknown");
  });

  it("only treats sent as signable and signed/paid as completed", () => {
    expect(isSignableStatus("sent")).toBe(true);
    expect(isSignableStatus("approved")).toBe(false);
    expect(isSignableStatus("draft")).toBe(false);
    expect(isCompletedStatus("signed")).toBe(true);
    expect(isCompletedStatus("paid")).toBe(true);
    expect(isCompletedStatus("void")).toBe(false);
  });
});

describe("age + sign submission validation", () => {
  it("computes age with birthday edge cases", () => {
    const today = new Date(Date.UTC(2026, 11, 22));
    expect(ageOnDob("2008-12-22", today)).toBe(18);
    expect(ageOnDob("2008-12-23", today)).toBe(17);
    expect(ageOnDob("not-a-date", today)).toBeNull();
    expect(ageOnDob("2001-02-30", today)).toBeNull();
  });

  it("validates a contract signature", () => {
    const res = validateSignSubmission("contract", {
      signer_name: "  Jane   Doe ",
      signer_email: "Jane@Example.com",
      agreed: true,
    });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value.signer_name).toBe("Jane Doe");
      expect(res.value.signer_email).toBe("jane@example.com");
      expect(res.value.signer_dob).toBeNull();
    }
  });

  it("rejects missing agreement, short names, and bad emails", () => {
    const res = validateSignSubmission("invoice", { signer_name: "J", signer_email: "nope", agreed: false });
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.errors.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("requires 18+ confirmation and adult DOB on model releases", () => {
    const today = new Date(Date.UTC(2026, 11, 22));
    const minor = validateSignSubmission(
      "model_release",
      { signer_name: "Sam Minor", signer_email: "sam@example.com", signer_dob: "2010-01-01", agreed: true, confirm_18: true },
      today
    );
    expect(minor.ok).toBe(false);

    const noConfirm = validateSignSubmission(
      "model_release",
      { signer_name: "Sam Adult", signer_email: "sam@example.com", signer_dob: "1995-05-05", agreed: true, confirm_18: false },
      today
    );
    expect(noConfirm.ok).toBe(false);

    const ok = validateSignSubmission(
      "model_release",
      { signer_name: "Sam Adult", signer_email: "sam@example.com", signer_dob: "1995-05-05", agreed: true, confirm_18: true },
      today
    );
    expect(ok.ok).toBe(true);
    if (ok.ok) expect(ok.value.signer_dob).toBe("1995-05-05");
  });
});

describe("document templates", () => {
  const project = {
    client_name: "Vernon Avenue Records",
    client_email: "john@var.example",
    scope: "Website and photo package",
    shoot_date: "2027-01-10",
    location: "DTLA",
    agreed_price_cents: 120000,
  };

  it("titles each doc type", () => {
    expect(defaultDocumentTitle("contract")).toBe("Service Agreement");
    expect(defaultDocumentTitle("model_release")).toBe("Model Release");
    expect(defaultDocumentTitle("invoice")).toBe("Invoice");
    expect(defaultDocumentTitle("event_waiver")).toBe("Event Waiver");
    expect(defaultDocumentTitle("client_intake")).toBe("Client Intake Checklist");
    expect(SIGN_DOC_TYPES).toEqual(expect.arrayContaining(["event_waiver", "client_intake"]));
    expect(isSignableDocType("event_waiver")).toBe(true);
    expect(isSignableDocType("client_intake")).toBe(false);
  });

  it("fills contract details and never mentions Zelle as accepted", () => {
    const t = buildDocumentTemplate("contract", project);
    expect(t.title).toContain("Vernon Avenue Records");
    expect(t.body).toContain("WYZ Design LLC");
    expect(t.body).toContain("Website and photo package");
    expect(t.body).toContain("$1,200");
    expect(t.body).toContain("$600");
    expect(t.body).toContain("same day");
    expect(t.body).toContain("72 hours");
    expect(t.body).toContain("$5 each");
    expect(t.body).toContain("No Zelle");
    expect(t.body).not.toMatch(/via Zelle|accept Zelle/i);
  });

  it("includes release confirmation, usage scope, and model release fields", () => {
    const t = buildDocumentTemplate("model_release", project);
    expect(t.body).toContain("MODEL RELEASE");
    expect(t.body).toContain("Shoot date: Sunday, January 10, 2027");
    expect(t.body).toContain("18 years or older");
    expect(t.body).toContain("No resale");
    expect(t.body).toContain("Images may NOT be used for explicit/adult content distribution");
    expect(t.body).toContain("$1,200 session fee");
  });

  it("builds the FD event attendee waiver template", () => {
    const t = buildDocumentTemplate("event_waiver", project);
    expect(t.title).toBe("Event Waiver - Vernon Avenue Records");
    expect(t.body).toContain("FD EVENT PARTICIPATION ACKNOWLEDGMENT");
    expect(t.body).toContain("at my own risk in a working studio space");
    expect(t.body).toContain("non-refundable within 48 hours");
    expect(t.body).not.toMatch(/Zelle/);
  });

  it("builds the internal adult-content client intake checklist", () => {
    const t = buildDocumentTemplate("client_intake", project);
    expect(t.title).toBe("Client Intake Checklist - Vernon Avenue Records");
    expect(t.body).toContain("INTERNAL USE ONLY");
    expect(t.body).toContain("QUICK-SCORE CHECKLIST");
    expect(t.body).toContain("HARD STOP");
    expect(t.body).toContain("john@var.example");
  });

  it("lets an event waiver be signed without DOB/18+ fields", () => {
    const res = validateSignSubmission("event_waiver", {
      signer_name: "Event Guest",
      signer_email: "guest@example.com",
      agreed: true,
    });
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.value.signer_dob).toBeNull();
  });

  it("supports private-only and custom usage limits in the model release builder", () => {
    const body = buildModelRelease({
      talentName: "Jane Doe",
      shootDate: "2027-02-01",
      privateOnly: true,
      otherRestriction: "No crop above the waist",
    });
    expect(body).toContain("[x] Images may be used ONLY in a private/client-facing context");
    expect(body).toContain("[ ] Images may be used on WYZ Design's public portfolio/socials");
    expect(body).toContain("[x] Other restriction: No crop above the waist");
  });

  it("builders handle missing optional fields with fallbacks", () => {
    expect(buildEventWaiver({}).toLowerCase()).toContain("fd photo studio event");
    expect(buildAdultContentIntake({})).toContain("[client name]");
  });

  it("includes invoice payment methods without Zelle", () => {
    const t = buildDocumentTemplate("invoice", project);
    expect(t.body).toContain("$1,200");
    expect(t.body).toContain("Venmo");
    expect(t.body).toContain("No Zelle");
  });

  it("wraps long lines without dropping text", () => {
    const wrapped = wrapLine("word ".repeat(40).trim(), 30);
    expect(wrapped.length).toBeGreaterThan(1);
    expect(wrapped.join(" ").replace(/\s+/g, " ")).toBe("word ".repeat(40).trim());
    wrapped.forEach((l) => expect(l.length).toBeLessThanOrEqual(30));
  });
});

describe("signed PDF", () => {
  it("builds a valid multi-page PDF containing the signature record", () => {
    const pdf = buildSignedDocumentPdf({
      docTitle: "Model Release - Jane Doe",
      docType: "model_release",
      body: Array.from({ length: 80 }, (_, i) => `Paragraph line ${i + 1}`).join("\n"),
      signerName: "Jane (Doe)",
      signerEmail: "jane@example.com",
      signerIp: "1.2.3.4",
      signedAt: "2026-12-22T17:00:00.000Z",
      signerDob: "1995-05-05",
      approvedAt: "2026-12-22T16:00:00.000Z",
    });
    const text = pdf.toString("latin1");
    expect(text.startsWith("%PDF-1.4")).toBe(true);
    expect(text.trim().endsWith("%%EOF")).toBe(true);
    expect(text).toContain("Jane \\(Doe\\)");
    expect(text).toContain("Signer IP: 1.2.3.4");
    expect(text).toContain("Date of birth: 1995-05-05");
    expect(text).toContain("/Count 2");
  });
});
