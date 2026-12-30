import Stripe from "stripe";
import { createHmac, randomUUID } from "crypto";
import { getSiteUrl } from "@/lib/site-url";
import { SHIPPING_OPTIONS, shippingCentsFor, type CartLine } from "@/lib/merch";

let _stripe: Stripe | null = null;

export function getStripe(): Stripe {
  if (!_stripe) {
    const key = process.env.STRIPE_SECRET_KEY || "";
    _stripe = new Stripe(key, { apiVersion: "2025-03-31.basil" as any });
  }
  return _stripe;
}

export const SUBSCRIPTION_PRICES: Record<string, { priceId: string; name: string }> = {
  starter: { priceId: process.env.STRIPE_STARTER_PRICE_ID || "", name: "Starter Pack" },
  business: { priceId: process.env.STRIPE_BUSINESS_PRICE_ID || "", name: "Business Boost" },
  pro: { priceId: process.env.STRIPE_PRO_PRICE_ID || "", name: "Pro Plus" },
  ultimate: { priceId: process.env.STRIPE_ULTIMATE_PRICE_ID || "", name: "Ultimate Suite" },
  spark: { priceId: process.env.STRIPE_MUSE_SPARK_PRICE_ID || process.env.STRIPE_STARTER_PRICE_ID || "", name: "Spark" },
  muse: { priceId: process.env.STRIPE_MUSE_MUSE_PRICE_ID || process.env.STRIPE_PRO_PRICE_ID || "", name: "Muse" },
  sovereign: { priceId: process.env.STRIPE_MUSE_SOVEREIGN_PRICE_ID || process.env.STRIPE_ULTIMATE_PRICE_ID || "", name: "Sovereign" },
};

export function isValidPlan(plan: string): boolean {
  const cfg = SUBSCRIPTION_PRICES[plan];
  return !!(cfg && cfg.priceId);
}

function generateIdempotencyKey(prefix: string, id: string): string {
  // Unique per checkout attempt: avoids two different buyers (or two gifts to
  // different recipients) in the same minute colliding on one Stripe session.
  return createHmac("sha256", process.env.STRIPE_SECRET_KEY || "")
    .update(`${prefix}:${id}:${Date.now()}:${randomUUID()}`)
    .digest("hex")
    .slice(0, 32);
}

function cleanMetadata(md: Record<string, string> | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!md) return out;
  for (const [k, v] of Object.entries(md)) {
    if (v === undefined || v === null) continue;
    const key = k.slice(0, 40);
    const val = String(v).slice(0, 500);
    if (val.trim()) out[key] = val;
  }
  return out;
}

export function getMissingPriceIds(): string[] {
  const missing: string[] = [];
  for (const [key, cfg] of Object.entries(SUBSCRIPTION_PRICES)) {
    if (!cfg.priceId) missing.push(key);
  }
  return [...new Set(missing)];
}

export async function createCheckoutSession(plan: string, email?: string, userId?: string, referralCode?: string) {
  const stripe = getStripe();
  const planConfig = SUBSCRIPTION_PRICES[plan];
  if (!planConfig) throw new Error(`Unknown plan: "${plan}". Valid plans: ${Object.keys(SUBSCRIPTION_PRICES).join(", ")}`);
  if (!planConfig.priceId) {
    const envKey = `STRIPE_${plan.toUpperCase()}_PRICE_ID`;
    throw new Error(
      `Price ID not configured for "${plan}" (${planConfig.name}). ` +
      `Set ${envKey} in Vercel environment variables. ` +
      `Create the Price in Stripe Dashboard → Products → Prices (must be a recurring monthly price, not one-time).`
    );
  }

  const idKey = generateIdempotencyKey("sub", `${plan}:${userId || email || "guest"}`);

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer_email: email,
    client_reference_id: userId || undefined,
    line_items: [{ price: planConfig.priceId, quantity: 1 }],
    success_url: `${getSiteUrl()}/account/my-account?upgraded=${plan}&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${getSiteUrl()}/account/my-account`,
    allow_promotion_codes: true,
    metadata: { plan, userId: userId || "", priceId: planConfig.priceId, ...(referralCode ? { referralCode } : {}) },
    subscription_data: {
      metadata: { plan, userId: userId || "", email: email || "" },
    },
  }, { idempotencyKey: idKey });

  return session;
}

