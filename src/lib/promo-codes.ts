// 2026-12-21 (Claude): the "$50 first shoot" line from Torree's live
// outreach needed somewhere real to land, but adding it as its own
// standing menu item on /booking would have contradicted the approved
// PRICING_CANON_DECISION.md (Photoshoot is $100/hr, full stop) and made
// a one-time intro price look like a permanent second price next to the
// real one. Torree's own call: make it a promo code instead, so it
// reads as a limited-time discount on the real service, not a parallel
// price list. This also makes it trivially easy to retire (delete the
// entry, or just let it expire) without touching the service catalog.
//
// A code here discounts ONE existing service (by its exact name in
// booking-data.ts's SERVICES/PRICING_MAP) down to a flat price, only up
// to its expiresAt date. The standing price in booking-data.ts and the
// server-side SERVICE_PRICES allowlist in src/app/api/checkout/route.ts
// are the source of truth the rest of the time; this file only ever
// lowers a price temporarily, it never raises one or invents a new
// service.
export interface PromoCode {
  /** Exact SERVICES entry (from booking-data.ts) this code discounts. */
  service: string;
  /** Flat price in dollars once the code is applied. */
  price: number;
  /** Shown to the person booking once the code is applied. */
  label: string;
  /** ISO date (YYYY-MM-DD). The code stops working after this date. */
  expiresAt: string;
}

export const PROMO_CODES: Record<string, PromoCode> = {
  FIRSTSHOOT50: {
    service: "Photoshoot",
    price: 50,
    label: "First Shoot Special",
    expiresAt: "2027-06-30",
  },
};

function isExpired(promo: PromoCode): boolean {
  // Date-only compare (no time-of-day edge case): expires at the end of
  // the stated day.
  return new Date() > new Date(`${promo.expiresAt}T23:59:59`);
}

/** Looks up a code (case/whitespace insensitive) and confirms it hasn't expired. Returns null if missing or expired. */
export function getActivePromo(code: string | null | undefined): PromoCode | null {
  if (!code) return null;
  const promo = PROMO_CODES[code.trim().toUpperCase()];
  if (!promo || isExpired(promo)) return null;
  return promo;
}
