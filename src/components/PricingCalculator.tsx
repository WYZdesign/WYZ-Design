"use client";

import { useState, useMemo } from "react";
import Link from "next/link";

const SERVICES = [
  { name: "Photoshoot", price: 100, unit: "hr", cat: "Photography" },
  { name: "Photo Retouching", price: 5, unit: "photo", cat: "Photography" },
  { name: "Event Photography", price: 200, unit: "3hr", cat: "Photography" },
  { name: "Graphic Design", price: 150, unit: "3hr", cat: "Design" },
  { name: "Logo Design", price: 100, unit: "3hr", cat: "Design" },
  { name: "Brand Identity Package", price: 300, unit: "6hr", cat: "Design" },
  { name: "Video Shoot", price: 200, unit: "3hr", cat: "Video" },
  { name: "Video Editing", price: 200, unit: "4hr", cat: "Video" },
  { name: "Motion Graphics", price: 150, unit: "2hr", cat: "Video" },
  { name: "Website Design", price: 500, unit: "3hr", cat: "Web" },
  { name: "SEO Audit", price: 50, unit: "session", cat: "Web" },
  { name: "Marketing Consultation", price: 50, unit: "1hr", cat: "Consultation" },
];

const PLANS = [
  { name: "Starter Pack", price: 250, value: 725 },
  { name: "Business Boost", price: 500, value: 2025 },
  { name: "Pro Plus", price: 750, value: 1425 },
  { name: "Ultimate Suite", price: 1000, value: 5000 },
];

const FAQ_ITEMS = [
  {
    q: "Do you offer custom packages?",
    a: "Absolutely. Every brand is different. If you need something specific not listed here, reach out and we'll build a custom plan that fits your needs and budget."
  },
  {
    q: "What's included in the hourly rate?",
    a: "All time quoted is billable time: shooting, editing, revisions, and delivery. We don't pad hours. You'll always know exactly what you're getting."
  },
  {
    q: "How fast can you turn a project around?",
    a: "RAW files are delivered the same day, always. Your fully edited album lands within 72 hours. You keep the entire album plus project files on request. Basic edits across the whole album are free. Individual retouches are $5 each for up to 10 photos. Order more than 10 and it drops to a flat $40 per extra batch of 10."
  },
  {
    q: "Do you offer refunds?",
    a: "We require a 50% deposit to book any service. Deposits are non-refundable within 48 hours of the scheduled session. Finished deliverables (designs, photos, videos) are non-refundable once delivered."
  },
  {
    q: "Can I cancel or reschedule?",
    a: "You can reschedule with 48+ hours notice at no charge. Cancellations within 48 hours forfeit the deposit. We understand things come up. Just give us as much notice as possible."
  },
  {
    q: "Do you work with brands outside Los Angeles?",
    a: "We're Los Angeles based and that's home base for shoots. For remote-only work (websites, design, editing, strategy) we work with clients anywhere. If you've got LA ties or you're visiting town, we'll make a shoot happen."
  },
];