/**
 * Prepaid credit packs: pay `pay`, the webhook credits `credited` to a gift-card
 * style balance usable on any service/merch checkout. This is WYZ Design's
 * equivalent of FD Photo Studio's buyable credit packages, bought in fixed
 * server-validated amounts so a client-sent bonus can never be forged -- the
 * checkout route only ever looks up `credited` by this exact `pay` key.
 */
export const CREDIT_PACKS: Record<number, { credited: number; label: string }> = {
  100: { credited: 110, label: "Starter Credits" },
  250: { credited: 290, label: "Creator Credits" },
  500: { credited: 600, label: "Studio Credits" },
  1000: { credited: 1250, label: "Agency Credits" },
};

/**
 * @param amount what the buyer pays, in whole dollars
 * @param creditedAmount what gets credited to their balance (defaults to amount
 *   for a plain 1:1 gift card; higher for a bonus credit pack)
 * @param productName overrides the Stripe line-item/receipt name
 */
export async function createGiftCardCheckout(
  amount: number,
  email?: string,
  referralCode?: string,
  recipientEmail?: string,
  creditedAmount?: number,
  productName?: string
) {
  const stripe = getStripe();
  const credited = creditedAmount ?? amount;
  const idKey = generateIdempotencyKey("gift", `${amount}:${credited}:${email || "guest"}`);
  const isBonus = credited !== amount;
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: email,
    line_items: [{
      price_data: {
        currency: "usd",
        product_data: {
          name: productName || "WYZ Design Gift Card",
          description: isBonus
            ? `$${credited} in WYZ Design credit, redeemable for any service or merch. Valid 24 months.`
            : "Redeemable for any WYZ Design service or merch. Valid 24 months.",
        },
        unit_amount: amount * 100,
      },
      quantity: 1,
    }],
    success_url: `${getSiteUrl()}/loyalty?success=true&session_id={CHECKOUT_SESSION_ID}#gift-card`,
    cancel_url: `${getSiteUrl()}/loyalty#gift-card`,
    metadata: { type: "giftcard", amount: String(credited), paid: String(amount), ...(recipientEmail ? { recipientEmail } : {}), ...(referralCode ? { referralCode } : {}) },
    client_reference_id: email || undefined,
  }, { idempotencyKey: idKey });
  return session;
}

/** Creates a one-time amount-off coupon (gift card, bundle discount, or both). */
async function createAmountCoupon(appliedCents: number, name: string): Promise<string> {
  const stripe = getStripe();
  const coupon = await stripe.coupons.create({
    amount_off: appliedCents,
    currency: "usd",
    duration: "once",
    name,
  });
  return coupon.id;
}

