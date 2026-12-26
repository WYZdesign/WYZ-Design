"use client";

import { useState, useRef, useEffect, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { logger } from "@/lib/logger";
import Link from "next/link";
import { FiCheck } from "@/components/icons/wyz-icons";
import toast from "react-hot-toast";
import ConfettiBurst from "@/components/ConfettiBurst";
import { SERVICES, PRICING_MAP, SERVICE_PRICES } from "./_components/booking-data";
import { getActivePromo } from "@/lib/promo-codes";
import CalBooking from "./_components/CalBooking";

// useSearchParams needs a Suspense boundary around whatever reads it, or
// the build warns and the route opts out of static rendering further
// than it needs to. The default export below is just that boundary;
// BookingForm is the real page.
export default function BookingPage() {
  return (
    <Suspense fallback={null}>
      <BookingForm />
    </Suspense>
  );
}

function BookingForm() {
  const calLink = "torree-harris-ddqqep";
  const searchParams = useSearchParams();
  const [submitted, setSubmitted] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const [selectedService, setSelectedService] = useState("");
  const [loading, setLoading] = useState(false);
  const [formMsg, setFormMsg] = useState("");
  const [giftCode, setGiftCode] = useState("");
  // 2026-12-21 (Claude): separate from the gift-card field on purpose --
  // this is a discount on ONE service (src/lib/promo-codes.ts), not a
  // balance to spend, and mixing the two fields would make it unclear
  // which one a lead is supposed to use for a code from an outreach
  // message.
  const [promoCode, setPromoCode] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  // wyzdesign.com/booking?promo=FIRSTSHOOT50 lands with the code already
  // filled in and the service it applies to already selected, so a lead
  // who got the "$50 first shoot" pitch doesn't have to find either
  // themselves. The code only ever discounts the one service it's
  // configured for (never invents a new one), and only until it expires.
  useEffect(() => {
    const promoParam = searchParams.get("promo");
    if (!promoParam) return;
    const promo = getActivePromo(promoParam);
    if (promo) {
      setPromoCode(promoParam.trim().toUpperCase());
      setSelectedService(promo.service);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only ever needs to run once, off the URL present on first load
  }, []);

  const activePromo = useMemo(() => getActivePromo(promoCode), [promoCode]);
  const promoApplies = activePromo !== null && activePromo.service === selectedService;
  const effectivePrice = promoApplies ? activePromo!.price : SERVICE_PRICES[selectedService];

  function notify(msg: string) {
    setFormMsg(msg);
    toast.error(msg);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const form = formRef.current;
    if (!form) return;

    const fd = new FormData(form);
    const data = Object.fromEntries(fd.entries());
    data.service = selectedService;
    if (promoApplies) data.promoCode = activePromo!.label;

    // Capture UTM parameters for attribution
    const params = new URLSearchParams(window.location.search);
    const utmSource = params.get("utm_source");
    const utmMedium = params.get("utm_medium");
    const utmCampaign = params.get("utm_campaign");
    if (utmSource) data.utm_source = utmSource;
    if (utmMedium) data.utm_medium = utmMedium;
    if (utmCampaign) data.utm_campaign = utmCampaign;

    setLoading(true);
    try {
      const res = await fetch("/api/forms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ formType: "booking", data }),
      });
      if (!res.ok) {
        throw new Error("Submission failed");
      }
      setSubmitted(true); setFormMsg("Booking request submitted successfully.");
      // One celebration per session; never on reduced-motion (component no-ops).
      try {
        if (!sessionStorage.getItem("wyz-booked-celebrated")) {
          sessionStorage.setItem("wyz-booked-celebrated", "1");
          setCelebrate(true);
        }
      } catch {
        setCelebrate(true);
      }
    } catch (err) {
      logger.error("booking-page", `Booking submission failed: ${err}`);
      notify("Submission failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function payNow() {
    const price = effectivePrice;
    if (!price) { notify("This service has custom pricing. Submit a request and we'll send you a quote."); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "service", serviceName: selectedService, servicePrice: price, giftCardCode: giftCode || undefined, promoCode: promoApplies ? promoCode : undefined }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        notify(data.error || "Checkout failed. Make sure Stripe is configured.");
      }
    } catch {
      notify("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="pb-12 bg-white dark:bg-[#1C1C1E]">
      <ConfettiBurst run={celebrate} />
      <div aria-live="polite" className="sr-only">{formMsg}</div>
      <div className="max-w-4xl mx-auto px-6 lg:px-12 pt-32 lg:pt-40">
        <h1 id="booking-heading" className="text-[2rem] sm:text-[2.5rem] md:text-[3rem] lg:text-[4rem] font-heading font-black text-[#333333] dark:text-[#e0e0e0] tracking-[0.15em] text-center mb-6 sm:mb-8" style={{ lineHeight: 0.9, letterSpacing: -0.02 }}>Book a Service</h1>
        <p className="text-center text-[#666665] dark:text-[#b0b0b0] text-[15px] mt-2">Tell us about your project and we&apos;ll get back to you within 24 hours.</p>

        {submitted ? (
          <div className="mt-16 text-center py-16 border border-[#E2E2E2] dark:border-[#333] bg-white dark:bg-[#252528]">
            <div className="w-16 h-16 bg-[#DF3131] rounded-full flex items-center justify-center mx-auto mb-6">
              <FiCheck className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-[1.5rem] sm:text-[1.75rem] md:text-[2rem] lg:text-[2.5rem] font-heading font-bold text-[#333] dark:text-[#e0e0e0] mb-4">Request Submitted!</h2>
            <p className="text-[15px] text-[#666] dark:text-[#b0b0b0] mb-6">We&apos;ll review your request and get back to you within 24 hours.</p>
            <Link href="/" className="inline-block px-6 py-2.5 bg-[#DF3131] text-white font-bold text-sm tracking-wider hover:bg-[#B82020] transition-all">
              Back to Home
            </Link>
          </div>
        ) : (
          <form ref={formRef} onSubmit={handleSubmit} aria-labelledby="booking-heading" className="mt-10 max-w-2xl mx-auto text-center">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Name */}
              <div className="text-center">
                <label htmlFor="booking-name" className="block text-[13px] font-heading font-semibold tracking-[0.08em] uppercase text-[#333] dark:text-[#e0e0e0] mb-2 text-center">Full Name *</label>
                <input id="booking-name" type="text" name="name" required className="w-full px-4 py-3 border border-[#E2E2E2] dark:border-[#555] text-[15px] text-[#333] dark:text-white dark:bg-[#252528] placeholder-[#757575] text-center outline-none focus:border-[#DF3131] transition-colors" placeholder="Your name" />
              </div>

              {/* Email */}
              <div className="text-center">
                <label htmlFor="booking-email" className="block text-[13px] font-heading font-semibold tracking-[0.08em] uppercase text-[#333] dark:text-[#e0e0e0] mb-2 text-center">Email *</label>
                <input id="booking-email" type="email" name="email" required className="w-full px-4 py-3 border border-[#E2E2E2] dark:border-[#555] text-[15px] text-[#333] dark:text-white dark:bg-[#252528] placeholder-[#757575] text-center outline-none focus:border-[#DF3131] transition-colors" placeholder="you@email.com" />
              </div>

              {/* Phone */}
              <div className="text-center">
                <label htmlFor="booking-phone" className="block text-[13px] font-heading font-semibold tracking-[0.08em] uppercase text-[#333] dark:text-[#e0e0e0] mb-2 text-center">Phone</label>
                <input id="booking-phone" type="tel" name="phone" className="w-full px-4 py-3 border border-[#E2E2E2] dark:border-[#555] text-[15px] text-[#333] dark:text-white dark:bg-[#252528] placeholder-[#757575] text-center outline-none focus:border-[#DF3131] transition-colors" placeholder="(555) 555-5555" />
              </div>

              {/* Service */}
              <div className="text-center">
                <label htmlFor="booking-service" className="block text-[13px] font-heading font-semibold tracking-[0.08em] uppercase text-[#333] dark:text-[#e0e0e0] mb-2 text-center">Service *</label>
                <select
                  id="booking-service"
                  name="service"
                  required
                  value={selectedService}
                  onChange={(e) => setSelectedService(e.target.value)}
                  className="w-full px-4 py-3 border border-[#E2E2E2] dark:border-[#555] text-[15px] text-[#333] dark:text-white dark:bg-[#252528] text-center outline-none focus:border-[#DF3131] transition-colors"
                >
                  <option value="">Select a service</option>
                  {SERVICES.map((s) => (
                    <option key={s} value={s}>{s} - {PRICING_MAP[s] || "Custom"}</option>
                  ))}
                </select>
              </div>

              {/* Budget */}
              <div className="text-center">
                <label htmlFor="booking-budget" className="block text-[13px] font-heading font-semibold tracking-[0.08em] uppercase text-[#333] dark:text-[#e0e0e0] mb-2 text-center">Budget Range</label>
                <select id="booking-budget" name="budget" className="w-full px-4 py-3 border border-[#E2E2E2] dark:border-[#555] text-[15px] text-[#333] dark:text-white dark:bg-[#252528] text-center outline-none focus:border-[#DF3131] transition-colors">
                  <option value="">Select a range</option>
                  <option>Under $250</option>
                  <option>$250 - $500</option>
                  <option>$500 - $1,000</option>
                  <option>$1,000 - $2,500</option>
                  <option>$2,500+</option>
                </select>
              </div>

              {/* Preferred Date */}
              <div className="text-center">
                <label htmlFor="booking-date" className="block text-[13px] font-heading font-semibold tracking-[0.08em] uppercase text-[#333] dark:text-[#e0e0e0] mb-2 text-center">Preferred Date</label>
                <input id="booking-date" type="date" name="date" className="w-full px-4 py-3 border border-[#E2E2E2] dark:border-[#555] text-[15px] text-[#333] dark:text-white dark:bg-[#252528] text-center outline-none focus:border-[#DF3131] transition-colors" />
              </div>
            </div>

            {/* Message */}
            <div className="mt-6 text-center">
              <label htmlFor="booking-message" className="block text-[13px] font-heading font-semibold tracking-[0.08em] uppercase text-[#333] dark:text-[#e0e0e0] mb-2 text-center">Project Details *</label>
              <textarea id="booking-message" name="message" required rows={5} className="w-full px-4 py-3 border border-[#E2E2E2] dark:border-[#555] text-[15px] text-[#333] dark:text-white dark:bg-[#252528] placeholder-[#757575] text-center outline-none focus:border-[#DF3131] transition-colors resize-none" placeholder="Tell us about your project, goals, and timeline..." />
            </div>

            {/* How did you hear about us */}
            <div className="mt-6 text-center">
              <label htmlFor="booking-source" className="block text-[13px] font-heading font-semibold tracking-[0.08em] uppercase text-[#333] dark:text-[#e0e0e0] mb-2 text-center">How did you hear about us?</label>
              <select id="booking-source" name="source" className="w-full px-4 py-3 border border-[#E2E2E2] dark:border-[#555] text-[15px] text-[#333] dark:text-white dark:bg-[#252528] text-center outline-none focus:border-[#DF3131] transition-colors">
                <option value="">Select one</option>
                <option>Instagram</option>
                <option>TikTok</option>
                <option>Facebook</option>
                <option>Google Search</option>
                <option>Friend / Referral</option>
                <option>Event</option>
                <option>Other</option>
              </select>
            </div>

            <div className="mt-8 flex flex-row justify-center gap-3">
              <button type="submit" disabled={loading} aria-label="Submit booking request" className="flex-1 py-3.5 bg-[#DF3131] text-white font-heading font-bold text-sm tracking-[0.1em] uppercase hover:bg-[#B82020] transition-all disabled:opacity-50 text-center">
                {loading ? "Loading..." : "Submit Request"}
              </button>
              {selectedService && effectivePrice && (
                <button type="button" onClick={payNow} disabled={loading} aria-label={`Pay now for ${selectedService}`} className="flex-1 py-3.5 bg-[#333] text-white font-heading font-bold text-sm tracking-[0.1em] uppercase hover:bg-[#DF3131] transition-all disabled:opacity-50 text-center">
                  {loading ? "Loading..." : `Pay Now - $${effectivePrice}`}
                </button>
              )}
            </div>

            {selectedService && SERVICE_PRICES[selectedService] && (
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-center">
                <div className="text-center">
                  <label htmlFor="booking-gift" className="block text-[12px] font-bold uppercase tracking-[0.1em] text-[#333] dark:text-[#ddd] mb-1 text-center">Gift card (optional)</label>
                  <input id="booking-gift" value={giftCode} onChange={(e) => setGiftCode(e.target.value)} placeholder="WYZ-XXXX-XXXX-XXXX-XXXX" className="w-full border border-[#ccc] dark:border-[#444] px-3 py-2.5 text-[13px] text-center dark:bg-[#252528] dark:text-white focus:border-[#DF3131] focus:outline-none" />
                  <p className="text-[11px] text-[#777] dark:text-[#999] mt-1 text-center">Any balance is applied on the Stripe checkout page.</p>
                </div>
                <div className="text-center">
                  <label htmlFor="booking-promo" className="block text-[12px] font-bold uppercase tracking-[0.1em] text-[#333] dark:text-[#ddd] mb-1 text-center">Promo code (optional)</label>
                  <input id="booking-promo" value={promoCode} onChange={(e) => setPromoCode(e.target.value.toUpperCase())} placeholder="CODE" className="w-full border border-[#ccc] dark:border-[#444] px-3 py-2.5 text-[13px] text-center dark:bg-[#252528] dark:text-white focus:border-[#DF3131] focus:outline-none" />
                  {activePromo && promoApplies && (
                    <p className="text-[11px] text-[#2e7d32] dark:text-[#6fcf73] mt-1 text-center">{activePromo.label} applied &mdash; ${activePromo.price} for {selectedService}. Limited-time, new clients only.</p>
                  )}
                  {activePromo && !promoApplies && (
                    <p className="text-[11px] text-[#DF3131] mt-1 text-center">That code is for {activePromo.service}. Select it above to use it.</p>
                  )}
                  {!activePromo && promoCode && (
                    <p className="text-[11px] text-[#777] dark:text-[#999] mt-1 text-center">That code isn&apos;t valid or has expired.</p>
                  )}
                </div>
              </div>
            )}

            <p className="text-center text-[13px] text-[#666] dark:text-[#b0b0b0] mt-4">
              Or contact us directly at <a href="mailto:info@wyzdesign.com" className="text-[#DF3131] hover:underline">info@wyzdesign.com</a> or <a href="tel:2133999610" className="text-[#DF3131] hover:underline">(213) 399-9610</a>
            </p>
          </form>
        )}

        {/* Cal.com Quick Book */}
        {calLink && (
          <div className="mt-16">
            <h2 className="text-center font-heading font-bold text-[18px] tracking-[0.1em] uppercase text-[#333] dark:text-[#e0e0e0] mb-4">Quick Book with Calendar Sync</h2>
            <div className="border border-[#E2E2E2] dark:border-[#333] rounded-lg overflow-hidden">
              <CalBooking calLink={calLink} />
            </div>
          </div>
        )}

        {/* Manual Payment Methods */}
        <div className="mt-16">
          <h2 className="text-center font-heading font-bold text-[18px] tracking-[0.1em] uppercase text-[#333] dark:text-[#e0e0e0] mb-4">Prefer to Pay Directly?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
            {/* Cash App */}
            <div className="bg-white dark:bg-[#252528] border border-[#E2E2E2] dark:border-[#333] rounded-lg p-6 text-center">
              <h3 className="font-heading font-bold text-[#333] dark:text-[#e0e0e0] mb-2">Cash App</h3>
              <p className="text-[16px] sm:text-[18px] text-[#666] dark:text-[#b0b0b0] mb-1">Personal: <span className="font-mono font-bold text-[#DF3131]">$Torye91</span></p>
              <p className="text-[16px] sm:text-[18px] text-[#666] dark:text-[#b0b0b0]">Business: <span className="font-mono font-bold text-[#DF3131]">WYZdesignLLC</span></p>
              <p className="text-[13px] text-[#777] dark:text-[#999] mt-3">Include booking reference in note</p>
            </div>
            {/* Venmo */}
            <div className="bg-white dark:bg-[#252528] border border-[#E2E2E2] dark:border-[#333] rounded-lg p-6 text-center">
              <h3 className="font-heading font-bold text-[#333] dark:text-[#e0e0e0] mb-2">Venmo</h3>
              <p className="text-[16px] sm:text-[18px] text-[#666] dark:text-[#b0b0b0] mb-1">Personal: <span className="font-mono font-bold text-[#DF3131]">@wild.yet.zealous</span></p>
              <p className="text-[16px] sm:text-[18px] text-[#666] dark:text-[#b0b0b0]">Business: <span className="font-mono font-bold text-[#DF3131]">@WYZdesign</span></p>
              <p className="text-[13px] text-[#777] dark:text-[#999] mt-3">Include booking reference in note</p>
            </div>
            {/* PayPal */}
            <div className="bg-white dark:bg-[#252528] border border-[#E2E2E2] dark:border-[#333] rounded-lg p-6 text-center">
              <h3 className="font-heading font-bold text-[#333] dark:text-[#e0e0e0] mb-2">PayPal</h3>
              <p className="text-[16px] sm:text-[18px] text-[#666] dark:text-[#b0b0b0] mb-1">Business: <span className="font-mono font-bold text-[#DF3131]">WYZ Design</span></p>
              <p className="text-[13px] text-[#777] dark:text-[#999] mt-3">Send to <span className="font-mono">paypal.me/WYZDesign</span></p>
            </div>
          </div>
          <p className="text-center text-[12px] text-[#777] dark:text-[#999] mt-4">
            After sending, email <a href="mailto:info@wyzdesign.com" className="text-[#DF3131] hover:underline">info@wyzdesign.com</a> with payment screenshot + booking reference.
          </p>
        </div>
      </div>
    </main>
  );
}
