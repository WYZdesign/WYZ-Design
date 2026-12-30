import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import { getStripe } from "@/lib/stripe";
import { getSiteUrl } from "@/lib/site-url";
import { rateLimit } from "@/lib/rate-limit";
import { getClientIp, hashIp } from "@/lib/api-utils";
import { validateCsrf } from "@/lib/csrf";
import { logger } from "@/lib/logger";

export const runtime = "nodejs";

/**
 * Client-facing Stripe Billing Portal entry point.
 *
 * No local stripe_customer_id table exists, so rather than add one we look
 * the customer up directly on Stripe by the signed-in user's email (Stripe
 * indexes customers by email for exactly this). This covers anyone who has
 * ever completed a Stripe Checkout with that email -- subscriptions,
 * one-off purchases, and credit-pack purchases alike -- with no new schema.
 *
 * @method POST
 * @response { url } a one-time Stripe Billing Portal session link
 * @auth Required (must be signed in)
 */
export async function POST(req: NextRequest) {
  if (!validateCsrf(req)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }
  try {
    const session = await auth();
    const email = session?.user?.email;
    if (!email) {
      return NextResponse.json({ error: "Sign in to manage billing." }, { status: 401 });
    }

    const ip = getClientIp(req);
    const { ok } = await rateLimit(`billing-portal:${hashIp(ip)}`, 60, 60_000);
    if (!ok) {
      return NextResponse.json({ error: "Too many requests. Try again in a minute." }, { status: 429 });
    }

    const stripe = getStripe();
    const customers = await stripe.customers.list({ email, limit: 1 });
    const customer = customers.data[0];

    if (!customer) {
      return NextResponse.json(
        { error: "No billing history found for this email yet. Make a purchase first, or reach out if this looks wrong." },
        { status: 404 }
      );
    }

    const portalSession = await stripe.billingPortal.sessions.create({
      customer: customer.id,
      return_url: `${getSiteUrl()}/account/my-account`,
    });

    return NextResponse.json({ url: portalSession.url });
  } catch (e: unknown) {
    logger.error("billing-portal:POST", e);
    return NextResponse.json({ error: "Could not open billing portal right now." }, { status: 500 });
  }
}
