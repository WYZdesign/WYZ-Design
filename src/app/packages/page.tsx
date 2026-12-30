"use client";

import { useState } from "react";
import Link from "next/link";

type Pkg = {
  id: string;
  name: string;
  price: string;
  note?: string;
  desc: string;
  href?: string;
  featured?: boolean;
};

const PACKAGES: Pkg[] = [
  {
    id: "paid_diagnostic",
    name: "15-Min Paid Diagnostic",
    price: "$50",
    desc: "A focused 15-minute call to diagnose what is blocking your brand, site, or content and what to fix first.",
    href: "https://buy.stripe.com/fZubJ02Dy82zeR4ewObZe05",
  },
  {
    id: "brand_portrait",
    name: "Brand & Portrait Package",
    price: "$650",
    desc: "Brand identity and professional portraits built together so your look and your images match.",
    href: "https://buy.stripe.com/dRm14mfqk4Qn5guagybZe00",
  },
  {
    id: "event_coverage",
    name: "Event Coverage + Promo Engine",
    price: "$1,200",
    desc: "Full event photo and video coverage plus promo content to keep the night working after it ends.",
    href: "https://buy.stripe.com/00wbJ00vq5Ur9wKbkCbZe03",
  },
  {
    id: "web_brand_launch",
    name: "Web + Brand Launch",
    price: "$1,500",
    desc: "Custom website and brand identity built together, ready to launch and show your work properly.",
    href: "https://buy.stripe.com/8x27sK7XS96D5gu0FYbZe01",
    featured: true,
  },
  {
    id: "monthly_retainer",
    name: "Monthly Retainer",
    price: "$500/mo",
    note: "3-month minimum",
    desc: "Ongoing photo, video, graphics, web updates, and creative strategy for brands and artists that ship every month.",
    href: "https://buy.stripe.com/00wcN4ba45UreR460ibZe02",
  },
  {
    id: "ai_setup",
    name: "Private AI / Knowledge Base Setup",
    price: "$2,500",
    desc: "A private AI setup trained on your own docs, brand, and how you work, built for your team.",
    href: "https://buy.stripe.com/8x228qce882zgZc0FYbZe04",
  },
  {
    id: "full_campaign",
    name: "Full Campaign / Growth Bundle",
    price: "$10,000",
    desc: "The full WYZ Design build: brand, photography, video, website, and a complete multi-channel launch.",
    href: "https://buy.stripe.com/3cIcN4ce85Ur7oCcoGbZe06",
  },
  {
    id: "ai_brain_starter",
    name: "Private Second Brain - Starter",
    price: "$1,200",
    desc: "A focused personal knowledge system built around your core docs and brand assets, for solo practitioners and small teams.",
    href: "#",
  },
  {
    id: "ai_brain_full",
    name: "Private Second Brain - Full",
    price: "$7,500",
    desc: "Complete private second brain built on your full body of work, team practices, and creative process.",
    href: "#",
  },
];