function FAQAccordion({ items }: { items: typeof FAQ_ITEMS }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  return (
    <div className="divide-y divide-[#E2E2E2] dark:divide-[#444]">
      {items.map((item, i) => (
        <div key={i}>
          <button
            onClick={() => setOpenIndex(openIndex === i ? null : i)}
            className="w-full flex items-center justify-between gap-4 py-4 text-left hover:bg-[#f9f9f9] dark:hover:bg-[#1a1a1a] transition-colors px-2"
          >
            <span className="font-heading font-bold text-[14px] text-[#333] dark:text-[#e0e0e0] tracking-[0.02em]">{item.q}</span>
            <svg
              className={`w-5 h-5 text-[#DF3131] flex-shrink-0 transition-transform duration-300 ${openIndex === i ? "rotate-45" : ""}`}
              fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
          </button>
          {openIndex === i && (
            <div className="px-2 pb-4 animate-fadeIn">
              <p className="text-[13px] text-[#666] dark:text-[#aaa] leading-relaxed pl-2 border-l-2 border-[#DF3131] animate-wzFadeIn">
                {item.a}
              </p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

const GOALS = [
  { label: "I need a new look", hint: "Logo + brand identity", picks: ["Logo Design", "Brand Identity Package"] },
  { label: "I need photos + video", hint: "Shoot + edit", picks: ["Photoshoot", "Video Shoot", "Video Editing"] },
  { label: "I need a website", hint: "Site + SEO", picks: ["Website Design", "SEO Audit"] },
  { label: "I need it all", hint: "Full brand launch", picks: ["Brand Identity Package", "Photoshoot", "Video Shoot", "Website Design"] },
];

export default function PricingCalculator() {
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [showFAQ, setShowFAQ] = useState(false);

  const pickGoal = (picks: string[]) => {
    const next: Record<string, number> = {};
    picks.forEach((n) => { next[n] = 1; });
    setSelected(next);
  };
  const reset = () => setSelected({});

  const toggle = (name: string) => {
    setSelected(prev => ({
      ...prev,
      [name]: prev[name] ? 0 : 1,
    }));
  };

  const updateQty = (name: string, delta: number) => {
    setSelected(prev => ({
      ...prev,
      [name]: Math.max(0, (prev[name] || 0) + delta),
    }));
  };

  const total = useMemo(() => {
    return Object.entries(selected).reduce((sum, [name, qty]) => {
      const service = SERVICES.find(s => s.name === name);
      return sum + (service ? service.price * qty : 0);
    }, 0);
  }, [selected]);

  const activeCount = Object.values(selected).filter(q => q > 0).length;

  // Gamified meter: each plan is a level. Level unlocks when the a-la-carte
  // total reaches the plan's monthly price (that is when the plan starts to
  // cost less than buying the same work one piece at a time).
  const unlocked = PLANS.filter((p) => total >= p.price);
  const best = unlocked.length ? unlocked[unlocked.length - 1] : null;
  const next = PLANS.find((p) => total < p.price) || null;
  const maxPrice = PLANS[PLANS.length - 1].price;
  const pct = Math.min(100, (total / maxPrice) * 100);
  const saved = best ? best.value - best.price : 0;

  return (
    <div>
      <div className="bg-white dark:bg-[#252528] border border-[#E2E2E2] dark:border-[#444] rounded-2xl overflow-hidden">
        {/* Step 1 - quick start goals */}
        <div className="p-5 sm:p-6 text-center border-b border-[#E2E2E2] dark:border-[#444]">
          <p className="text-[11px] font-bold tracking-[0.25em] uppercase text-[#DF3131] mb-1">STEP 1</p>
          <h3 className="font-heading font-black text-[18px] tracking-[0.04em] text-[#333] dark:text-[#e0e0e0] mb-4">What are you trying to do?</h3>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
            {GOALS.map((g) => (
              // 2026-12-10 (Claude): globals.css forces white-space:nowrap
              // !important on every button[class*="px-"][class*="py-"] unless
              // it opts out with whitespace-normal (a sitewide rule meant to
              // keep single-line pill CTAs from wrapping). These goal buttons
              // were missing that opt-out, so on narrow screens their 2-line
              // label/hint text rendered on one forced line and bled straight
              // into the next grid cell -- the "obvious bleed" Torreé flagged.
              <button key={g.label} type="button" onClick={() => pickGoal(g.picks)}
                className="whitespace-normal px-3 py-4 border-2 border-[#E2E2E2] dark:border-[#444] hover:border-[#DF3131] hover:-translate-y-0.5 transition-all text-center">
                <span className="block font-heading font-bold text-[14px] text-[#333] dark:text-[#e0e0e0]">{g.label}</span>
                <span className="block text-[12px] text-[#666] dark:text-[#aaa] mt-1">{g.hint}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Step 2 - tweak */}
        <div className="px-5 sm:px-6 pt-5 text-center">
          <p className="text-[11px] font-bold tracking-[0.25em] uppercase text-[#DF3131] mb-1">STEP 2</p>
          <h3 className="font-heading font-black text-[18px] tracking-[0.04em] text-[#333] dark:text-[#e0e0e0]">Tap to add or remove</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-px bg-[#E2E2E2] dark:bg-[#444] mt-5 border-t border-[#E2E2E2] dark:border-[#444]">
          {SERVICES.map(service => {
            const qty = selected[service.name] || 0;
            const isActive = qty > 0;
            return (
              <div key={service.name}
                className={`p-4 bg-white dark:bg-[#252528] transition-all ${isActive ? "ring-2 ring-[#DF3131] ring-inset" : ""}`}>
                <button onClick={() => toggle(service.name)} aria-pressed={isActive}
                  className={`w-full text-left mb-2 transition-colors ${isActive ? "text-[#DF3131]" : "text-[#333] dark:text-[#e0e0e0] hover:text-[#DF3131]"}`}>
                  <p className="font-heading font-bold text-[14px] tracking-[0.02em]">{service.name}</p>
                  <p className="text-[12px] text-[#666] dark:text-[#aaa]">${service.price}/{service.unit}</p>
                </button>
                {isActive && (
                  <div className="flex items-center gap-2 mt-2">
                    <button onClick={() => updateQty(service.name, -1)} aria-label={`Remove one ${service.name}`}
                      className="w-9 h-9 border border-[#E2E2E2] dark:border-[#444] rounded flex items-center justify-center text-[#333] dark:text-[#e0e0e0] hover:border-[#DF3131] transition-colors text-base">
                      -
                    </button>
                    <span className="text-[14px] font-bold text-[#333] dark:text-[#e0e0e0] w-6 text-center">{qty}</span>
                    <button onClick={() => updateQty(service.name, 1)} aria-label={`Add one ${service.name}`}
                      className="w-9 h-9 border border-[#E2E2E2] dark:border-[#444] rounded flex items-center justify-center text-[#333] dark:text-[#e0e0e0] hover:border-[#DF3131] transition-colors text-base">
                      +
                    </button>
                    <span className="text-[12px] text-[#666] dark:text-[#aaa] ml-auto">${(service.price * qty).toLocaleString()}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Step 3 - result + savings meter */}
        <div className="p-5 sm:p-6 bg-[#f9f9f9] dark:bg-[#1a1a1a] border-t border-[#E2E2E2] dark:border-[#444] text-center">
          <p className="text-[11px] font-bold tracking-[0.25em] uppercase text-[#DF3131] mb-1">STEP 3</p>
          <p className="text-[12px] font-bold tracking-[0.1em] uppercase text-[#666] dark:text-[#aaa]">Your a la carte total</p>
          <p className="text-[2.5rem] font-heading font-black text-[#DF3131] leading-none my-1">${total.toLocaleString()}</p>
          <p className="text-[12px] text-[#666] dark:text-[#aaa] mb-5">{activeCount} service{activeCount !== 1 ? "s" : ""} selected</p>

          {/* Level meter */}
          <div className="relative h-3 bg-[#E2E2E2] dark:bg-[#333] rounded-full mx-2 mb-9" role="progressbar" aria-valuemin={0} aria-valuemax={maxPrice} aria-valuenow={Math.min(total, maxPrice)} aria-label="Plan savings meter">
            <div className="absolute inset-y-0 left-0 bg-[#DF3131] rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
            {PLANS.map((p, i) => {
              const on = total >= p.price;
              // 2026-12-09 (Claude): the price label under each tick is
              // whitespace-nowrap and was always centered under its dot
              // (left-1/2 -translate-x-1/2). The first tick sits at the very
              // left edge of the meter and the last at the very right edge
              // (mx-2 only gives it 8px of margin), so on a narrow phone
              // those two labels' centered text bled out past the card's own
              // padding. The end ticks now anchor their label to the inward
              // edge instead of centering it, so the text grows toward the
              // middle of the meter rather than off the side of the screen.
              const isFirst = i === 0;
              const isLast = i === PLANS.length - 1;
              const labelPos = isFirst ? "left-0 translate-x-0" : isLast ? "right-0 left-auto translate-x-0" : "left-1/2 -translate-x-1/2";
              return (
                <div key={p.name} className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 text-center" style={{ left: `${(p.price / maxPrice) * 100}%` }}>
                  <div className={`w-5 h-5 rounded-full border-2 transition-all ${on ? "bg-[#DF3131] border-[#DF3131] scale-125" : "bg-white dark:bg-[#252528] border-[#999]"}`} />
                  <span className={`absolute top-6 ${labelPos} whitespace-nowrap text-[10px] sm:text-[11px] font-bold tracking-[0.04em] ${on ? "text-[#DF3131]" : "text-[#666] dark:text-[#aaa]"}`}>${p.price}</span>
                </div>
              );
            })}
          </div>

          {total === 0 ? (
            <p className="text-[14px] text-[#666] dark:text-[#aaa]">Pick a goal above to get started.</p>
          ) : (
            <div className="p-4 bg-[#DF3131]/5 dark:bg-[#DF3131]/10 border border-[#DF3131]/20 rounded-lg max-w-xl mx-auto">
              {best ? (
                <>
                  <p className="text-[16px] font-heading font-bold tracking-[0.03em] text-[#333] dark:text-[#e0e0e0] mb-1">
                    {best.name} unlocked: ${best.price}/mo
                  </p>
                  <p className="text-[14px] text-[#666] dark:text-[#aaa] leading-relaxed mb-3">
                    It includes ${best.value.toLocaleString()} in services every month, which is ${saved.toLocaleString()} more than the plan costs.
                    {next ? ` Add $${(next.price - total).toLocaleString()} more of work to unlock ${next.name}.` : " You have reached the top tier."}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-[16px] font-heading font-bold tracking-[0.03em] text-[#333] dark:text-[#e0e0e0] mb-1">
                    ${(PLANS[0].price - total).toLocaleString()} away from your first plan
                  </p>
                  <p className="text-[14px] text-[#666] dark:text-[#aaa] leading-relaxed mb-3">
                    {PLANS[0].name} is ${PLANS[0].price}/mo and covers ${PLANS[0].value.toLocaleString()} in services. One-off projects like this estimate are fine too, no pressure.
                  </p>
                </>
              )}
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Link href="/services#plans" className="inline-block px-5 py-2.5 bg-[#DF3131] text-white text-[12px] font-bold tracking-[0.1em] uppercase hover:bg-[#B82020] transition-all">
                  See the plans
                </Link>
                <Link href="/booking" className="inline-block px-5 py-2.5 border-2 border-[#DF3131] text-[#DF3131] text-[12px] font-bold tracking-[0.1em] uppercase hover:bg-[#DF3131] hover:text-white transition-all">
                  Book this
                </Link>
                <button type="button" onClick={reset} className="text-[12px] underline text-[#666] dark:text-[#aaa] hover:text-[#DF3131]">Start over</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* FAQ Section */}
      <div className="mt-8 bg-white dark:bg-[#252528] border border-[#E2E2E2] dark:border-[#444] rounded-2xl overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-[#E2E2E2] dark:border-[#444]">
          {/* 2026-12-09 (Claude): previously a side-by-side row (title+desc
              on the left, button on the right) -- the title could still wrap
              to 2 lines at narrow widths even after an earlier items-start
              fix, and Torreé asked for the button to sit stacked below the
              description instead of beside it. whitespace-nowrap + a smaller
              mobile size keeps "FREQUENTLY ASKED" on one line, and the whole
              block is now a simple vertical stack: title, description,
              button -- no side-by-side row left to fight for width. */}
          <div>
            <h3 className="font-heading font-black text-[15px] sm:text-[18px] text-[#333] dark:text-[#e0e0e0] tracking-[0.03em] sm:tracking-[0.05em] whitespace-nowrap">FREQUENTLY ASKED</h3>
            <p className="text-[12px] text-[#666] dark:text-[#aaa] mt-1">Common questions about pricing and services</p>
            <button
              onClick={() => setShowFAQ(!showFAQ)}
              className={`mt-3 px-4 py-2 text-[12px] font-bold tracking-[0.1em] uppercase border-2 transition-all ${
                showFAQ
                  ? "bg-[#DF3131] text-white border-[#DF3131]"
                  : "border-[#DF3131] text-[#DF3131] hover:bg-[#DF3131] hover:text-white"
              }`}
            >
              {showFAQ ? "Hide FAQ" : "Show FAQ"}
            </button>
          </div>
        </div>
        {showFAQ && (
          <div className="p-4 sm:p-6">
            <FAQAccordion items={FAQ_ITEMS} />
            <div className="mt-6 pt-4 border-t border-[#E2E2E2] dark:border-[#444] text-center">
              <p className="text-[13px] text-[#666] dark:text-[#aaa] mb-3">Still have questions?</p>
              <Link href="/contact" className="inline-block px-6 py-2.5 bg-[#333] dark:bg-[#111] text-white text-[12px] font-bold tracking-[0.1em] uppercase hover:bg-[#DF3131] transition-all">
                Contact Us
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
