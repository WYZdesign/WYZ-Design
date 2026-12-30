import { NextRequest, NextResponse } from "next/server";
import { getServiceClient } from "@/lib/supabase";
import { Resend } from "resend";
import { sendDiscordAlert } from "@/lib/discord";
import { rateLimit } from "@/lib/rate-limit";

import { validateCsrf } from "@/lib/csrf";
import { getClientIp, hashIp } from "@/lib/api-utils";
import { logger } from "@/lib/logger";
import { requireAdmin } from "@/lib/admin-auth";

const VALID_FORM_TYPES = [
  "contact", "booking", "printing-quote", "custom-plan",
  "model-application", "featured-artist-application", "newsletter",
  "photoshoot-booking", "consultation-booking", "web-design-quote",
];

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/`/g, '&#96;');
}

function formatEntry(data: Record<string, unknown>): string {
  return Object.entries(data)
    .filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== "")
    .map(([k, v]) => `${k.replace(/([A-Z])/g, " $1").replace(/^./, (s) => s.toUpperCase())}: ${v}`)
    .join("\n");
}

const ICS_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const ICS_TIME_RE = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i;

function icsEscape(v: string): string {
  return v.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

function icsDateAdd(date: string, days: number): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10).replace(/-/g, "");
}

/** RFC 5545 VEVENT for a booking that carries a `date` field. Returns null when no valid date. */
function buildIcs(data: Record<string, unknown>, formType: string): string | null {
  const date = String(data.date || "").trim();
  if (!ICS_DATE_RE.test(date)) return null;
  const day = date.replace(/-/g, "");
  const serviceName = String(data.service || data.topic || data.serviceName || formType.replace(/-/g, " "));
  const summary = icsEscape(`WYZ Design - ${serviceName}`);
  const description = icsEscape(`Booked via wyzdesign.com (${formType.replace(/-/g, " ")}). Questions: info@wyzdesign.com`);
  const dtStamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const timeRaw = String(data.time || "").trim();
  const tm = ICS_TIME_RE.exec(timeRaw);

  let dtStart: string;
  let dtEnd: string;
  if (tm) {
    let hour = parseInt(tm[1], 10) % 12;
    if (/pm/i.test(tm[3])) hour += 12;
    const minute = tm[2];
    const start = `${day}T${String(hour).padStart(2, "0")}${minute}00`;
    const endHour = (hour + 1) % 24;
    const end = `${day}T${String(endHour).padStart(2, "0")}${minute}00`;
    dtStart = `DTSTART:${start}`;
    dtEnd = `DTEND:${end}`;
  } else {
    dtStart = `DTSTART;VALUE=DATE:${day}`;
    dtEnd = `DTEND;VALUE=DATE:${icsDateAdd(date, 1)}`;
  }

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//WYZ Design//Booking//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}@wyzdesign.com`,
    `DTSTAMP:${dtStamp}`,
    dtStart,
    dtEnd,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    "URL:https://www.wyzdesign.com",
    "ORGANIZER;CN=WYZ Design:mailto:info@wyzdesign.com",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

async function sendAdminNotification(formType: string, data: Record<string, unknown>) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;
  try {
    const resend = new Resend(apiKey);
    const details = formatEntry(data);
    await resend.emails.send({
      from: "WYZ Design <notifications@wyzdesign.com>",
      to: process.env.ADMIN_EMAIL || "info@wyzdesign.com",
      subject: `New ${formType} Submission`,
      text: `New form submission received:\n\nType: ${formType}\n\n${details}\n\nView all: https://www.wyzdesign.com/admin`,
    });
  } catch (e) { logger.error("forms:sendAdminNotification", e); }
}

