/**
 * Adult-content delivery vault scaffolding (double-gated).
 *
 * Stage 1: 18+ age confirmation on /vault (AgeGateModal + useNsfwSession).
 * Stage 2: payment/subscriber gate with manual admin confirmation. Payment rails
 * stay flexible (Venmo, Cash App, PayPal, CCBill/SegPay/Verotel, crypto, cash);
 * the actual delivery link can point to a partitioned Google Drive folder,
 * local delivery, or any private link, so nothing explicit is stored on
 * wyzdesign.com hosting.
 */

export type VaultPaymentRail =
  | "venmo"
  | "cashapp"
  | "paypal"
  | "ccbill"
  | "segpay"
  | "verotel"
  | "crypto"
  | "cash";

export const VAULT_PAYMENT_RAILS: { id: VaultPaymentRail; label: string }[] = [
  { id: "venmo", label: "Venmo" },
  { id: "cashapp", label: "Cash App" },
  { id: "paypal", label: "PayPal" },
  { id: "ccbill", label: "CCBill" },
  { id: "segpay", label: "SegPay" },
  { id: "verotel", label: "Verotel" },
  { id: "crypto", label: "Crypto" },
  { id: "cash", label: "Cash in person" },
];

export const VAULT_PAYMENT_RAIL_IDS = VAULT_PAYMENT_RAILS.map((r) => r.id);

export type VaultDrop = {
  id: string;
  title: string;
  description: string;
  price_cents: number | null;
  payment_note: string | null;
  delivery_url?: string | null;
  status: "draft" | "active" | "archived";
  created_at?: string;
  updated_at?: string;
};

export type VaultRequest = {
  id: string;
  drop_id: string;
  client_name: string;
  client_email: string;
  payment_method: VaultPaymentRail | string;
  note: string | null;
  status: "pending" | "confirmed" | "declined" | "fulfilled";
  access_token?: string | null;
  created_at?: string;
  confirmed_at?: string | null;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const VAULT_TOKEN_RE = /^[a-f0-9]{32}$/;

export function isValidVaultToken(token: unknown): token is string {
  return typeof token === "string" && VAULT_TOKEN_RE.test(token);
}

export function buildVaultAccessUrl(siteUrl: string, token: string): string {
  return `${siteUrl.replace(/\/+$/, "")}/vault/access/${token}`;
}

export function vaultPaymentLabel(id: string): string {
  return VAULT_PAYMENT_RAILS.find((r) => r.id === id)?.label || id;
}

export interface VaultRequestInput {
  drop_id?: unknown;
  client_name?: unknown;
  client_email?: unknown;
  payment_method?: unknown;
  note?: unknown;
}

export function validateVaultRequest(
  input: VaultRequestInput
): { ok: true; value: { drop_id: string; client_name: string; client_email: string; payment_method: VaultPaymentRail; note: string | null } } | { ok: false; errors: string[] } {
  const errors: string[] = [];
  const drop_id = typeof input.drop_id === "string" ? input.drop_id.trim() : "";
  const client_name = typeof input.client_name === "string" ? input.client_name.replace(/\s+/g, " ").trim() : "";
  const client_email = typeof input.client_email === "string" ? input.client_email.trim().toLowerCase() : "";
  const payment_method = typeof input.payment_method === "string" ? input.payment_method.trim().toLowerCase() : "";
  const note = typeof input.note === "string" && input.note.trim() ? input.note.trim().slice(0, 1000) : null;

  if (!drop_id) errors.push("Choose a collection.");
  if (client_name.length < 2) errors.push("Enter your name.");
  if (client_name.length > 120) errors.push("Name is too long.");
  if (!EMAIL_RE.test(client_email)) errors.push("Enter a valid email address.");
  if (!VAULT_PAYMENT_RAIL_IDS.includes(payment_method as VaultPaymentRail)) errors.push("Choose a payment method.");
  if (errors.length) return { ok: false, errors };
  return {
    ok: true,
    value: { drop_id, client_name, client_email, payment_method: payment_method as VaultPaymentRail, note },
  };
}

export function validateVaultDropInput(input: {
  title?: unknown;
  description?: unknown;
  price_cents?: unknown;
  payment_note?: unknown;
  delivery_url?: unknown;
  status?: unknown;
}): { ok: true; value: { title: string; description: string; price_cents: number | null; payment_note: string | null; delivery_url: string | null; status: "draft" | "active" | "archived" } } | { ok: false; errors: string[] } {
  const errors: string[] = [];
  const title = typeof input.title === "string" ? input.title.trim() : "";
  if (title.length < 2) errors.push("title required");
  const description = typeof input.description === "string" ? input.description.trim() : "";
  let price_cents: number | null = null;
  if (input.price_cents !== undefined && input.price_cents !== null && input.price_cents !== "") {
    const n = Number(input.price_cents);
    if (!Number.isFinite(n) || n < 0) errors.push("price_cents must be a non-negative number");
    else price_cents = Math.round(n);
  }
  const payment_note = typeof input.payment_note === "string" && input.payment_note.trim() ? input.payment_note.trim().slice(0, 2000) : null;
  const delivery_url = typeof input.delivery_url === "string" && input.delivery_url.trim() ? input.delivery_url.trim().slice(0, 2000) : null;
  if (delivery_url && !/^https?:\/\//i.test(delivery_url)) errors.push("delivery_url must be a link starting with http:// or https:// (e.g. a Google Drive folder link)");
  const statusRaw = typeof input.status === "string" ? input.status : "draft";
  if (!["draft", "active", "archived"].includes(statusRaw)) errors.push("invalid status");
  if (errors.length) return { ok: false, errors };
  return {
    ok: true,
    value: { title, description, price_cents, payment_note, delivery_url, status: statusRaw as "draft" | "active" | "archived" },
  };
}

export function formatVaultPrice(cents: number | null | undefined): string {
  if (cents == null) return "Contact for pricing";
  return "$" + (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}
