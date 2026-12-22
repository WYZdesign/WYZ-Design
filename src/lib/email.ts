import { logger } from "@/lib/logger";

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function subjectLine(str: string): string {
  return str.replace(/[\r\n]+/g, " ").replace(/\s+/g, " ").trim();
}

const RESEND_API_KEY = process.env.RESEND_API_KEY;
const FROM_EMAIL = "WYZ Design <orders@wyzdesign.com>";

interface BookingConfirmation {
  email: string;
  customerName?: string;
  serviceType: string;
  serviceName: string;
  amount: number;
  orderId?: string;
}

interface BookingConfirmationWhatsNext {
  email: string;
  customerName?: string;
  serviceType: string;
  serviceName: string;
}

/**
 * Generic Resend sender. Returns false (never throws) when the key is missing
 * or the API rejects the message, so callers can treat false as "not sent".
 * Exported for Spec 22's delivery-outreach sender.
 */
export interface SendEmailOptions {
  attachments?: { filename: string; content: string }[];
  replyTo?: string;
}

export async function sendEmail(to: string, subject: string, html: string, options?: SendEmailOptions): Promise<boolean> {
  if (!RESEND_API_KEY) {
    logger.warn("email:send", `RESEND_API_KEY not set, skipping email to ${to}`);
    return false;
  }

  try {
    const payload: Record<string, unknown> = {
      from: FROM_EMAIL,
      to: [to],
      subject,
      html,
    };
    if (options?.attachments?.length) payload.attachments = options.attachments;
    if (options?.replyTo) payload.reply_to = options.replyTo;
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const body = await res.text();
      logger.error("email:send", `Resend error ${res.status}: ${body}`);
      return false;
    }

    return true;
  } catch (e) {
    logger.error("email:send", (e as Error).message);
    return false;
  }
}

export async function sendBookingConfirmation(data: BookingConfirmation): Promise<boolean> {
  const { email, customerName, serviceName, amount, orderId } = data;
  const name = escapeHtml(customerName || "there");
  const safeServiceName = escapeHtml(serviceName);

  const subject = `Your WYZ Design ${subjectLine(serviceName)} is confirmed`;
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
</head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:Georgia,serif">
  <div style="max-width:600px;margin:40px auto;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.08)">
    <div style="background:#111;padding:32px 40px;text-align:center">
      <p style="color:#DF3131;font-size:11px;font-weight:700;letter-spacing:0.3em;text-transform:uppercase;margin:0 0 8px">WYZ Design</p>
      <h1 style="color:#fff;font-size:24px;font-weight:900;margin:0;letter-spacing:0.05em;text-transform:uppercase">Order Confirmed</h1>
    </div>
    <div style="padding:40px">
      <p style="font-size:16px;color:#333;line-height:1.6;margin:0 0 24px">
        Hey ${name},
      </p>
      <p style="font-size:16px;color:#333;line-height:1.6;margin:0 0 24px">
        Your <strong>${safeServiceName}</strong> is confirmed. We received your payment of <strong>$${amount.toFixed(2)}</strong>${orderId ? ` (Order #${escapeHtml(orderId)})` : ""}.
      </p>
      <div style="background:#f9f9f9;border-left:4px solid #DF3131;padding:16px 20px;margin:24px 0;border-radius:0 4px 4px 0">
        <p style="font-size:14px;color:#333;margin:0;line-height:1.6">
          <strong>What's next?</strong><br>
          We'll reach out within 24 hours to confirm your session details, answer any questions, and get you ready to shoot.
        </p>
      </div>
      <p style="font-size:14px;color:#666;line-height:1.6;margin:0 0 24px">
        Need to reach us sooner? Reply to this email or text/call us directly.
      </p>
      <p style="font-size:14px;color:#666;line-height:1.6;margin:0">
        | WYZ Design<br>
        <a href="mailto:info@wyzdesign.com" style="color:#DF3131">info@wyzdesign.com</a>
      </p>
    </div>
    <div style="background:#f0f0f0;padding:20px 40px;text-align:center">
      <p style="font-size:11px;color:#757575;margin:0">
        © ${new Date().getFullYear()} WYZ Design LLC · Los Angeles, CA · 
        <a href="https://www.wyzdesign.com/legal/privacy" style="color:#757575">Privacy</a>
      </p>
    </div>
  </div>
</body>
</html>
  `.trim();

  return await sendEmail(email, subject, html);
}

export async function sendBookingWhatsNext(data: BookingConfirmationWhatsNext): Promise<boolean> {
  const { email, customerName, serviceName } = data;
  const name = escapeHtml(customerName || "there");
  const safeServiceName = escapeHtml(serviceName);

  const subject = `Getting ready for your ${subjectLine(serviceName)} at WYZ Design`;
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
</head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:Georgia,serif">
  <div style="max-width:600px;margin:40px auto;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.08)">
    <div style="background:#111;padding:32px 40px;text-align:center">
      <p style="color:#DF3131;font-size:11px;font-weight:700;letter-spacing:0.3em;text-transform:uppercase;margin:0 0 8px">WYZ Design</p>
      <h1 style="color:#fff;font-size:24px;font-weight:900;margin:0;letter-spacing:0.05em;text-transform:uppercase">What to Expect</h1>
    </div>
    <div style="padding:40px">
      <p style="font-size:16px;color:#333;line-height:1.6;margin:0 0 24px">
        Hey ${name},
      </p>
      <p style="font-size:16px;color:#333;line-height:1.6;margin:0 0 24px">
        Your <strong>${safeServiceName}</strong> is coming up. Here's how to get the most out of it:
      </p>
      <div style="margin:24px 0">
        <div style="margin:16px 0;padding:16px;background:#f9f9f9;border-radius:6px">
          <p style="font-size:14px;color:#333;margin:0 0 8px"><strong>Quick tip:</strong></p>
          <p style="font-size:14px;color:#666;margin:0">The best shots come from clients who come ready to have fun. We handle the rest.</p>
        </div>
      </div>
      <p style="font-size:14px;color:#666;line-height:1.6;margin:0 0 24px">
        Questions? Just reply to this email. We're here before, during, and after.
      </p>
      <p style="font-size:14px;color:#666;line-height:1.6;margin:0">
        | WYZ Design<br>
        <a href="mailto:info@wyzdesign.com" style="color:#DF3131">info@wyzdesign.com</a>
      </p>
    </div>
    <div style="background:#f0f0f0;padding:20px 40px;text-align:center">
      <p style="font-size:11px;color:#757575;margin:0">
        © ${new Date().getFullYear()} WYZ Design LLC · Los Angeles, CA · 
        <a href="https://www.wyzdesign.com/legal/privacy" style="color:#757575">Privacy</a>
      </p>
    </div>
  </div>
</body>
</html>
  `.trim();

  return await sendEmail(email, subject, html);
}

