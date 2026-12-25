"use client";

import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import Image from "next/image";
import Link from "next/link";
import ScrollReveal from "@/components/ScrollReveal";
import DynamicForm from "@/components/DynamicForm";
import { trackMetaEvent } from "@/components/AnalyticsProvider";
import GyroTilt from "@/components/GyroTilt";
import PricingCalculator from "@/components/PricingCalculator";
import LeadMagnet from "@/components/LeadMagnet";
import type { FormField } from "@/components/DynamicForm";

import { CheckIcon, StarIcon } from "@/components/icons";
const FEATURES: Record<string, string[]> = {
  "Starter Pack": [
    "(1) Two-Hour Photoshoot",
    "(1) Video Promo + Editing",
    "(1) Free Graphic Design",
    "Marketing/Branding Strategy Consultations",
    "Zeal Rewards/Perks + Referral Discounts",
  ],
  "Business Boost": [
    "(3) Graphic Designs",
    "(2) Two-Hour Photoshoots",
    "(2) Promo Video Shoots",
    "Digital Printing Service (<$100)",
    "Marketing/Branding Strategy Consultations",
    "Zeal Rewards/Perks + Referral Discounts",
  ],
  "Pro Plus": [
    "(3) Two-Hour Photoshoots",
    "(3) Graphic Designs",
    "(3) Promo Video Shoots",
    "Digital Printing Service (<$250)",
    "Marketing/Branding Strategy Consultations",
    "Zeal Rewards/Perks + Referral Discounts",
  ],
  "Ultimate Suite": [
    "Professional Photoshoots (Unlimited)",
    "Graphic Designs (Unlimited)",
    "Video Promos + Editing (Unlimited)",
    "Digital Printing Service",
    "Web Design + Maintenance",
    "Marketing/Branding Strategy Consultations",
    "Event Planning Service",
    "Zeal Rewards/Perks + Referral Discounts",
  ],
};

// 2026-10-21 (Claude, totality audit): all four tier cards must share one
// card height regardless of feature-list length, or the row looks uneven
// (Starter Pack/Business Boost visibly shorter than Pro Plus/Ultimate Suite).
const MAX_FEATURE_COUNT = Math.max(...Object.values(FEATURES).map((f) => f.length));

const PLANS = [
  { name: "Starter Pack", price: "$250", value: "$725 Value", popular: false, img: "/images/services/Photography.webp" },
  { name: "Business Boost", price: "$500", value: "$2,025 Value", popular: true, img: "/images/services/Logo Design.jpg" },
  { name: "Pro Plus", price: "$750", value: "$1,425 Value", popular: false, img: "/images/services/Video Shoot.jpg" },
  { name: "Ultimate Suite", price: "$1,000", value: "$5,000+ Value", popular: false, img: "/images/services/Website Design.jpg" },
];

const PLAN_KEYS: Record<string, string> = {
  "Starter Pack": "starter",
  "Business Boost": "business",
  "Pro Plus": "pro",
  "Ultimate Suite": "ultimate",
};

const CUSTOM_PLAN_FIELDS: FormField[] = [
  { name: "fullName", label: "Full Name", type: "text", required: true, placeholder: "Your name", page: 0 },
  { name: "email", label: "Email", type: "email", required: true, placeholder: "you@email.com", page: 0 },
  { name: "phone", label: "Phone", type: "tel", placeholder: "(555) 555-5555", page: 0 },
  { name: "socialMedia", label: "Social Media", type: "text", placeholder: "@yourhandle", page: 0 },
  { name: "services_photography", label: "Photography", type: "checkbox", page: 1 },
  { name: "services_graphic", label: "Graphic Design", type: "checkbox", page: 1 },
  { name: "services_video", label: "Videography", type: "checkbox", page: 1 },
  { name: "services_printing", label: "Custom Printing", type: "checkbox", page: 1 },
  { name: "services_web", label: "Web Design", type: "checkbox", page: 1 },
  { name: "services_consultation", label: "Consultation", type: "checkbox", page: 1 },
  { name: "planType", label: "Plan Type", type: "select", options: [
    { value: "one-time", label: "One-Time Fee" },
    { value: "recurring", label: "Recurring Plan" },
    { value: "contract", label: "Contract" },
  ], page: 2 },
  { name: "startDate", label: "Start Date", type: "date", page: 2 },
  { name: "additionalInfo", label: "Additional Info", type: "textarea", placeholder: "Tell us about your needs...", page: 2 },
  { name: "keepUpdated", label: "Keep me updated on new services and promotions.", type: "checkbox", page: 2 },
];


