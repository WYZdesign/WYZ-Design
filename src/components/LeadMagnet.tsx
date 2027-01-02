"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { FiArrowRight, FiCheck } from "@/components/icons/wyz-icons";

export default function LeadMagnet() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) return;
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error("Subscription failed");
      toast.success("You're on the list!");
      setDone(true);
    } catch {
      toast.error("Something went wrong. Try again.");
    }
  };

  if (done) {
    return (
      <section className="relative overflow-hidden section-gap hero-grad-services mt-12 wyz-lead-magnet">
      <div className="absolute inset-0 bg-black/20" aria-hidden="true" />
        <div className="relative z-10 max-w-2xl mx-auto px-6 text-center text-white">
          <FiCheck className="w-10 h-10 mx-auto mb-3" />
          <h3 className="text-2xl font-heading font-bold mb-2">You're on the list</h3>
          <p className="text-white/80 text-sm">Check your inbox and tap the confirm button. Your free brand audit guide is in that email.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="relative overflow-hidden section-gap hero-grad-services mt-12 wyz-lead-magnet">
      <div className="absolute inset-0 bg-black/20" aria-hidden="true" />
      <div className="relative z-10 max-w-2xl mx-auto px-6 text-center text-white">
        <h3 className="text-xl sm:text-2xl font-heading font-bold mb-2 break-words">Free Brand Audit Guide</h3>
        <p className="text-white text-sm mb-6 max-w-md mx-auto">
          7 scored questions, real stats, and a 30-day fix plan. A 12-page guide to find what your brand is missing.
        </p>
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2 max-w-sm mx-auto w-full">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your email"
            aria-label="Email address"
            required
            className="flex-1 px-4 py-3 text-sm text-zinc-900 bg-white rounded-lg outline-none text-center"
          />
          <button type="submit" className="px-4 py-3 bg-zinc-900 hover:bg-black text-white text-sm font-bold rounded-lg transition-colors flex items-center gap-1">
            Send <FiArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </section>
  );
}
