"use client";

import { useEffect, useMemo, useRef, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { logger } from "@/lib/logger";
import { FiCheck, FiArrowLeft } from "@/components/icons/wyz-icons";
import ConfettiBurst from "@/components/ConfettiBurst";
import {
  SERVICES,
  SERVICE_CATEGORIES,
  getService,
  getServiceOption,
  getServiceAddons,
  formatPriceCents,
  type ServiceCategory,
  type ServiceDef,
  type ServiceField,
} from "@/lib/service-catalog";
import { getActivePromo } from "@/lib/promo-codes";

const INPUT =
  "w-full px-4 py-3 border border-[#E2E2E2] dark:border-[#555] text-[15px] text-[#333] dark:text-white dark:bg-[#252528] placeholder-[#8a8a8a] outline-none focus:border-[#DF3131] transition-colors";

export default function BookingPage() {
  return (
    <Suspense fallback={<main className="pt-32 text-center text-[#666]">Loading booking…</main>}>
      <BookingWizard />
    </Suspense>
  );
}

function BookingWizard() {
  const searchParams = useSearchParams();
  const [step, setStep] = useState(0);
  const [category, setCategory] = useState<"All" | ServiceCategory>("All");
  const [serviceSlug, setServiceSlug] = useState("");
  const [optionId, setOptionId] = useState("");
  const [addonIds, setAddonIds] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [source, setSource] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [giftCode, setGiftCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState<"pay" | "request" | "" >("");
  const [submitted, setSubmitted] = useState<null | { mode: "paid" | "free" | "request"; reference?: string }>(null);
  const [celebrate, setCelebrate] = useState(false);
  const [checkoutInfo, setCheckoutInfo] = useState<null | { status: string; serviceName?: string; optionName?: string; amountTotal?: number | null; email?: string | null }>(null);
  const [checkingSession, setCheckingSession] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const service = useMemo(() => getService(serviceSlug), [serviceSlug]);
  const option = useMemo(() => (service ? getServiceOption(service, optionId) : undefined), [service, optionId]);
  const addons = useMemo(() => (service ? getServiceAddons(service, addonIds) : []), [service, addonIds]);

  const activePromo = useMemo(() => getActivePromo(promoCode), [promoCode]);
  // FIRSTSHOOT50 is the one configured promo: $50 flat for Photoshoot 1-hour.
  const promoApplies =
    !!activePromo && !!service && activePromo.service === service.name && !!option && option.id === "1hr";

  const totalCents = useMemo(() => {
    if (!service || !option) return 0;
    const qty = service.allowQuantity ? Math.max(1, Math.min(100, quantity || 1)) : 1;
    const baseCents = promoApplies ? activePromo!.price * 100 : option.priceCents;
    return (baseCents + addons.reduce((n, a) => n + a.priceCents, 0)) * qty;
  }, [service, option, addons, quantity, promoApplies, activePromo]);

  const visibleServices = useMemo(
    () => (category === "All" ? SERVICES : SERVICES.filter((s) => s.category === category)),
    [category]
  );

  // Prefill from ?service= / ?option= / ?promo= and handle Stripe return.
  useEffect(() => {
    const sParam = searchParams.get("service");
    const oParam = searchParams.get("option");
    const promoParam = searchParams.get("promo");
    const success = searchParams.get("success");
    const sessionId = searchParams.get("session_id");

    if (promoParam) {
      const promo = getActivePromo(promoParam);
      if (promo) {
        setPromoCode(promoParam.trim().toUpperCase());
        const promoService = SERVICES.find((s) => s.name === promo.service);
        if (promoService) {
          setServiceSlug(promoService.slug);
          setOptionId(promoService.options[0]?.id || "");
          if (!sParam) setStep(1);
        }
      }
    }
    if (sParam) {
      const found = getService(sParam);
      if (found) {
        setServiceSlug(found.slug);
        const opt = found.options.find((o) => o.id === oParam) || found.options[0];
        setOptionId(opt?.id || "");
        setStep(oParam ? 2 : 1);
      }
    }
    if (success === "true" && sessionId) {
      setCheckingSession(true);
      fetch(`/api/checkout/session?session_id=${encodeURIComponent(sessionId)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d) setCheckoutInfo(d);
        })
        .catch(() => {})
        .finally(() => {
          setCheckingSession(false);
          setSubmitted({ mode: "paid", reference: sessionId });
        });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function chooseService(s: ServiceDef) {
    setServiceSlug(s.slug);
    setOptionId(s.options[0]?.id || "");
    setAddonIds([]);
    setQuantity(1);
    setFields({});
    setNotes("");
    setError("");
    setStep(1);
  }

  function toggleAddon(id: string) {
    setAddonIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function validateContact(): boolean {
    if (!name.trim()) { setError("Please enter your full name."); return false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setError("Please enter a valid email address."); return false; }
    return true;
  }

  function buildPayload() {
    if (!service || !option) return null;
    const params = new URLSearchParams(window.location.search);
    const out: Record<string, string> = {
      service: service.name,
      serviceSlug: service.slug,
      option: option.name,
      optionId: option.id,
      addons: addons.map((a) => a.name).join(", "),
      quantity: String(service.allowQuantity ? quantity : 1),
      price: (totalCents / 100).toFixed(2),
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      source,
      notes,
    };
    for (const f of service.fields || []) {
      if (fields[f.name]) out[f.name] = fields[f.name];
    }
    if (promoApplies) out.promoCode = promoCode.trim().toUpperCase();
    if (giftCode.trim()) out.giftCardCode = giftCode.trim();
    for (const k of ["utm_source", "utm_medium", "utm_campaign"]) {
      const v = params.get(k);
      if (v) out[k] = v;
    }
    return out;
  }

  async function submitForm(payload: Record<string, string>): Promise<boolean> {
    try {
      const res = await fetch("/api/forms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ formType: "booking", data: payload }),
      });
      if (!res.ok) {
        let msg = "Could not save your booking request.";
        try { const d = await res.json(); if (d?.error) msg = d.error; } catch { /* ignore */ }
        throw new Error(msg);
      }
      return true;
    } catch (e) {
      logger.error("booking-page", `Form submit failed: ${e}`);
      throw e;
    }
  }

  async function handleRequest() {
    if (!service || !option || !validateContact()) return;
    const payload = buildPayload();
    if (!payload) return;
    setLoading("request");
    setError("");
    try {
      await submitForm(payload);
      setSubmitted({ mode: totalCents === 0 ? "free" : "request" });
      try {
        if (!sessionStorage.getItem("wyz-booked-celebrated")) {
          sessionStorage.setItem("wyz-booked-celebrated", "1");
          setCelebrate(true);
        }
      } catch { setCelebrate(true); }
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Submission failed. Please try again.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading("");
    }
  }

  async function handlePay() {
    if (!service || !option || !validateContact()) return;
    if (totalCents === 0) {
      return handleRequest();
    }
    const payload = buildPayload();
    if (!payload) return;
    setLoading("pay");
    setError("");
    try {
      // Persist the booking + details first, then send the buyer to Stripe.
      await submitForm(payload);
      const params = new URLSearchParams(window.location.search);
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "service",
          serviceId: service.slug,
          serviceName: service.name,
          optionId: option.id,
          addonIds,
          quantity: service.allowQuantity ? quantity : 1,
          servicePrice: totalCents / 100,
          promoCode: promoApplies ? promoCode.trim().toUpperCase() : undefined,
          giftCardCode: giftCode.trim() || undefined,
          ref: params.get("ref") || undefined,
          email: email.trim(),
          booking: {
            name: name.trim(),
            phone: phone.trim(),
            date: fields.date || "",
            time: fields.time || "",
            location: fields.location || "",
            notes: (notes || "").slice(0, 500),
          },
        }),
      });
      const data = await res.json();
      if (res.ok && data.url) {
        window.location.href = data.url;
        return;
      }
      throw new Error(data.error || "Checkout could not start. Please try again.");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Payment could not start. Please try again.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading("");
    }
  }

  // ── Post-submit / post-payment screens ──────────────────────────────────
  if (submitted) {
    return (
      <main className="pb-16 bg-white dark:bg-[#1C1C1E]">
        <ConfettiBurst run={celebrate} />
        <div className="max-w-2xl mx-auto px-6 pt-32 lg:pt-40 text-center">
          <div className="w-16 h-16 bg-[#DF3131] rounded-full flex items-center justify-center mx-auto mb-6">
            <FiCheck className="w-8 h-8 text-white" />
          </div>
          {submitted.mode === "paid" ? (
            <>
              <h1 className="text-[2rem] sm:text-[2.5rem] font-heading font-black text-[#333] dark:text-white tracking-[0.08em] uppercase mb-4">
                Payment Received
              </h1>
              <p className="text-[#666] dark:text-[#bbb] mb-6">
                {checkingSession
                  ? "Confirming your payment…"
                  : checkoutInfo?.serviceName
                    ? `Your ${checkoutInfo.serviceName}${checkoutInfo.optionName ? ` (${checkoutInfo.optionName})` : ""} is booked and paid. A confirmation email is on its way.`
                    : "Your payment went through and a confirmation email is on its way."}
              </p>
              {checkoutInfo?.amountTotal != null && (
                <p className="text-[15px] font-bold text-[#333] dark:text-white mb-6">
                  Total paid: {formatPriceCents(checkoutInfo.amountTotal)}
                </p>
              )}
              <p className="text-[13px] text-[#777] dark:text-[#999] mb-8">
                We&apos;ll reach out within 24 hours to confirm details. Questions? info@wyzdesign.com · (213) 399-9610
              </p>
            </>
          ) : submitted.mode === "free" ? (
            <>
              <h1 className="text-[2rem] sm:text-[2.5rem] font-heading font-black text-[#333] dark:text-white tracking-[0.08em] uppercase mb-4">
                Booking Confirmed
              </h1>
              <p className="text-[#666] dark:text-[#bbb] mb-6">
                Your free session is booked. A confirmation email is on its way with the next steps.
              </p>
            </>
          ) : (
            <>
              <h1 className="text-[2rem] sm:text-[2.5rem] font-heading font-black text-[#333] dark:text-white tracking-[0.08em] uppercase mb-4">
                Request Submitted
              </h1>
              <p className="text-[#666] dark:text-[#bbb] mb-6">
                We received your request for {service?.name || "your project"}. We&apos;ll get back to you within 24 hours.
              </p>
            </>
          )}
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/" className="inline-block px-8 py-3 bg-[#DF3131] text-white font-heading font-bold text-[13px] tracking-[0.1em] uppercase hover:bg-[#B82020] transition-colors">
              Back to Home
            </Link>
            <Link href="/services" className="inline-block px-8 py-3 border-2 border-[#333] dark:border-white/40 text-[#333] dark:text-white font-heading font-bold text-[13px] tracking-[0.1em] uppercase hover:bg-[#333] hover:text-white transition-colors">
              Browse Services
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // ── Wizard ──────────────────────────────────────────────────────────────
  const steps = [{ full: "Service", short: "Service" }, { full: "Options & Details", short: "Details" }, { full: "Contact & Pay", short: "Pay" }];

  return (
    <main className="pb-16 bg-white dark:bg-[#1C1C1E]">
      <ConfettiBurst run={celebrate} />
      <div className="max-w-5xl mx-auto px-6 pt-28 lg:pt-36">
        <h1 className="text-[2rem] sm:text-[2.5rem] md:text-[3rem] lg:text-[3.5rem] font-heading font-black text-[#333] dark:text-white tracking-[0.08em] text-center mb-3" style={{ lineHeight: 0.95 }}>
          Book a Service
        </h1>
        <p className="text-center text-[#666] dark:text-[#b0b0b0] text-[15px] mb-8">
          Pick a service, choose your options, and pay securely online. Takes about 2 minutes.
        </p>

        {/* Progress steps */}
        <ol className="grid grid-cols-3 gap-2 sm:gap-4 max-w-2xl mx-auto mb-10" aria-label="Booking steps">
          {steps.map((label, i) => (
            <li key={label.full} className="min-w-0">
              <button
                type="button"
                onClick={() => { if (i === 0 || (i === 1 && service) || (i === 2 && service)) setStep(i); }}
                disabled={(i > 0 && !service) || (i === 2 && !service)}
                className={`w-full h-full min-h-[44px] flex items-center justify-center gap-1.5 px-1.5 sm:px-3 py-2 text-[10px] sm:text-[12px] leading-tight text-center font-heading font-bold tracking-[0.04em] sm:tracking-[0.08em] uppercase border transition-colors disabled:opacity-40 ${
                  i === step ? "bg-[#DF3131] text-white border-[#DF3131]" : i < step ? "border-[#DF3131] text-[#DF3131]" : "border-[#E2E2E2] dark:border-[#444] text-[#777] dark:text-[#aaa]"
                }`}
                aria-current={i === step ? "step" : undefined}
              >
                <span className="shrink-0">{i + 1}</span><span className="hidden sm:inline">{label.full}</span><span className="sm:hidden">{label.short}</span>
              </button>
            </li>
          ))}
        </ol>

        {error && (
          <div role="alert" className="mb-6 max-w-2xl mx-auto px-4 py-3 border border-[#DF3131] bg-[#fff5f5] dark:bg-[#3a1f1f] text-[#B82020] dark:text-[#ff9c9c] text-[14px] text-center">
            {error}
          </div>
        )}

        {step === 0 && (
          <section aria-label="Choose a service">
            <div className="flex flex-wrap justify-center gap-2 mb-8">
              {(["All", ...SERVICE_CATEGORIES] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`px-4 py-2 text-[12px] font-bold tracking-[0.08em] uppercase rounded-full border transition-all ${
                    category === c
                      ? "bg-[#DF3131] text-white border-[#DF3131]"
                      : "border-[#E2E2E2] dark:border-[#444] text-[#555] dark:text-[#ddd] hover:border-[#DF3131]"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {visibleServices.map((s) => (
                <button
                  key={s.slug}
                  type="button"
                  onClick={() => chooseService(s)}
                  className="text-left border border-[#E2E2E2] dark:border-[#444] p-5 hover:border-[#DF3131] hover:shadow-md transition-all bg-white dark:bg-[#252528] flex flex-col"
                >
                  <span className="text-[11px] font-bold tracking-[0.15em] uppercase text-[#DF3131] mb-1">{s.category}</span>
                  <span className="font-heading font-black text-[18px] text-[#333] dark:text-white tracking-[0.04em] uppercase">{s.name}</span>
                  <span className="text-[13px] text-[#666] dark:text-[#bbb] mt-2 mb-3 line-clamp-2">{s.description}</span>
                  <span className="mt-auto flex items-center justify-between text-[13px]">
                    <span className="font-bold text-[#333] dark:text-white">{formatPriceCents(s.options[0].priceCents)}{s.options.length > 1 ? "+" : ""}</span>
                    <span className="text-[#DF3131] font-bold uppercase tracking-[0.08em]">Choose →</span>
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {step === 1 && service && option && (
          <section aria-label="Service options and details" className="max-w-3xl mx-auto">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div>
                <p className="text-[11px] font-bold tracking-[0.15em] uppercase text-[#DF3131]">{service.category}</p>
                <h2 className="font-heading font-black text-[24px] sm:text-[28px] text-[#333] dark:text-white uppercase tracking-[0.05em]">{service.name}</h2>
              </div>
              <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                <Link href={`/services/${service.slug}`} className="flex-1 sm:flex-none text-center px-3 sm:px-4 py-2 border border-[#E2E2E2] dark:border-[#444] text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.06em] sm:tracking-[0.08em] text-[#555] dark:text-[#ddd] hover:border-[#DF3131]">
                  Info &amp; Pricing
                </Link>
                <button type="button" onClick={() => setStep(0)} className="flex-1 sm:flex-none text-center px-3 sm:px-4 py-2 border border-[#E2E2E2] dark:border-[#444] text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.06em] sm:tracking-[0.08em] text-[#555] dark:text-[#ddd] hover:border-[#DF3131] whitespace-nowrap">
                  Change Service
                </button>
              </div>
            </div>

            <fieldset className="mb-8">
              <legend className="text-[13px] font-heading font-bold tracking-[0.08em] uppercase text-[#333] dark:text-[#ddd] mb-3">Choose an option *</legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {service.options.map((o) => (
                  <label key={o.id} className={`flex items-start gap-3 p-4 border cursor-pointer transition-colors ${optionId === o.id ? "border-[#DF3131] bg-[#fff7f7] dark:bg-[#3a2222]" : "border-[#E2E2E2] dark:border-[#444] hover:border-[#DF3131]"}`}>
                    <input type="radio" name="service-option" checked={optionId === o.id} onChange={() => setOptionId(o.id)} className="mt-1 w-4 h-4 shrink-0 accent-[#DF3131]" />
                    <span className="flex-1">
                      <span className="block font-bold text-[14px] text-[#333] dark:text-white">{o.name}</span>
                      {o.note && <span className="block text-[12px] text-[#666] dark:text-[#aaa] mt-1">{o.note}</span>}
                      <span className="block font-heading font-black text-[16px] text-[#DF3131] mt-1">{formatPriceCents(o.priceCents)}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            {service.addons && service.addons.length > 0 && (
              <fieldset className="mb-8">
                <legend className="text-[13px] font-heading font-bold tracking-[0.08em] uppercase text-[#333] dark:text-[#ddd] mb-3">Add-ons (optional)</legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {service.addons.map((a) => (
                    <label key={a.id} className={`flex items-center gap-3 p-3 border cursor-pointer ${addonIds.includes(a.id) ? "border-[#DF3131]" : "border-[#E2E2E2] dark:border-[#444]"}`}>
                      <input type="checkbox" checked={addonIds.includes(a.id)} onChange={() => toggleAddon(a.id)} className="accent-[#DF3131] w-4 h-4 shrink-0" />
                      <span className="flex-1 text-[14px] text-[#333] dark:text-white">{a.name}</span>
                      <span className="text-[13px] font-bold text-[#DF3131]">+{formatPriceCents(a.priceCents)}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            {service.allowQuantity && (
              <div className="mb-8 max-w-xs">
                <label htmlFor="service-qty" className="block text-[13px] font-heading font-bold tracking-[0.08em] uppercase text-[#333] dark:text-[#ddd] mb-2">Quantity</label>
                <input id="service-qty" type="number" min={1} max={100} value={quantity} onChange={(e) => setQuantity(Math.max(1, Math.min(100, parseInt(e.target.value || "1", 10))))} className={INPUT} />
              </div>
            )}

            {(service.fields || []).length > 0 && (
              <div className="mb-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(service.fields || []).map((f) => (
                  <ServiceFieldInput key={f.name} field={f} value={fields[f.name] || ""} onChange={(v) => setFields((prev) => ({ ...prev, [f.name]: v }))} />
                ))}
              </div>
            )}

            <div className="mb-8">
              <label htmlFor="booking-notes" className="block text-[13px] font-heading font-bold tracking-[0.08em] uppercase text-[#333] dark:text-[#ddd] mb-2">
                Anything else we should know? <span className="text-[#888] font-normal normal-case tracking-normal">(optional)</span>
              </label>
              <textarea id="booking-notes" rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Tell us about your project, goals, references, timeline…" className={`${INPUT} resize-none`} />
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#E2E2E2] dark:border-[#333] pt-6">
              <button type="button" onClick={() => setStep(0)} className="flex items-center gap-2 px-6 py-3 border border-[#E2E2E2] dark:border-[#444] text-[13px] font-heading font-bold uppercase tracking-[0.08em] text-[#555] dark:text-[#ddd] hover:border-[#DF3131]">
                <FiArrowLeft aria-hidden="true" /> Back
              </button>
              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 w-full sm:w-auto">
                <span className="text-[13px] sm:text-[14px] text-[#666] dark:text-[#aaa]">Estimated total</span>
                <span className="font-heading font-black text-[20px] sm:text-[24px] text-[#DF3131]">{formatPriceCents(totalCents)}</span>
                <button type="button" onClick={() => { setError(""); setStep(2); }} className="px-5 sm:px-8 py-3 bg-[#DF3131] text-white font-heading font-bold text-[12px] sm:text-[13px] tracking-[0.06em] sm:tracking-[0.1em] uppercase whitespace-nowrap hover:bg-[#B82020] transition-colors">
                  Continue →
                </button>
              </div>
            </div>
          </section>
        )}

        {step === 2 && service && option && (
          <section aria-label="Contact and payment" className="max-w-3xl mx-auto">
            <form ref={formRef} onSubmit={(e) => { e.preventDefault(); handlePay(); }} noValidate>
              <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-8">
                <div>
                  <h2 className="font-heading font-black text-[22px] text-[#333] dark:text-white uppercase tracking-[0.05em] mb-4">Your Details</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label htmlFor="booking-name" className="block text-[12px] font-heading font-bold tracking-[0.08em] uppercase text-[#333] dark:text-[#ddd] mb-1">Full Name *</label>
                      <input id="booking-name" name="name" type="text" required value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Your name" className={INPUT} />
                    </div>
                    <div>
                      <label htmlFor="booking-email" className="block text-[12px] font-heading font-bold tracking-[0.08em] uppercase text-[#333] dark:text-[#ddd] mb-1">Email *</label>
                      <input id="booking-email" name="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@email.com" className={INPUT} />
                    </div>
                    <div>
                      <label htmlFor="booking-phone" className="block text-[12px] font-heading font-bold tracking-[0.08em] uppercase text-[#333] dark:text-[#ddd] mb-1">Phone</label>
                      <input id="booking-phone" name="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" placeholder="(213) 399-9610" className={INPUT} />
                    </div>
                    <div>
                      <label htmlFor="booking-source" className="block text-[12px] font-heading font-bold tracking-[0.08em] uppercase text-[#333] dark:text-[#ddd] mb-1">How did you hear about us?</label>
                      <select id="booking-source" name="source" value={source} onChange={(e) => setSource(e.target.value)} className={INPUT}>
                        <option value="">Select one</option>
                        <option>Instagram</option><option>TikTok</option><option>Facebook</option><option>Google Search</option><option>Friend / Referral</option><option>Event</option><option>Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="booking-promo" className="block text-[12px] font-heading font-bold tracking-[0.08em] uppercase text-[#333] dark:text-[#ddd] mb-1">Promo Code</label>
                      <input id="booking-promo" value={promoCode} onChange={(e) => setPromoCode(e.target.value.toUpperCase())} placeholder="CODE" className={INPUT} />
                      {activePromo && promoApplies && <p className="text-[12px] text-[#2e7d32] dark:text-[#6fcf73] mt-1">{activePromo.label} applied: {formatPriceCents(activePromo.price * 100)} for 1-hour {service.name}.</p>}
                      {activePromo && !promoApplies && <p className="text-[12px] text-[#DF3131] mt-1">That code is for {activePromo.service} (1-hour). It doesn&apos;t apply to this selection.</p>}
                      {!activePromo && promoCode && <p className="text-[12px] text-[#888] mt-1">That code isn&apos;t valid or has expired.</p>}
                    </div>
                    <div>
                      <label htmlFor="booking-gift" className="block text-[12px] font-heading font-bold tracking-[0.08em] uppercase text-[#333] dark:text-[#ddd] mb-1">Gift Card (optional)</label>
                      <input id="booking-gift" value={giftCode} onChange={(e) => setGiftCode(e.target.value)} placeholder="WYZ-XXXX-XXXX-XXXX-XXXX" className={INPUT} />
                      <p className="text-[11px] text-[#888] mt-1">Balance is applied on the Stripe checkout page.</p>
                    </div>
                  </div>
                </div>

                <aside className="border border-[#E2E2E2] dark:border-[#444] p-5 bg-[#fafafa] dark:bg-[#252528] h-fit">
                  <h2 className="font-heading font-black text-[16px] text-[#333] dark:text-white uppercase tracking-[0.08em] mb-4">Order Summary</h2>
                  <p className="text-[11px] font-bold tracking-[0.15em] uppercase text-[#DF3131] mb-1">{service.category}</p>
                  <p className="font-heading font-bold text-[18px] text-[#333] dark:text-white mb-3">{service.name}</p>
                  <div className="space-y-2 text-[13px] text-[#555] dark:text-[#ccc] border-t border-[#E2E2E2] dark:border-[#444] pt-3">
                    <div className="flex justify-between gap-3"><span>{option.name}</span><span className="font-bold">{formatPriceCents(promoApplies ? activePromo!.price * 100 : option.priceCents)}</span></div>
                    {addons.map((a) => (
                      <div key={a.id} className="flex justify-between gap-3"><span>{a.name}</span><span className="font-bold">+{formatPriceCents(a.priceCents)}</span></div>
                    ))}
                    {service.allowQuantity && quantity > 1 && (
                      <div className="flex justify-between gap-3"><span>Quantity</span><span className="font-bold">× {quantity}</span></div>
                    )}
                    {(fields.date || fields.time || fields.location) && (
                      <div className="border-t border-[#E2E2E2] dark:border-[#444] pt-2 mt-2 text-[12px]">
                        {fields.date && <p>Date: {fields.date}{fields.time ? ` at ${fields.time}` : ""}</p>}
                        {fields.location && <p>Location: {fields.location}</p>}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between border-t border-[#E2E2E2] dark:border-[#444] mt-4 pt-4">
                    <span className="text-[13px] font-bold uppercase tracking-[0.08em] text-[#333] dark:text-white">Total</span>
                    <span className="font-heading font-black text-[26px] text-[#DF3131]">{formatPriceCents(totalCents)}</span>
                  </div>
                  <button type="submit" disabled={loading !== ""} className="mt-5 w-full py-3.5 bg-[#DF3131] text-white font-heading font-bold text-[13px] tracking-[0.1em] uppercase hover:bg-[#B82020] transition-colors disabled:opacity-50">
                    {loading === "pay" ? "Starting secure checkout…" : totalCents === 0 ? "Confirm Free Booking" : `Pay ${formatPriceCents(totalCents)} Securely`}
                  </button>
                  {totalCents > 0 && (
                    <button type="button" onClick={handleRequest} disabled={loading !== ""} className="mt-3 w-full py-3 border-2 border-[#333] dark:border-white/40 text-[#333] dark:text-white font-heading font-bold text-[12px] tracking-[0.1em] uppercase hover:bg-[#333] hover:text-white transition-colors disabled:opacity-50">
                      {loading === "request" ? "Sending request…" : "Request First, Pay Later"}
                    </button>
                  )}
                  <p className="text-[11px] text-[#888] mt-3 text-center">Secure checkout by Stripe. Card, Apple Pay, and Google Pay accepted.</p>
                </aside>
              </div>
              <div className="mt-6 flex justify-between items-center">
                <button type="button" onClick={() => setStep(1)} className="flex items-center gap-2 px-6 py-3 border border-[#E2E2E2] dark:border-[#444] text-[13px] font-heading font-bold uppercase tracking-[0.08em] text-[#555] dark:text-[#ddd] hover:border-[#DF3131]">
                  <FiArrowLeft aria-hidden="true" /> Back
                </button>
                <p className="text-[12px] text-[#888]">Questions? info@wyzdesign.com · (213) 399-9610</p>
              </div>
            </form>
          </section>
        )}

        {/* Direct-payment fallback */}
        <div className="mt-16 border-t border-[#E2E2E2] dark:border-[#333] pt-8">
          <h2 className="text-center font-heading font-bold text-[16px] tracking-[0.1em] uppercase text-[#333] dark:text-[#e0e0e0] mb-4">Prefer to Pay Directly?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl mx-auto text-center text-[13px]">
            <div className="border border-[#E2E2E2] dark:border-[#444] p-4">
              <p className="font-bold text-[#333] dark:text-white mb-1">Cash App</p>
              <p className="text-[#666] dark:text-[#bbb]">Business: <span className="font-mono font-bold text-[#DF3131]">WYZdesignLLC</span></p>
            </div>
            <div className="border border-[#E2E2E2] dark:border-[#444] p-4">
              <p className="font-bold text-[#333] dark:text-white mb-1">Venmo</p>
              <p className="text-[#666] dark:text-[#bbb]">Business: <span className="font-mono font-bold text-[#DF3131]">@WYZdesign</span></p>
            </div>
            <div className="border border-[#E2E2E2] dark:border-[#444] p-4">
              <p className="font-bold text-[#333] dark:text-white mb-1">PayPal</p>
              <p className="text-[#666] dark:text-[#bbb]"><span className="font-mono">paypal.me/WYZDesign</span></p>
            </div>
          </div>
          <p className="text-center text-[12px] text-[#888] mt-3">Online checkout above is instant and confirmed automatically. For direct payments, email your receipt to info@wyzdesign.com.</p>
        </div>
      </div>
    </main>
  );
}

function ServiceFieldInput({ field, value, onChange }: { field: ServiceField; value: string; onChange: (v: string) => void }) {
  const wrap = field.halfWidth ? "" : "sm:col-span-2";
  return (
    <div className={wrap}>
      <label htmlFor={`bf-${field.name}`} className="block text-[12px] font-heading font-bold tracking-[0.08em] uppercase text-[#333] dark:text-[#ddd] mb-1">
        {field.label}{field.required ? " *" : ""}
      </label>
      {field.type === "select" ? (
        <select id={`bf-${field.name}`} value={value} onChange={(e) => onChange(e.target.value)} className={INPUT} required={field.required}>
          <option value="">Select…</option>
          {(field.options || []).map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : field.type === "textarea" ? (
        <textarea id={`bf-${field.name}`} rows={3} value={value} onChange={(e) => onChange(e.target.value)} placeholder={field.placeholder} className={`${INPUT} resize-none`} required={field.required} />
      ) : (
        <input id={`bf-${field.name}`} type={field.type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={field.placeholder} className={INPUT} required={field.required} />
      )}
      {field.help && <p className="text-[11px] text-[#888] mt-1">{field.help}</p>}
    </div>
  );
}
