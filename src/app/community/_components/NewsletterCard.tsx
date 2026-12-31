"use client";

import { FiMail } from "@/components/icons/wyz-icons";
import { useState } from "react";
import toast from "react-hot-toast";
import { logger } from "@/lib/logger";
import { CheckIcon } from "@/components/icons";

export default function NewsletterCard() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.error || "Subscription failed. Please try again.");
        return;
      }
      setSubscribed(true);
      setEmail("");
    } catch (e) { logger.warn("community-page", `Newsletter subscribe failed: ${e}`); toast.error("Subscription failed. Please try again."); }
  };

  return (
    <>
      {/* Newsletter Card */}
      <div className="rounded-lg overflow-hidden border border-[#E2E2E2] dark:border-[#333] bg-white dark:bg-[#252528] mb-10">
        <div className="p-6 sm:p-8 flex flex-col items-center gap-6 text-center justify-center">
          <div className="w-14 h-14 rounded-full bg-[#DF3131]/10 flex items-center justify-center shrink-0">
            <FiMail className="w-6 h-6 text-[#DF3131]" />
          </div>
          <div className="flex-1 text-center">
            <h3 className="font-heading font-bold text-[18px] tracking-[0.06em] text-[#333] dark:text-[#e0e0e0] mb-1 text-center">JOIN THE NEWSLETTER</h3>
            <p className="text-[14px] text-[#666] dark:text-[#b0b0b0] text-center">Weekly drops, opportunities, and featured work. No spam.</p>
          </div>
          {subscribed ? (
            <p className="inline-flex items-center gap-1.5 text-[14px] font-bold tracking-[0.08em] text-[#2ECC71] uppercase text-center">Subscribed <CheckIcon className="w-4 h-4" /></p>
          ) : (
            <form onSubmit={handleSubscribe} className="flex justify-center w-full sm:w-auto gap-2 mx-auto">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@email.com"
                aria-label="Email address for newsletter"
                className="flex-1 min-w-0 sm:w-56 px-4 py-3 border-2 border-[#E2E2E2] dark:border-[#444] bg-white dark:bg-[#1C1C1E] text-[14px] text-[#333] dark:text-[#e0e0e0] text-center outline-none focus:border-[#DF3131] rounded-lg"
              />
              <button
                type="submit"
                className="shrink-0 px-5 py-3 bg-[#DF3131] text-white text-[12px] font-bold tracking-[0.08em] uppercase rounded-lg hover:bg-[#B82020] transition-colors"
              >
                Join
              </button>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