async function sendCustomerConfirmation(formType: string, data: Record<string, unknown>) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;
  const email = String(data.email || "");
  if (!email.includes("@")) return;
  const bookingTypes = ["photoshoot-booking", "consultation-booking", "booking", "printing-quote", "contact"];
  if (!bookingTypes.includes(formType)) return;

  const name = escapeHtml(String(data.name || "there"));
  const icsTypes = ["photoshoot-booking", "consultation-booking", "booking"];
  const ics = icsTypes.includes(formType) ? buildIcs(data, formType) : null;
  let subject = "We received your message - WYZ Design";
  let body = `<p>Hi ${name},</p><p>Thanks for reaching out! We've received your ${formType.replace(/-/g, " ")} and will get back to you within 24 hours.</p>`;
  if (formType === "photoshoot-booking") {
    subject = "Photoshoot Booking Confirmed - WYZ Design";
    body = `<p>Hi ${name},</p><p>Your photoshoot is scheduled for <strong>${escapeHtml(String(data.date || ""))}</strong> at <strong>${escapeHtml(String(data.time || ""))}</strong>.</p><p>Duration: ${escapeHtml(String(data.duration || ""))}</p><p>${ics ? "A calendar invite is attached." : "We'll send a reminder 24 hours before."} Questions? Reply to this email.</p>`;
  } else if (formType === "consultation-booking") {
    subject = "Consultation Confirmed - WYZ Design";
    body = `<p>Hi ${name},</p><p>Your free consultation is scheduled for <strong>${escapeHtml(String(data.date || ""))}</strong> at <strong>${escapeHtml(String(data.time || ""))}</strong>.</p><p>Topic: ${escapeHtml(String(data.topic || ""))}</p><p>${ics ? "A calendar invite is attached - add it so you don't miss it." : "We'll reach out with a calendar invite shortly."}</p>`;
  } else if (formType === "booking") {
    const svc = escapeHtml(String(data.service || "service"));
    const opt = data.option ? ` — ${escapeHtml(String(data.option))}` : "";
    const price = data.price ? ` ($${escapeHtml(String(data.price))})` : "";
    subject = `Booking request received: ${svc} - WYZ Design`;
    body = `<p>Hi ${name},</p><p>We received your booking request for <strong>${svc}${opt}</strong>${price}. We'll reply within 24 hours to confirm details.</p>${ics ? "<p>A calendar invite for your requested date is attached.</p>" : ""}`;
  } else if (ics) {
    body += `<p>A calendar invite for your requested date is attached.</p>`;
  }
  try {
    const resend = new Resend(apiKey);
    await resend.emails.send({
      from: "WYZ Design <notifications@wyzdesign.com>",
      to: email,
      subject,
      html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:40px 20px;">${body}<hr style="border:none;border-top:1px solid #e0e0e0;margin:24px 0;"><p style="font-size:14px;color:#757575;">- The WYZ Design Team<br/><a href="https://www.wyzdesign.com" style="color:#DF3131;">wyzdesign.com</a></p></div>`,
      attachments: ics
        ? [{ filename: "wyz-design-booking.ics", content: Buffer.from(ics, "utf-8") }]
        : undefined,
    });
  } catch (e) { logger.error("forms:sendCustomerConfirmation", e); }
}

/**
 * Submits a form with email notifications. Persists to Supabase.
 */
export async function POST(req: NextRequest) {
  if (!validateCsrf(req)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  const ip = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "unknown";
  const { ok } = await rateLimit(`forms:${ip}`, 240, 60_000);
  if (!ok) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }
  try {
    const body = await req.json();
    const { formType, data } = body;

    if (!formType || !data) {
      return NextResponse.json({ error: "formType and data required" }, { status: 400 });
    }

    if (!VALID_FORM_TYPES.includes(formType)) {
      return NextResponse.json({ error: `Invalid formType: ${formType}` }, { status: 400 });
    }

    if (typeof data !== "object" || Array.isArray(data)) {
      return NextResponse.json({ error: "data must be an object" }, { status: 400 });
    }

    const email = String(data.email || "");
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Invalid email format" }, { status: 400 });
    }

    const entries = Object.entries(data as Record<string, unknown>);
    if (entries.length === 0 || entries.length > 50) {
      return NextResponse.json({ error: "Invalid number of form fields" }, { status: 400 });
    }

    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const rawIp = getClientIp(req);
    const submittedAt = new Date().toISOString();

    // Persist to Supabase (best-effort - don't block on failure)
    const supabase = getServiceClient();
    try {
      const { error } = await supabase.from("form_submissions").insert({
        id, form_type: formType, data, submitted_at: submittedAt, ip: hashIp(rawIp),
      });
      if (error) logger.error("Supabase insert error:", error.message);
    } catch { /* best-effort */ }

    // Fire notifications in parallel
    sendAdminNotification(formType, data).catch(() => {});
    sendCustomerConfirmation(formType, data).catch(() => {});
    sendDiscordAlert(`New ${formType} Submission`, data as Record<string, string>).catch(() => {});

    return NextResponse.json({ success: true, id }, {
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  } catch (e: unknown) {
    return NextResponse.json({ error: "Failed to submit form" }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}

/**
 * Retrieves form submissions from Supabase.
 */
export async function GET(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (!admin.ok) return admin.response;

    const formType = req.nextUrl.searchParams.get("formType");
    const supabase = getServiceClient();
    let query = supabase.from("form_submissions").select("*").order("submitted_at", { ascending: false }).limit(100);
    if (formType) query = query.eq("form_type", formType);
    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ submissions: [], error: "Failed to load submissions" }, { status: 500 });
    }
    return NextResponse.json(data || []);
  } catch (e: unknown) {
    return NextResponse.json({ error: "Failed to load submissions", submissions: [] }, { status: 500 });
  }
}