export async function sendBookingDelivered(data: { email: string; customerName?: string; serviceName: string; deliveryNotes?: string }): Promise<boolean> {
  const { email, customerName, serviceName, deliveryNotes } = data;
  const name = escapeHtml(customerName || "there");
  const safeServiceName = escapeHtml(serviceName);
  const safeDeliveryNotes = deliveryNotes ? escapeHtml(deliveryNotes) : "";

  const subject = `Your ${subjectLine(serviceName)} from WYZ Design is ready`;
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
</head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:Georgia,serif">
  <div style="max-width:600px;margin:40px auto;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.08)">
    <div style="background:#111;padding:32px 40px;text-align:center">
      <p style="color:#DF3131;font-size:11px;font-weight:700;letter-spacing:0.3em;text-transform:uppercase;margin:0 0 8px">WYZ Design</p>
      <h1 style="color:#fff;font-size:24px;font-weight:900;margin:0;letter-spacing:0.05em;text-transform:uppercase">Work Delivered</h1>
    </div>
    <div style="padding:40px">
      <p style="font-size:16px;color:#333;line-height:1.6;margin:0 0 24px">
        Hey ${name},
      </p>
      <p style="font-size:16px;color:#333;line-height:1.6;margin:0 0 24px">
        Your <strong>${safeServiceName}</strong> is ready. Log in to your account to view and download your files.
      </p>
      ${safeDeliveryNotes ? `<div style="background:#f9f9f9;border-left:4px solid #C9A227;padding:16px 20px;margin:24px 0;border-radius:0 4px 4px 0"><p style="font-size:14px;color:#333;margin:0"><strong>Notes from us:</strong> ${safeDeliveryNotes}</p></div>` : ""}
      <a href="https://www.wyzdesign.com/account/my-account" style="display:inline-block;background:#DF3131;color:#fff;font-size:14px;font-weight:700;letter-spacing:0.08em;text-decoration:none;padding:14px 28px;border-radius:4px;margin:24px 0">
        View My Files
      </a>
      <p style="font-size:14px;color:#666;line-height:1.6;margin:24px 0 0">
        Need revisions? Let us know within 7 days and we'll make it right.
      </p>
      <p style="font-size:14px;color:#666;line-height:1.6;margin:24px 0 0">
        | WYZ Design<br>
        <a href="mailto:info@wyzdesign.com" style="color:#DF3131">info@wyzdesign.com</a>
      </p>
    </div>
    <div style="background:#f0f0f0;padding:20px 40px;text-align:center">
      <p style="font-size:11px;color:#757575;margin:0">
        © ${new Date().getFullYear()} WYZ Design LLC · Los Angeles, CA · 
        <a href="https://www.wyzdesign.com/legal/privacy" style="color:#757575">Privacy</a>
      </p>
    </div>
  </div>
</body>
</html>
  `.trim();

  return await sendEmail(email, subject, html);
}


interface GiftCardEmail {
  email: string;
  code: string;
  amount: number;
  expiresAt: string;
}

const DOC_LABELS: Record<string, string> = {
  contract: "contract",
  model_release: "model release",
  invoice: "invoice",
  event_waiver: "event waiver",
  client_intake: "client intake checklist",
};

/** Sends a client the secure signing link once an admin has approved + sent the document. */
export async function sendDocumentForSignature(data: {
  to: string;
  clientName?: string | null;
  docTitle: string;
  docType: string;
  signUrl: string;
}): Promise<boolean> {
  const name = escapeHtml(data.clientName || "there");
  const title = escapeHtml(data.docTitle);
  const label = escapeHtml(DOC_LABELS[data.docType] || "document");
  const url = escapeHtml(data.signUrl);
  const subject = `Please sign your WYZ Design ${subjectLine(DOC_LABELS[data.docType] || "document")}: ${subjectLine(data.docTitle)}`;
  const html = `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:Helvetica,Arial,sans-serif">
  <div style="max-width:600px;margin:40px auto;background:#fff;border-radius:8px;overflow:hidden">
    <div style="background:#111;padding:28px 36px;text-align:center">
      <p style="color:#DF3131;font-size:11px;font-weight:700;letter-spacing:0.3em;text-transform:uppercase;margin:0 0 8px">WYZ Design</p>
      <h1 style="color:#fff;font-size:22px;font-weight:900;margin:0;letter-spacing:0.05em;text-transform:uppercase">Ready to Sign</h1>
    </div>
    <div style="padding:32px 36px">
      <p style="font-size:15px;color:#333;line-height:1.6;margin:0 0 16px">Hey ${name},</p>
      <p style="font-size:15px;color:#333;line-height:1.6;margin:0 0 16px">
        Your ${label} <strong>${title}</strong> is ready. Open the secure link below, review it, and type your full legal name to sign.
      </p>
      <p style="text-align:center;margin:24px 0">
        <a href="${url}" style="display:inline-block;background:#DF3131;color:#fff;text-decoration:none;padding:14px 26px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;font-size:13px">Review and Sign</a>
      </p>
      <p style="font-size:12px;color:#777;line-height:1.6;margin:0 0 16px;word-break:break-all">Or paste this link: ${url}</p>
      <p style="font-size:14px;color:#666;line-height:1.6;margin:0">Questions? Just reply to this email or text (213) 399-9610.</p>
    </div>
    <div style="background:#f0f0f0;padding:18px 36px;text-align:center">
      <p style="font-size:11px;color:#757575;margin:0">WYZ Design LLC, Los Angeles, CA, info@wyzdesign.com</p>
    </div>
  </div>
</body>
</html>`.trim();
  return sendEmail(data.to, subject, html, { replyTo: "info@wyzdesign.com" });
}

/** Sends the signed PDF copy to the client and returns whether Resend accepted it. */
export async function sendSignedCopy(data: {
  to: string;
  clientName?: string | null;
  docTitle: string;
  docType: string;
  pdf: Buffer;
}): Promise<boolean> {
  const name = escapeHtml(data.clientName || "there");
  const title = escapeHtml(data.docTitle);
  const label = escapeHtml(DOC_LABELS[data.docType] || "document");
  const html = `
    <div style="font-family:Helvetica,Arial,sans-serif;max-width:560px;margin:0 auto;color:#333">
      <h1 style="font-size:20px;letter-spacing:0.05em;text-transform:uppercase">Signed copy: ${title}</h1>
      <p>Hey ${name},</p>
      <p>Thanks. Your signed ${label} is attached as a PDF for your records.</p>
      <p style="color:#777;font-size:13px">WYZ Design LLC &middot; info@wyzdesign.com &middot; (213) 399-9610</p>
    </div>`;
  return sendEmail(data.to, `Signed copy: ${subjectLine(data.docTitle)}`, html, {
    attachments: [{ filename: "wyz-design-signed-document.pdf", content: data.pdf.toString("base64") }],
    replyTo: "info@wyzdesign.com",
  });
}

/** Alerts the admin that a client just signed or submitted payment on a document. */
export async function sendSignedAdminAlert(data: {
  to: string;
  clientName?: string | null;
  signerName: string;
  signerEmail: string;
  docTitle: string;
  docType: string;
  projectId?: string | null;
}): Promise<boolean> {
  const html = `
    <div style="font-family:Helvetica,Arial,sans-serif;max-width:560px;margin:0 auto;color:#333">
      <h1 style="font-size:18px;letter-spacing:0.05em;text-transform:uppercase">Signature received</h1>
      <p><strong>${escapeHtml(data.docTitle)}</strong> (${escapeHtml(DOC_LABELS[data.docType] || "document")}) was signed by ${escapeHtml(data.signerName)} &lt;${escapeHtml(data.signerEmail)}&gt;.</p>
      <p>Client: ${escapeHtml(data.clientName || "n/a")}${data.projectId ? ` &middot; Project: ${escapeHtml(data.projectId)}` : ""}</p>
      <p>View it in the admin: <a href="https://www.wyzdesign.com/admin">wyzdesign.com/admin</a> (Projects tab).</p>
    </div>`;
  return sendEmail(data.to, `Signed: ${subjectLine(data.docTitle)}`, html);
}

/** Sends the private vault access link once an admin has confirmed payment. */
export async function sendVaultAccessEmail(data: {
  to: string;
  clientName?: string | null;
  dropTitle: string;
  accessUrl: string;
  paymentNote?: string | null;
}): Promise<boolean> {
  const name = escapeHtml(data.clientName || "there");
  const title = escapeHtml(data.dropTitle);
  const url = escapeHtml(data.accessUrl);
  const html = `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:Helvetica,Arial,sans-serif">
  <div style="max-width:600px;margin:40px auto;background:#fff;border-radius:8px;overflow:hidden">
    <div style="background:#111;padding:28px 36px;text-align:center">
      <p style="color:#DF3131;font-size:11px;font-weight:700;letter-spacing:0.3em;text-transform:uppercase;margin:0 0 8px">WYZ Design</p>
      <h1 style="color:#fff;font-size:22px;font-weight:900;margin:0;letter-spacing:0.05em;text-transform:uppercase">Access Confirmed</h1>
    </div>
    <div style="padding:32px 36px">
      <p style="font-size:15px;color:#333;line-height:1.6;margin:0 0 16px">Hey ${name},</p>
      <p style="font-size:15px;color:#333;line-height:1.6;margin:0 0 16px">
        Your payment for <strong>${title}</strong> is confirmed. Open your private access page below (18+ verification required) to get your delivery link.
      </p>
      <p style="text-align:center;margin:24px 0">
        <a href="${url}" style="display:inline-block;background:#DF3131;color:#fff;text-decoration:none;padding:14px 26px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;font-size:13px">Open Private Access</a>
      </p>
      <p style="font-size:12px;color:#777;line-height:1.6;margin:0 0 16px;word-break:break-all">Or paste this link: ${url}</p>
      ${data.paymentNote ? `<p style="font-size:13px;color:#555;line-height:1.6;margin:0 0 16px">${escapeHtml(data.paymentNote)}</p>` : ""}
      <p style="font-size:12px;color:#777;line-height:1.6;margin:0">Please keep this link private. Questions? Reply to this email or text (213) 399-9610.</p>
    </div>
    <div style="background:#f0f0f0;padding:18px 36px;text-align:center">
      <p style="font-size:11px;color:#757575;margin:0">WYZ Design LLC, Los Angeles, CA, info@wyzdesign.com</p>
    </div>
  </div>
</body>
</html>`.trim();
  return sendEmail(data.to, `Access confirmed: ${subjectLine(data.dropTitle)}`, html, { replyTo: "info@wyzdesign.com" });
}

/** Sends the gift-card code to the buyer. Called only after Stripe confirms payment. */
export async function sendGiftCardEmail(data: GiftCardEmail): Promise<boolean> {
  const when = new Date(data.expiresAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  const html = `
    <div style="font-family:Helvetica,Arial,sans-serif;max-width:560px;margin:0 auto;color:#333">
      <h1 style="font-size:22px;letter-spacing:0.05em;text-transform:uppercase">Your WYZ Design gift card</h1>
      <p>Thanks for your purchase. Here is your gift card code for <strong>$${data.amount.toFixed(2)}</strong>:</p>
      <p style="font-size:24px;font-weight:bold;letter-spacing:2px;background:#f5f5f5;padding:16px;text-align:center;border-radius:6px">${escapeHtml(data.code)}</p>
      <p>Apply it at checkout on any service or merch order. Valid for 24 months, through <strong>${when}</strong>.</p>
      <p style="color:#777;font-size:13px">WYZ Design LLC &middot; info@wyzdesign.com</p>
    </div>`;
  return sendEmail(data.email, "Your WYZ Design gift card", html);
}