export default function PackagesPage() {
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const handleCheckout = async (id: string, serviceName: string, servicePrice: number) => {
    setError("");
    setLoadingId(id);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "service",
          serviceName,
          servicePrice,
        }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        setError(data.error || "Checkout failed. Make sure Stripe is configured.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <main className="min-h-screen bg-white dark:bg-[#111] pb-20 pt-28 lg:pt-36 px-5 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-[#DF3131] font-heading font-bold tracking-[0.25em] uppercase text-[11px] sm:text-[12px] mb-3">Work With WYZ Design</p>
          <h1 className="font-heading font-black uppercase tracking-[0.08em] text-[#333] dark:text-white text-[1.75rem] sm:text-[2.4rem] lg:text-[3rem] mb-4 leading-tight">Packages</h1>
          <span className="wz-gold-rule mb-4" aria-hidden="true" />
          <p className="text-[15px] sm:text-base text-[#666] dark:text-white/60 max-w-2xl mx-auto leading-relaxed">
            Pick the package that fits where you are right now. Secure checkout through Stripe. Not sure which one? Book a free 30-minute consult.
          </p>
        </div>
        {error && (
          <p className="mb-6 text-center text-[13px] text-[#DF3131]">{error}</p>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {PACKAGES.map((p) => (
            <div
              key={p.id}
              className={`flex flex-col border p-6 sm:p-7 bg-white dark:bg-[#1a1a1a] text-center ${
                p.featured
                  ? "border-[#DF3131] shadow-lg shadow-[#DF3131]/10"
                  : "border-[#E2E2E2] dark:border-white/10"
              }`}
            >
              <div className="flex-1 text-center">
                <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#DF3131] mb-2">
                  {p.note || "One-time package"}
                </p>
                <h2 className="font-heading font-bold uppercase tracking-[0.06em] text-[#333] dark:text-white text-[1.05rem] sm:text-[1.15rem] mb-2">
                  {p.name}
                </h2>
                <p className="font-heading font-black text-[#333] dark:text-white text-[1.75rem] leading-none mb-3">
                  {p.price}
                </p>
                <p className="text-[14px] text-[#666] dark:text-white/65 leading-relaxed">
                  {p.desc}
                </p>
              </div>
              <div className="mt-6 text-center">
                {p.id === "ai_brain_starter" ? (
                  <button
                    onClick={() => handleCheckout("ai_brain_starter", "ai_brain_starter", 1200)}
                    disabled={loadingId === "ai_brain_starter"}
                    className="inline-block w-full text-center px-5 py-3 bg-[#DF3131] text-white font-heading font-bold tracking-[0.12em] uppercase text-[12px] hover:bg-[#B82020] transition-colors disabled:opacity-50"
                  >
                    {loadingId === "ai_brain_starter" ? "Loading..." : `Buy ${p.price}`}
                  </button>
                ) : p.id === "ai_brain_full" ? (
                  <button
                    onClick={() => handleCheckout("ai_brain_full", "ai_brain_full", 7500)}
                    disabled={loadingId === "ai_brain_full"}
                    className="inline-block w-full text-center px-5 py-3 bg-[#DF3131] text-white font-heading font-bold tracking-[0.12em] uppercase text-[12px] hover:bg-[#B82020] transition-colors disabled:opacity-50"
                  >
                    {loadingId === "ai_brain_full" ? "Loading..." : `Buy ${p.price}`}
                  </button>
                ) : (
                  <a
                    href={p.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-block text-center px-5 py-3 font-heading font-bold tracking-[0.12em] uppercase text-[12px] transition-colors ${
                      p.featured
                        ? "bg-[#DF3131] text-white hover:bg-[#B82020]"
                        : "border-2 border-[#333] dark:border-white/40 text-[#333] dark:text-white hover:bg-[#333] hover:text-white dark:hover:bg-white dark:hover:text-[#111]"
                    }`}
                  >
                    {p.id === "monthly_retainer" ? "Start retainer" : `Buy ${p.price}`}
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-12 text-center">
          <p className="text-[15px] text-[#666] dark:text-white/60 mb-4">
            Want a custom scope or a monthly plan that is not listed here?
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/booking?service=consultation"
              className="inline-block bg-[#DF3131] text-white px-6 py-3 font-heading font-bold tracking-[0.12em] uppercase text-[12px] hover:bg-[#B82020] transition-colors"
            >
              Book a free consult
            </Link>
            <a
              href="mailto:info@wyzdesign.com"
              className="inline-block border-2 border-[#333] dark:border-white/40 text-[#333] dark:text-white px-6 py-3 font-heading font-bold tracking-[0.12em] uppercase text-[12px] hover:bg-[#333] hover:text-white transition-colors"
            >
              Email info@wyzdesign.com
            </a>
          </div>
          <p className="text-[13px] text-[#777] dark:text-white/50 mt-5">
            Need a single service or a custom quote instead?{" "}
            <Link href="/services" className="text-[#DF3131] underline underline-offset-2">
              See all services
            </Link>
            .
          </p>
        </div>
      </div>
    </main>
  );
}