const FEATURE_GROUPS = ["Shoots + Video", "Design + Print + Web", "Strategy + Perks"] as const;
function groupOf(f: string): (typeof FEATURE_GROUPS)[number] {
  if (/photo|video|shoot/i.test(f)) return FEATURE_GROUPS[0];
  if (/design|print|web|event/i.test(f)) return FEATURE_GROUPS[1];
  return FEATURE_GROUPS[2];
}

/** One-open-at-a-time accordion so a plan's full feature list fits the card without scrolling. */
function FeatureAccordion({ features }: { features: string[] }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="w-full max-w-xs mx-auto text-center border-t border-white/30">
      {FEATURE_GROUPS.map((g) => {
        const items = features.filter((f) => groupOf(f) === g);
        if (!items.length) return null;
        const isOpen = open === g;
        return (
          <div key={g} className="border-b border-white/30">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={(e) => { e.stopPropagation(); setOpen(isOpen ? null : g); }}
              className="w-full flex items-center justify-center gap-2 py-2.5 text-[13px] font-bold tracking-[0.06em] uppercase text-white text-center"
            >
              <span>{g} <span className="opacity-70">({items.length})</span></span>
              <span aria-hidden="true" className={`transition-transform duration-300 ${isOpen ? "rotate-45" : ""}`}>+</span>
            </button>
            {isOpen && (
              <ul className="pb-3 space-y-1.5">
                {items.map((f) => (
                  <li key={f} className="text-[14px] text-white flex items-center justify-center gap-2 text-center">
                    <span className="shrink-0"><CheckIcon /></span>{f}
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}

function PlanCard({ p, subscribe, loading }: { p: typeof PLANS[0]; subscribe: (name: string) => void; loading: string | null }) {
  const [flipped, setFlipped] = useState(false);
  const canHover = useRef(false);
  // Same tap-race guard the services/printing cards use: on touch, one tap
  // fires focus (flip true) then click (toggle), which used to cancel the
  // flip so the card appeared not to respond.
  const justFocusedRef = useRef(false);
  useEffect(() => { canHover.current = window.matchMedia("(hover: hover)").matches; }, []);

  return (
    <GyroTilt intensity={5} enableOnDesktop disabled={flipped}>
    <div
      className="relative cursor-pointer"
      style={{ perspective: "2200px", minHeight: `${360 + MAX_FEATURE_COUNT * 30}px` }}
      tabIndex={0}
      onFocus={() => { justFocusedRef.current = true; setFlipped(true); }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setFlipped(false); }}
      onMouseEnter={() => { if (canHover.current) setFlipped(true); }}
      onMouseLeave={() => { if (canHover.current) setFlipped(false); }}
      onClick={() => {
        if (justFocusedRef.current) { justFocusedRef.current = false; return; }
        setFlipped(f => !f);
      }}
    >
      {/* Front */}
      <div className={`absolute inset-0 transition-all duration-700 ease-in-out`} style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", transform: flipped ? "rotateY(-180deg)" : "rotateY(0deg)" }}>
        <div className="relative w-full h-full overflow-hidden border border-[#E2E2E2] dark:border-[#444] hover:border-[#DF3131] transition-all duration-300 shadow-sm hover:shadow-xl hover:shadow-[#DF3131]/10">
          <Image src={p.img} alt={p.name} fill sizes="(max-width:640px) 100vw, 25vw" className="object-cover" />
          <div className="absolute inset-0 bg-black/80" />
          <div className="absolute inset-0 flex items-center justify-center z-10 px-6 text-center">
            <h3 className="font-heading font-black text-white text-[26px] tracking-[0.06em] text-center drop-shadow-lg uppercase">{p.name}</h3>
          </div>
        </div>
      </div>
      {/* Back */}
      <div
        className="absolute inset-0 transition-all duration-700 ease-in-out"
        style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", transform: flipped ? "rotateY(0deg)" : "rotateY(180deg)" }}
      >
        <div className={`w-full h-full bg-[#DF3131] text-white p-6 flex flex-col items-center justify-center gap-4 overflow-y-auto relative ${
          p.popular ? "border-[4px] border-[#DF3131]" : ""
        }`}>
          <div className="relative z-10 text-center">
            {p.popular && (
              <div className="inline-block bg-white text-[#DF3131] text-[12px] font-bold px-4 py-1 tracking-[0.08em] mb-3"><StarIcon className="inline w-[1em] h-[1em] -mt-0.5 mr-1" /> MOST POPULAR</div>
            )}
            <h3 className="font-heading font-black text-white text-[22px] tracking-[0.03em] mb-3">{p.name}</h3>
            <div className="mb-4">
              <span className="text-[40px] font-black text-white">{p.price}</span>
              <span className="text-white text-sm">/mo</span>
            </div>
            <p className="text-white text-[14px] mb-2">{p.value}</p>
            <p className="text-white text-[12px] mb-3">Billed monthly, cancel anytime</p>
            <FeatureAccordion features={FEATURES[p.name]} />
          </div>
          <div className="relative z-10">
            <button onClick={(e) => { e.stopPropagation(); subscribe(p.name); }} disabled={loading === p.name} className="block w-full text-center px-8 py-3 bg-white text-[#111] text-[12px] sm:text-[14px] font-bold tracking-[0.08em] hover:bg-[#DF3131] hover:text-white transition-all disabled:opacity-50">
              {loading === p.name ? "Loading..." : "SUBSCRIBE"}
            </button>
          </div>
        </div>
      </div>
    </div>
    </GyroTilt>
  );
}

export default function PlansPage() {
  const [loading, setLoading] = useState<string | null>(null);

  async function subscribe(planName: string) {
    const key = PLAN_KEYS[planName];
    if (!key) return;
    setLoading(planName);
    try {
      // Referral attribution from share links (/plans?ref=CODE)
      const ref = new URLSearchParams(window.location.search).get("ref") || undefined;
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "subscription", plan: key, ref }),
      });
      const data = await res.json();
      if (data.url) {
        trackMetaEvent("InitiateCheckout", { value: planName });
        window.location.href = data.url;
      } else {
        toast.error(data.error || "Checkout failed. Make sure Stripe is configured.");
      }
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(null);
    }
  }

  return (
    <section id="plans" className="pb-12 bg-white dark:bg-[#1C1C1E] scroll-mt-24">
      <div className="max-w-[115rem] mx-auto px-6 lg:px-12 pt-12">

        {/* Section title */}
        <div className="text-center mb-2">
          <span className="text-[11px] font-bold tracking-[0.25em] uppercase text-[#DF3131] block mb-2">MONTHLY SUBSCRIPTIONS</span>
          <h2 className="text-[1.75rem] sm:text-[2.25rem] md:text-[2.75rem] font-heading font-black tracking-[0.08em] uppercase text-[#333] dark:text-[#e0e0e0] mb-3">PLANS + PRICING</h2>
          <p className="text-[#666] dark:text-[#aaa] text-[15px] max-w-lg mx-auto">Pick a monthly plan, or build your own. Hover or tap a card to see what is inside.</p>
        </div>

        {/* Plan Cards */}
        <ScrollReveal animation="fadeUp" delay={0.1}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
          {PLANS.map((p) => (
            <PlanCard key={p.name} p={p} subscribe={subscribe} loading={loading} />
          ))}
        </div>
        </ScrollReveal>


        {/* Monthly Retainer (ruleset 13c) — 3-month terms, assessed per client */}
        <ScrollReveal animation="fadeUp" delay={0.1}>
          <div className="mt-10 border border-[#E2E2E2] dark:border-[#444] bg-white dark:bg-[#252528] p-6 sm:p-8">
            <div className="text-center mb-4">
              <span className="text-[11px] font-bold tracking-[0.25em] uppercase text-[#DF3131] block mb-2">RECURRING PARTNERSHIP</span>
              <h2 className="text-[1.5rem] sm:text-[1.75rem] md:text-[2rem] font-heading font-black tracking-[0.08em] uppercase text-[#333] dark:text-[#e0e0e0]">MONTHLY RETAINER</h2>
            </div>
            <p className="text-[#666] dark:text-[#aaa] text-[15px] leading-relaxed text-center max-w-2xl mx-auto mb-4">
              For businesses, artists, and labels that need ongoing content instead of a one-off shoot: a bundled monthly
              retainer covering website, video, photo, graphics, and creative strategy — assessed per client.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
              <div className="p-4 border border-[#E2E2E2] dark:border-[#444]">
                <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#DF3131] mb-1">3-Month Terms</p>
                <p className="text-[13px] text-[#666] dark:text-[#aaa]">Flat rate for the term, renewed every 3 months.</p>
              </div>
              <div className="p-4 border border-[#E2E2E2] dark:border-[#444]">
                <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#DF3131] mb-1">$200–$500/mo Starter</p>
                <p className="text-[13px] text-[#666] dark:text-[#aaa]">Individual artists and smaller businesses. Higher for established cashflow businesses.</p>
              </div>
              <div className="p-4 border border-[#E2E2E2] dark:border-[#444]">
                <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#DF3131] mb-1">Renewal</p>
                <p className="text-[13px] text-[#666] dark:text-[#aaa]">After each term we review and either hold or step up ~50% for the next term.</p>
              </div>
            </div>
            <div className="text-center mt-5">
              <Link href="/booking" className="inline-block bg-[#DF3131] text-white px-6 py-3 font-heading font-bold tracking-[0.12em] uppercase text-[12px] hover:bg-[#B82020] transition-colors">
                ASK ABOUT A RETAINER
              </Link>
            </div>
          </div>
        </ScrollReveal>

        {/* Auto-renew disclaimer */}
        <p className="mt-8 text-[12px] text-[#666] dark:text-[#aaa] text-center w-4/5 mx-auto leading-relaxed">
          All subscription plans auto-renew monthly. You can cancel at any time by contacting our
          customer support team or through your online account. If you cancel before the end of your current
          subscription period, your subscription will still be active until the end of the current period, and
          unless required by law you won&apos;t receive a refund for any unused portion. If you cancel within
          your first 14 days and no work has begun, we refund that first monthly charge in full.
        </p>

        {/* Interactive Pricing Calculator */}
        <ScrollReveal animation="fadeUp" delay={0.1}>
          <section className="section-gap border-t border-[#E2E2E2] dark:border-[#444]">
            <div className="max-w-4xl mx-auto px-6">
              <div className="text-center mb-8">
                <span className="text-[11px] font-bold tracking-[0.25em] uppercase text-[#DF3131] block mb-2">ESTIMATE YOUR COST</span>
                <h2 className="text-[1.5rem] sm:text-[1.75rem] md:text-[2rem] lg:text-[2.5rem] font-heading font-black tracking-[0.08em] uppercase text-[#333] dark:text-[#e0e0e0] mb-2">PRICING CALCULATOR</h2>
                <p className="text-[#666] dark:text-[#aaa] text-[14px]">Pick what you need. See what it costs. No surprises.</p>
              </div>
              <PricingCalculator />
            </div>
          </section>
        </ScrollReveal>

        {/* Build Your Own Plan */}
        <div className="mt-10 border border-[#E2E2E2] dark:border-[#444] bg-white dark:bg-[#252528] p-6">
          <h2 className="text-[1.5rem] sm:text-[1.75rem] md:text-[2rem] lg:text-[2.5rem] font-heading font-bold text-[#333333] dark:text-[#e0e0e0] tracking-[0.1em] text-center mb-4">BUILD YOUR OWN PLAN</h2>
          <DynamicForm
            fields={CUSTOM_PLAN_FIELDS}
            formType="custom-plan"
            submitLabel="SUBMIT"
            className="max-w-2xl mx-auto"
            paginated
          />
        </div>
      </div>

      {/* Detached lead magnet: full-bleed, same gradient as the page hero */}
      <LeadMagnet />
    </section>
  );
}