export async function createServiceCheckout(
  serviceName: string,
  servicePrice: number,
  email?: string,
  referralCode?: string,
  giftCard?: { id: number; appliedCents: number; ref: string },
  opts?: {
    productName?: string;
    description?: string;
    metadata?: Record<string, string>;
    successPath?: string;
    cancelPath?: string;
  }
) {
  const stripe = getStripe();
  const idKey = generateIdempotencyKey("svc", `${serviceName}:${email || "guest"}`);
  const discounts = giftCard && giftCard.appliedCents > 0
    ? [{ coupon: await createAmountCoupon(giftCard.appliedCents, "Gift card") }]
    : undefined;
  const slug = opts?.metadata?.serviceId || "";
  const successPath = opts?.successPath || `/booking?success=true${slug ? `&service=${encodeURIComponent(slug)}` : ""}&session_id={CHECKOUT_SESSION_ID}`;
  const cancelPath = opts?.cancelPath || `/booking${slug ? `?service=${encodeURIComponent(slug)}` : ""}`;
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: email,
    line_items: [{
      price_data: {
        currency: "usd",
        product_data: {
          name: opts?.productName || serviceName,
          description: opts?.description || `WYZ Design - ${serviceName}`,
        },
        unit_amount: Math.round(servicePrice * 100),
      },
      quantity: 1,
    }],
    success_url: `${getSiteUrl()}${successPath}`,
    cancel_url: `${getSiteUrl()}${cancelPath}`,
    ...(discounts ? { discounts } : { allow_promotion_codes: true }),
    metadata: {
      type: "service",
      name: serviceName,
      serviceName,
      price: String(servicePrice),
      ...cleanMetadata(opts?.metadata),
      ...(giftCard ? { giftCardId: String(giftCard.id), giftCardAppliedCents: String(giftCard.appliedCents), giftCardRef: giftCard.ref } : {}),
      ...(referralCode ? { referralCode } : {}),
    },
    client_reference_id: email || undefined,
  }, { idempotencyKey: idKey });
  return session;
}

/**
 * Merch cart checkout. `lines` MUST already be server-validated (prices taken
 * from Printful, never the client). `orderId` is the pre-created pending order
 * row so the webhook can finalize a real record instead of rebuilding a cart
 * from Stripe metadata.
 */
export async function createMerchCheckout(
  lines: CartLine[],
  shippingOptionId: string,
  orderId: string,
  email?: string,
  referralCode?: string,
  giftCard?: { id: number; appliedCents: number; ref: string },
  bundleDiscountCents = 0
) {
  const stripe = getStripe();
  const subtotal = lines.reduce((n, l) => n + l.unitPriceCents * l.quantity, 0);
  const shipping = shippingCentsFor(subtotal, shippingOptionId);
  const option = SHIPPING_OPTIONS.find((o) => o.id === shippingOptionId) || SHIPPING_OPTIONS[0];
  const idKey = generateIdempotencyKey("merch", orderId);
  const giftCents = giftCard?.appliedCents || 0;
  // Checkout allows one coupon, so bundle + gift card combine into one amount.
  const totalDiscount = Math.min(subtotal, bundleDiscountCents + giftCents);
  const discountName = [
    bundleDiscountCents > 0 ? "Bundle discount" : null,
    giftCents > 0 ? "Gift card" : null,
  ].filter(Boolean).join(" + ") || "Discount";
  const discounts = totalDiscount > 0
    ? [{ coupon: await createAmountCoupon(totalDiscount, discountName) }]
    : undefined;

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: email,
    line_items: lines.map((l) => ({
      quantity: l.quantity,
      price_data: {
        currency: "usd",
        unit_amount: l.unitPriceCents,
        product_data: {
          name: l.title,
          ...(l.variantName ? { description: l.variantName.slice(0, 180) } : {}),
          ...(l.image && l.image.startsWith("http") ? { images: [l.image] } : {}),
        },
      },
    })),
    shipping_address_collection: { allowed_countries: ["US"] },
    shipping_options: [
      {
        shipping_rate_data: {
          type: "fixed_amount",
          fixed_amount: { amount: shipping, currency: "usd" },
          display_name: shipping === 0 ? "Free shipping" : option.label,
        },
      },
    ],
    ...(discounts ? { discounts } : {}),
    success_url: `${getSiteUrl()}/merch/order?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${getSiteUrl()}/cart`,
    metadata: {
      type: "merch",
      orderId,
      shipping: shippingOptionId,
      ...(giftCard ? { giftCardId: String(giftCard.id), giftCardAppliedCents: String(giftCard.appliedCents), giftCardRef: giftCard.ref } : {}),
      ...(bundleDiscountCents > 0 ? { bundleDiscountCents: String(bundleDiscountCents) } : {}),
      ...(referralCode ? { referralCode } : {}),
    },
    client_reference_id: email || undefined,
  }, { idempotencyKey: idKey });

  return session;
}
