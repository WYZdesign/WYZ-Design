"use client";

import { useState } from "react";
import Image from "next/image";
import { optimizedImageUrl } from "@/lib/optimized-image";
import { VideoSources } from "@/lib/video-sources";
import Link from "next/link";
import { FiTwitter, FiFacebook, FiInstagram, FiLinkedin, FiYoutube, FiArrowRight, FiMapPin, FiPhone, FiMail } from "@/components/icons/wyz-icons";
import toast from "react-hot-toast";
import { FaTiktok } from "react-icons/fa6";
import { trackMetaEvent } from "@/components/AnalyticsProvider";
import { useZeal } from "@/components/ZealProvider";
import { useIsDesktopViewport } from "@/lib/utils";

const SITEMAP = {
  Services: [
    { href: "/photography", label: "Photography" },
    { href: "/designs", label: "Graphic Design" },
    { href: "/services#web-design", label: "Web Design" },
    { href: "/printing", label: "Custom Printing" },
    { href: "/events", label: "Event Planning" },
    { href: "/services", label: "All Services" },
  ],
  Company: [
    { href: "/about", label: "About" },
    { href: "/about", label: "Our Brands" },
    { href: "/services#plans", label: "Pricing" },
    { href: "/packages", label: "Packages" },
    { href: "/merch", label: "Merch Store" },
    { href: "/loyalty#gift-card", label: "Gift Cards" },
    { href: "/loyalty", label: "Rewards" },
    { href: "/loyalty#referral", label: "Referral Program" },
    { href: "/featured-artist", label: "Featured Artist" },
    { href: "/blog", label: "Blog" },
    { href: "/contact", label: "Contact" },
    { href: "/community", label: "Community" },
  ],
  Legal: [
    { href: "/legal/privacy", label: "Privacy Policy" },
    { href: "/legal/terms", label: "Terms & Conditions" },
    { href: "/legal/refund", label: "Refund Policy" },
    { href: "/legal/shipping", label: "Shipping Policy" },
    { href: "/legal/copyright", label: "Copyright Notice" },
  ],
};

const SOCIALS = [
  { icon: FiInstagram, href: "https://www.instagram.com/wyzdesign/", label: "Instagram" },
  { icon: FiTwitter, href: "https://x.com/WYZdesign", label: "X" },
  { icon: FaTiktok, href: "https://www.tiktok.com/@wyzdesign", label: "TikTok" },
  { icon: FiYoutube, href: "https://www.youtube.com/channel/UCfd75GcUKsGqWo-sgSQjZBg", label: "YouTube" },
  { icon: FiFacebook, href: "https://www.facebook.com/wyzdesign", label: "Facebook" },
  { icon: FiLinkedin, href: "https://www.linkedin.com/in/torre%C3%A9-harris-11180b89/", label: "LinkedIn" },
];

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [subscribing, setSubscribing] = useState(false);
  const { earn } = useZeal();
  // 2026-12-20 (Claude): same fix as Navbar.tsx -- `hidden lg:block` only
  // hides the video visually, it still downloads and plays behind the
  // poster on mobile. Gate the element itself so it doesn't mount below
  // the lg breakpoint.
  const isDesktop = useIsDesktopViewport();
  const h = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    setSubscribing(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok && data.success) { setSubscribed(true); setEmail(""); toast.success("Subscribed! Check your inbox."); trackMetaEvent("Subscribe"); void earn("subscribe-newsletter"); }
      else { toast.error(data.error || "Subscription failed. Please try again."); }
    } catch { toast.error("Network error. Please try again."); }
    finally { setSubscribing(false); }
  };

  // overflow-hidden keeps the scale(1.18) footer video clipped inside its own
  // section so it can never bleed upward over the newsletter bar.
  const footerBg = "relative overflow-hidden bg-[#111] dark:bg-[#111]";
  const videoBg = (
    <>
      <div className="absolute inset-0 wyz-red-gradient dark:wyz-red-gradient-light" />
      {isDesktop && (
        <video poster={optimizedImageUrl("/images/hero-footer.jpg", 1200)} className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: "left top", transform: "scale(1.18)" }} autoPlay muted loop playsInline preload="none"><VideoSources src="/videos/wyz-nav-bg-new.mp4" /></video>
      )}
      <div className="absolute inset-0 bg-black/15 dark:bg-black/15" />
      <div className="absolute inset-0" style={{ background: "linear-gradient(to right, rgba(0,0,0,0) 40%, rgba(0,0,0,0.6) 70%, rgba(0,0,0,0.98) 100%)" }} />
    </>
  );
  const textPrimary = "text-white dark:text-white";
  const textSecondary = "text-white/70 dark:text-white/70";
  const textMuted = "text-white/50 dark:text-white/50";
  const textLink = "text-white/60 dark:text-white/60 hover:text-white dark:hover:text-white";
  const headingColor = "text-white dark:text-white";
  const borderColor = "border-white/10 dark:border-white/10";
  const socialBorder = "border-white/15 dark:border-white/15";
  const socialText = "text-white/60 dark:text-white/60";
  const copyrightColor = "text-white/40 dark:text-white/40";
  const precisionColor = "text-white/30 dark:text-white/30";

  return (
    <footer aria-label="Site footer" data-chat-avoid className="relative overflow-hidden bg-[#111] dark:bg-[#111]">
      <div aria-hidden="true" className="h-px w-full bg-gradient-to-r from-transparent via-[#C9A227]/70 to-transparent" />
      {/* Newsletter banner */}
      <div className="bg-[#111] dark:bg-[#111]">
        <div className="max-w-[115rem] mx-auto px-6 lg:px-12 py-20 sm:py-24 lg:py-32 flex flex-col md:flex-row items-center justify-between gap-10 md:gap-16">
          <div className="text-center md:text-left">
            <h3 className="text-white dark:text-white font-heading font-bold text-xl sm:text-2xl tracking-[0.08em] whitespace-nowrap text-center md:text-left">STAY IN THE LOOP</h3>
            {/* 2026-12-25 (Claude): every h1-h6 is forced text-align:center
                site-wide by a global base rule in globals.css with no opt-out,
                which beats an *inherited* alignment from a parent every time
                (an inherited value has zero CSS specificity, so even a bare
                h3{text-align:center} tag-selector rule always wins over it).
                The wrapping div above is text-center md:text-left, and the
                paragraph below it correctly follows that (plain elements
                inherit normally) -- but this heading, having no text-align
                class of its own, stayed forced-centered at every width,
                including desktop, while the paragraph beneath it correctly
                went left-aligned there: a centered title sitting over
                left-aligned body copy on every single page (this footer is
                global). Matching the wrapper's own responsive classes
                directly on the heading (a Tailwind class always outranks a
                plain-tag rule by specificity) fixes it at every breakpoint. */}
            <p className={`${textSecondary} text-[14px] mt-1`}>Get exclusive updates, promotions, and behind-the-scenes content.</p>
            {/* 2026-12-09 (Claude): flex-wrap let this row break onto a second
                line on narrow phones (confirmed on iPhone 13). Smaller icons +
                a tighter gap keep all six comfortably under the available
                width, and flex-nowrap means it can never wrap again even if a
                7th icon is added later; overflow-x-auto is just a safety net
                so nothing gets clipped on an even narrower device. */}
            <div className="flex flex-nowrap items-center overflow-x-auto no-scrollbar justify-center md:justify-start gap-2 sm:gap-3 mt-5 pb-8 sm:pb-10">
              {SOCIALS.map((s, i) => (
                <a key={i} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}
                  className={`shrink-0 h-9 w-9 sm:h-11 sm:w-11 flex items-center justify-center border ${socialBorder} ${socialText} hover:border-white hover:text-white hover:bg-white/10 transition-all rounded-full`}>
                  <s.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </a>
              ))}
            </div>
          </div>
          <form onSubmit={h} className="flex flex-col sm:flex-row w-full max-w-full mx-auto md:mx-0 md:w-auto md:max-w-md gap-2">
            <input
              placeholder="Enter your email"
              aria-label="Email address for newsletter"
              value={email}
              onChange={e => setEmail(e.target.value)}
              data-kp-light
              className="flex-1 w-full px-4 py-3 bg-white text-[14px] text-[#333] placeholder:text-[#757575] focus:outline-none focus:border-white border-2 border-white text-center md:text-left"
            />
            <button type="submit" disabled={subscribing} data-kp-light className="px-6 py-3 bg-[#DF3131] text-white text-[13px] font-bold tracking-[0.1em] hover:bg-white hover:text-[#111] transition-all flex items-center justify-center gap-2 whitespace-nowrap shrink-0 border-2 border-[#DF3131] disabled:opacity-50 disabled:cursor-not-allowed">
              {subscribed ? "THANKS!" : subscribing ? "SUBSCRIBING..." : "SUBSCRIBE"} <FiArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Main footer */}
      <div className={footerBg}>
        {videoBg}
        <div className="relative max-w-[115rem] mx-auto px-6 lg:px-12 py-14">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 sm:gap-8 lg:gap-10">
            {/* Brand */}
            <div className="lg:col-span-2">
              <Link href="/" className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded flex items-center justify-center shrink-0">
                  <Image src="/wyz-crown-square.png" alt="WYZ Crown" width={24} height={24} className="object-contain" loading="lazy" />
                </div>
                <span className={`${textPrimary} font-heading font-bold text-xl`}>WYZ <span className="text-white">Design</span></span>
              </Link>
              <p className={`${textMuted} text-[14px] leading-relaxed mb-5 max-w-sm`}>Creative growth studio for artists, brands, and culture. Los Angeles based, Chicago roots. Wild vision. Zealous execution.</p>
              <div className={`mt-5 space-y-1.5 text-[14px] ${textMuted}`}>
                <p className="flex items-center gap-2"><FiPhone className="w-3.5 h-3.5" /> (213) 399-9610</p>
                <p className="flex items-center gap-2"><FiMail className="w-3.5 h-3.5" /> info@wyzdesign.com</p>
                <p className="flex items-center gap-2"><FiMapPin className="w-3.5 h-3.5" /> Los Angeles, CA + remote anywhere</p>
              </div>
            </div>

            {/* Sitemap columns */}
            <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-6">
            {Object.entries(SITEMAP).map(([title, links]) => (
              <div key={title} className="text-center">
                <h4 className={`font-heading font-bold ${headingColor} text-[13px] tracking-[0.15em] uppercase mb-4`}>{title}</h4>
                <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 sm:block sm:space-y-2">
                  {links.map(l => (
                    <Link key={l.label} href={l.href} className={`block min-h-[44px] py-3 px-4 text-[14px] ${textLink} hover:translate-x-1 transition-all duration-200`}>{l.label}</Link>
                  ))}
                </div>
              </div>
            ))}
            </div>
          </div>

          <div className={`mt-16 pt-10 pb-8 sm:pb-10 ${borderColor} flex flex-col sm:flex-row items-center justify-between gap-3`}>
            <p className={`text-[13px] ${copyrightColor}`}>&copy; {new Date().getFullYear()} WYZ Design LLC. All rights reserved.</p>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => window.dispatchEvent(new Event("wyz:open-cookie-preferences"))}
                className={`text-[13px] py-2 ${precisionColor} hover:text-white transition-colors underline-offset-2 hover:underline`}
              >
                Cookie Preferences
              </button>
              <p className="text-[13px] wz-gold-text font-semibold">Designed &amp; built with precision.</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
