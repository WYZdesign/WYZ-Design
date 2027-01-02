"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { VideoSources } from "@/lib/video-sources";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { FiMenu as HiMenu, FiX as HiX } from "@/components/icons/wyz-icons";
import { FiChevronDown as IoChevronDown } from "@/components/icons/wyz-icons";
import { FiSun, FiMoon, FiSearch, FiZap, FiShare2, FiGift, FiCalendar, FiUser } from "@/components/icons/wyz-icons";
import { useSession, signOut } from "next-auth/react";
import MagneticElement from "@/components/MagneticElement";
import { useZeal } from "@/components/ZealProvider";
import { useCart } from "@/lib/cart";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { NAV_LINKS, MORE_GROUPS, MORE_LINKS, ALL_PAGES } from "./navbar/nav-data";
import ThemeToggle from "./navbar/ThemeToggle";
import { useIsDesktopViewport } from "@/lib/utils";

export default function Navbar() {
  const pathname = usePathname();
  // 2026-12-20 (Claude): the background video below is `hidden lg:block`
  // -- CSS-hidden on mobile, but a hidden <video autoPlay> still downloads
  // and plays. Gate the element itself so it doesn't mount (and doesn't
  // fetch) below the lg breakpoint, since it's purely decorative there.
  const isDesktop = useIsDesktopViewport();
  const { data: session } = useSession();
  const { earn, points } = useZeal();
 const { count: cartCount, setOpen: setCartOpen } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [acctPanelOpen, setAcctPanelOpen] = useState(false);
  const [openCat, setOpenCat] = useState<string | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [visible, setVisible] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<typeof ALL_PAGES>([]);
  const [searchFocused, setSearchFocused] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const logoClicksRef = useRef<number[]>([]);

  useEffect(() => { setTimeout(() => setVisible(true), 100); }, []);
  useEffect(() => { setMobileOpen(false); }, [pathname]);
  // 2026-12-30 (Torree): the mobile side-panel top section always loads
  // collapsed, never expanded, every time the menu opens.
  useEffect(() => { if (mobileOpen) setAcctPanelOpen(false); }, [mobileOpen]);
  useEffect(() => {
    if (!mobileOpen) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [mobileOpen]);
  // 2026-12-25 (Claude): per direct instruction, the page underneath must
  // not scroll or respond to touch at all while the mobile panel is open --
  // but it must NOT break the panel's own internal scrolling (flagged as a
  // real regression from a naive attempt). Plain `body.style.overflow =
  // "hidden"` alone doesn't reliably stop it on iOS Safari: touches over a
  // `position: fixed` overlay can still rubber-band-scroll the body behind
  // it. The standard fix is to also pin the body itself to `position:
  // fixed` (freezing it at its current scroll offset via a negative `top`)
  // while the panel is open, then release it and restore the exact scroll
  // position on close. This only touches <body>'s own positioning -- the
  // panel (`#mobile-navigation`) is a separate `fixed inset-0` layer with
  // its own `overflowY: auto` + `overscrollBehavior: contain` and its own
  // onWheel/onTouchMove handlers, untouched by any of this, so its internal
  // scroll keeps working exactly as before.
  useEffect(() => {
    if (!mobileOpen) {
      return;
    }
    const body = document.body;
    const scrollY = window.scrollY;
    const prev = { position: body.style.position, top: body.style.top, left: body.style.left, right: body.style.right, width: body.style.width, overflow: body.style.overflow };
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    body.style.overflow = "hidden";
    body.dataset.mobileOpen = "true";
    // Belt-and-suspenders: swallow any touchmove that isn't inside the
    // panel itself (the panel's own handlers already stop propagation for
    // moves that start inside it, so this only ever catches the background).
    const blockBackgroundTouch = (e: TouchEvent) => {
      if (!(e.target as HTMLElement | null)?.closest("[data-mobile-menu]")) {
        e.preventDefault();
      }
    };
    document.addEventListener("touchmove", blockBackgroundTouch, { passive: false });
    return () => {
      document.removeEventListener("touchmove", blockBackgroundTouch);
      body.style.position = prev.position;
      body.style.top = prev.top;
      body.style.left = prev.left;
      body.style.right = prev.right;
      body.style.width = prev.width;
      body.style.overflow = prev.overflow;
      delete body.dataset.mobileOpen;
      window.scrollTo(0, scrollY);
    };
  }, [mobileOpen]);
  useEffect(() => { if (!mobileOpen) return; const close = (e: TouchEvent | MouseEvent) => { const target = e.target as HTMLElement; if (!target.closest("[data-cat-dropdown]")) setOpenCat(null); }; document.addEventListener("touchstart", close); return () => document.removeEventListener("touchstart", close); }, [mobileOpen]);

  useEffect(() => {
    if (!searchQuery.trim()) { setSearchResults([]); return; }
    const q = searchQuery.toLowerCase();
    const matched = ALL_PAGES.filter(p =>
      p.title.toLowerCase().includes(q) ||
      p.desc.toLowerCase().includes(q) ||
      p.tags.some(t => t.includes(q))
    ).slice(0, 3);
    setSearchResults(matched);
  }, [searchQuery]);

  useEffect(() => {
    if (searchOpen && searchInputRef.current) searchInputRef.current.focus();
  }, [searchOpen]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
        setSearchQuery("");
        setSearchResults([]);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const profileRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isActive = (href: string) => pathname === href || pathname?.startsWith(href + "/");

  const handleLogoClick = () => {
    const now = Date.now();
    const recent = logoClicksRef.current.filter(t => now - t < 3000);
    recent.push(now);
    logoClicksRef.current = recent;
    if (recent.length >= 5) {
      logoClicksRef.current = [];
      void earn("logo-easter-egg");
    }
  };

  return (
    <>
      <nav aria-label="Main navigation" className={`fixed top-0 left-0 right-0 z-50 transition-all duration-700 ${visible ? "opacity-100" : "opacity-0 -translate-y-2 pointer-events-none"}`}>
        <div className="absolute inset-0 overflow-hidden wyz-red-gradient">
          {isDesktop && (
            <video className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: "center top" }} autoPlay muted loop playsInline preload="none"><VideoSources src="/videos/wyz-nav-bg-new.mp4" /></video>
          )}
        </div>
        <div className="relative z-10 mx-auto w-full px-4">
          <div className="flex items-center justify-between gap-4 lg:gap-8 h-16 lg:h-20">
            {/* Logo */}
            <MagneticElement tag="div" strength={0.2}>
            <Link href="/splash" onClick={handleLogoClick} className="flex items-center gap-2 shrink-0 relative">
              <span className="relative inline-flex">
                <span className="absolute inset-[-10px] rounded-full bg-[#DF3131]/35 blur-lg logo-glow-pulse pointer-events-none" />
                <Image src="/wyz-crown-square.png" alt="WYZ Design logo" width={48} height={48} className="relative hover:scale-[1.02] transition-transform w-[44px] h-[44px] sm:w-[48px] sm:h-[48px] lg:w-[56px] lg:h-[56px] object-contain" priority />
              </span>
            </Link>
            </MagneticElement>

            {/* Nav links */}
            <div className="hidden min-[1440px]:flex items-center">
              {NAV_LINKS.map((l) => (
                <Link key={l.href} href={l.href}
                  aria-current={isActive(l.href) ? "page" : undefined}
                  className={`px-5 py-3 text-[14px] tracking-[0.2em] font-semibold whitespace-nowrap transition-all duration-[400ms] ${
                    isActive(l.href) ? "text-white dark:text-white" : "text-white/70 dark:text-white/70 hover:text-white dark:hover:text-white hover:scale-[1.02] active:text-white/80"
                  }`}
                  style={isActive(l.href) ? { textShadow: "0 0 8px rgba(255,255,255,0.8)" } : undefined}>
                  {l.label}
                </Link>
              ))}
              <div className="relative" data-cat-dropdown onMouseEnter={() => setOpenCat("more")} onMouseLeave={() => setOpenCat(null)}>
                <button onClick={() => setOpenCat(openCat === "more" ? null : "more")} aria-expanded={openCat === "more"} aria-controls="more-navigation"
                  className={`px-5 py-3 text-[14px] tracking-[0.2em] font-semibold flex items-center gap-1 whitespace-nowrap transition-colors duration-[400ms] ${
                    MORE_LINKS.some(l => isActive(l.href)) ? "text-white dark:text-white" : "text-white/70 dark:text-white/70 hover:text-white dark:hover:text-white active:text-white/80"
                  }`}
                  style={MORE_LINKS.some(l => isActive(l.href)) ? { textShadow: "0 0 8px rgba(255,255,255,0.8)" } : undefined}>
                  M O R E <IoChevronDown className={`w-3 h-3 transition-transform ${openCat === "more" ? "rotate-180" : ""}`} />
                </button>
                <AnimatePresence>
                  {openCat === "more" && (
                    <motion.div id="more-navigation" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
                      className="absolute top-full left-1/2 -translate-x-1/2 mt-1 w-64 shadow-xl z-50 rounded-lg overflow-hidden">
                      <div className="absolute inset-0 overflow-hidden wyz-red-gradient">
                        <video className="hidden lg:block absolute inset-0 w-full h-full object-cover" style={{ objectPosition: "center top" }} autoPlay muted loop playsInline preload="none"><VideoSources src="/videos/wyz-nav-bg-new.mp4" /></video>
                      </div>
                      <div className="relative z-10 py-1">
                        {MORE_GROUPS.map((g) => (
                          <div key={g.links[0].href}>
                            {g.links.map((l) => (
                              <Link key={l.href} href={l.href}
                                aria-current={isActive(l.href) ? "page" : undefined}
                                className={`block px-5 py-2 text-center text-[13px] tracking-[0.15em] font-semibold transition-colors duration-[400ms] ${
                                  isActive(l.href) ? "text-white bg-white/10 font-bold" : "text-white/70 hover:text-white hover:bg-white/5"
                                }`}>
                                {l.label}
                              </Link>
                            ))}
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Inline Search + Login (desktop) */}
            <div className="hidden min-[1440px]:flex items-center gap-4 shrink-0" ref={searchContainerRef}>
              <div className="relative">
                <AnimatePresence initial={false}>
                  {searchOpen ? (
                    <motion.div key="search-input" initial={{ width: 0, opacity: 0 }} animate={{ width: 288, opacity: 1 }} exit={{ width: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                      className="relative h-11 overflow-hidden">
                      <input ref={searchInputRef} type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                        onFocus={() => setSearchFocused(true)} onBlur={() => setSearchFocused(false)}
                        onKeyDown={e => { if (e.key === "Enter") { const q = searchQuery.trim(); if (q) { void earn("use-search"); window.location.href = `/search?q=${encodeURIComponent(q)}`; } } if (e.key === "Escape") { setSearchOpen(false); setSearchQuery(""); setSearchResults([]); } }}
                        placeholder="Search..."
                        className="absolute inset-0 w-full pl-4 pr-11 text-[13px] border-[1.5px] border-[#DF3131] rounded-full bg-white text-[#333] placeholder:text-[#757575] outline-none transition-colors" />
                      <button onClick={() => { const q = searchQuery.trim(); if (q) { void earn("use-search"); window.location.href = `/search?q=${encodeURIComponent(q)}`; } }}
                        className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-full text-[#DF3131] hover:bg-[#DF3131]/10 transition-colors">
                        <FiSearch className="w-4 h-4" />
                      </button>
                      <AnimatePresence>
                        {searchFocused && searchResults.length > 0 && (
                          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}
                            className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-2xl border border-[#E2E2E2] overflow-hidden z-50">
                            {searchResults.map((r, i) => (
                              <Link key={i} href={r.href} onClick={() => { setSearchOpen(false); setSearchQuery(""); setSearchResults([]); }}
                                className="flex items-center justify-between px-4 py-3 hover:bg-[#DF3131]/5 transition-colors group border-b border-[#E2E2E2] last:border-b-0">
                                <div>
                                  <p className="text-[13px] font-semibold text-[#333] group-hover:text-[#DF3131] transition-colors">{r.title}</p>
                                  <p className="text-[11px] text-[#666] mt-0.5">{r.desc}</p>
                                </div>
                                <FiSearch className="w-3 h-3 text-[#666] group-hover:text-[#DF3131] transition-colors shrink-0 ml-3" />
                              </Link>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  ) : (
                    <motion.button key="search-btn" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                      onClick={() => setSearchOpen(true)}
                      aria-label="Open search"
                      className="w-11 h-11 flex items-center justify-center rounded-full border border-white/30 text-white dark:text-white hover:bg-white/10 transition-all">
                      <FiSearch className="w-4 h-4" />
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>
              {session?.user ? (
                <div ref={profileRef} className="relative shrink-0">
                  <button onClick={() => setProfileOpen(!profileOpen)}
                    aria-label="Account menu"
                    className="w-10 h-10 min-w-[44px] min-h-[44px] rounded-full overflow-hidden border-2 border-white/30 hover:border-white transition-all flex items-center justify-center bg-white/10 backdrop-blur">
                    {session.user.image ? (
                      <Image src={session.user.image} alt={session.user.name || "Account"} width={40} height={40}
                        className="w-full h-full object-cover" />
                    ) : (
                      <span className="w-8 h-8 rounded-full bg-[#DF3131] text-white flex items-center justify-center font-heading font-bold text-[14px]">
                        {session.user.name?.[0]?.toUpperCase() || "U"}
                      </span>
                    )}
                  </button>
                  <AnimatePresence>
                    {profileOpen && (
                      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
                        className="absolute top-full right-0 mt-1 w-80 shadow-xl z-50 rounded-lg overflow-hidden">
                        <div className="absolute inset-0 wyz-red-gradient" />
                        <div className="relative z-10 py-2">
                          <div className="px-4 py-3 border-b border-white/10 flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-white/30 flex items-center justify-center bg-white/10 shrink-0">
                              {session.user.image ? (
                                <Image src={session.user.image} alt={session.user.name || "Account"} width={36} height={36} className="w-full h-full object-cover" />
                              ) : (
                                <span className="w-full h-full rounded-full bg-[#DF3131] text-white flex items-center justify-center font-heading font-bold text-[13px]">
                                  {session.user.name?.[0]?.toUpperCase() || "U"}
                                </span>
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium text-white text-sm truncate">{session.user.name}</p>
                              <p className="text-xs text-white/60 truncate">{session.user.email}</p>
                            </div>
                          </div>

                          {/* Your Activity Widget */}
                          <div className="px-4 py-3 border-b border-white/10">
                            <p className="text-xs font-bold tracking-[0.15em] uppercase text-white/50 mb-2">Your Activity</p>
                            <Link href="/loyalty" onClick={() => setProfileOpen(false)}
                              className="flex items-center justify-center gap-2 px-3 py-2 text-center text-sm text-white/70 hover:text-white hover:bg-white/10 transition-all">
                              <FiZap className="w-3 h-3 text-[#DF3131]" />
                              Rewards Dashboard
                            </Link>
                            <Link href="/loyalty#referral" onClick={() => setProfileOpen(false)}
                              className="flex items-center justify-center gap-2 px-3 py-2 text-center text-sm text-white/70 hover:text-white hover:bg-white/10 transition-all">
                              <FiShare2 className="w-3 h-3 text-[#DF3131]" />
                              Referrals &amp; Earnings
                            </Link>
                          </div>

                          {/* Quick Links */}
                          <div className="px-4 py-3 border-b border-white/10">
                            <p className="text-xs font-bold tracking-[0.15em] uppercase text-white/50 mb-2">Quick Links</p>
                            <Link href="/booking" onClick={() => setProfileOpen(false)}
                              className="flex items-center justify-center gap-2 px-3 py-2 text-center text-sm text-white/70 hover:text-white hover:bg-white/10 transition-all">
                              <FiCalendar className="w-3 h-3 text-[#DF3131]" />
                              Book a Session
                            </Link>
                            <Link href="/loyalty#gift-card" onClick={() => setProfileOpen(false)}
                              className="flex items-center justify-center gap-2 px-3 py-2 text-center text-sm text-white/70 hover:text-white hover:bg-white/10 transition-all">
                              <FiGift className="w-3 h-3 text-[#DF3131]" />
                              Gift Cards
                            </Link>
                            {/* Theme Switcher - centered */}
                            <div className="pt-2 flex justify-center">
                              <ThemeSwitcher />
                            </div>
                          </div>

                          <Link href="/account/my-account" onClick={() => setProfileOpen(false)}
                            className="flex items-center justify-center gap-2 px-4 py-2 text-center text-sm text-white/70 hover:text-white hover:bg-white/10 transition-all">
                            <FiUser className="w-3 h-3 text-[#DF3131]" />
                            My Account
                          </Link>
                          <button onClick={() => signOut()}
                            className="w-full px-4 py-2 text-center text-sm text-white/70 hover:text-white hover:bg-white/10 transition-all">
                            Sign Out
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <Link href="/account/my-account" data-kp-light
                  className="px-6 py-2 text-[14px] font-semibold tracking-[0.1em] border-[1.5px] border-white rounded-full transition-all bg-white text-[#DF3131] hover:bg-[#DF3131] hover:text-white hover:border-[#DF3131] dark:bg-white dark:text-[#DF3131] dark:hover:bg-[#DF3131] dark:hover:text-white dark:border-white">
                  Login
                </Link>
              )}
                <div className="ml-2 flex items-center gap-2">
                  <ThemeSwitcher compact />
                  <ThemeToggle />
                </div>
                </div>

            <div className="min-[1440px]:hidden ml-auto flex items-center gap-3">
              <ThemeToggle />
              <button aria-label={mobileOpen ? "Close menu" : "Open menu"} aria-expanded={mobileOpen} aria-controls="mobile-navigation" className={`flex h-11 w-11 items-center justify-center text-white transition-opacity ${mobileOpen ? "pointer-events-none opacity-0" : ""}`} onClick={() => setMobileOpen(!mobileOpen)}>
                {mobileOpen ? <HiX className="w-6 h-6" /> : <HiMenu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="mobile-menu-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
            className="fixed inset-0 z-[var(--z-modal)] bg-black/60 min-[1440px]:hidden"
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="mobile-menu-panel"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "tween", duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            id="mobile-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className="fixed top-0 left-0 bottom-0 z-[var(--z-modal)] w-[82vw] max-w-[400px] bg-white dark:bg-[#1C1C1E] min-[1440px]:hidden flex flex-col pt-14 border-r border-black/10 dark:border-white/10 shadow-[24px_0_60px_-20px_rgba(0,0,0,0.65)]"
            data-mobile-menu="true"
            style={{ height: '100dvh', overflow: 'hidden', willChange: 'transform', zIndex: 'calc(var(--z-modal) + 1)' }}
            onWheel={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}>
            {/* 2027-01-02 (Torree): mirrored to the left side, ~15% wider dimmed
                gap on the right (82vw panel), close X moved to the panel's
                top-right corner, subtle and snug. The inner content scrolls on
                its own so the close X stays pinned while the menu scrolls. */}
            <button aria-label="Close menu" onClick={() => setMobileOpen(false)}
              className="absolute top-2 right-2 z-30 flex h-10 w-10 items-center justify-center text-[#999] dark:text-[#777] hover:text-[#DF3131] dark:hover:text-[#e0e0e0] active:scale-95 transition-colors">
              <HiX className="w-5 h-5" />
            </button>
            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain" style={{ touchAction: "pan-y" }}>
            {/* Profile / Account / Login.
                2026-12-10 (Claude): split into an always-visible header
                (profile row when signed in, or a plain wide Login button
                when signed out -- per direct instruction, a guest gets the
                login button instead of a "Guest" placeholder row) and a
                separate collapsible panel below it for the lower-priority
                controls (theme, rewards, cart). Previously the whole block
                -- profile included -- collapsed together, so hiding the
                panel also hid who you were signed in as.
                2026-12-09, Claude: the collapse itself is a tap on the
                chevron handle below, via a CSS grid-row transition (no JS
                height measuring needed); tapping it again brings it back. */}
            <div className="pl-6 pr-6 pt-3 pb-1">
              {session?.user ? (
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-[#DF3131] flex items-center justify-center bg-[#DF3131]/10 shrink-0">
                    {session.user.image ? (
                      <Image src={session.user.image} alt={session.user.name || "Account"} width={48} height={48} className="w-full h-full object-cover" />
                    ) : (
                      <span className="w-full h-full rounded-full bg-[#DF3131] text-white flex items-center justify-center font-heading font-bold text-[18px]">
                        {session.user.name?.[0]?.toUpperCase() || "U"}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[15px] font-semibold text-[#333] dark:text-[#e0e0e0] truncate">{session.user.name || "Account"}</p>
                    <p className="text-[12px] text-[#666] truncate">{session.user.email}</p>
                  </div>
                </div>
              ) : (
                <a href="/account/my-account" onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center w-full mb-3 px-4 py-3 text-[14px] font-semibold tracking-[0.12em] rounded-lg bg-[#DF3131] text-white active:scale-[0.98] transition-all min-h-[44px]">
                  <span className="font-heading font-bold tracking-[0.12em] uppercase">Login</span>
                </a>
              )}
            </div>
             <div className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${acctPanelOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
             <div className="overflow-hidden">
             <div className="px-6 pb-4">
                {/* Theme Switcher.
                    2026-12-24 (Claude): Torree asked for this specific
                    (mobile side-panel) instance of the theme button to
                    stretch more fully across the panel and sit centered,
                    instead of its default intrinsic-width/left-aligned
                    look. ThemeSwitcher itself is shared with the desktop
                    header (plain and compact variants), so rather than
                    changing its own markup -- which would also restyle
                    those -- this overrides just its rendered width/
                    alignment here via descendant selectors scoped to this
                    wrapper only. */}
                <div className="mb-3 [&>div]:w-full [&>div>button]:w-full [&>div>button]:justify-center">
                  <ThemeSwitcher stretch />
                </div>

               {/* Account widget: rewards + cart */}
               <div className="grid grid-cols-2 gap-2 mb-3">
                 <Link href="/loyalty" onClick={() => setMobileOpen(false)}
                   className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border ${session?.user ? "border-[#E2E2E2] dark:border-[#333]" : "border-dashed border-[#E2E2E2] dark:border-[#333] opacity-60 pointer-events-none"}`}>
                   <FiZap className="w-4 h-4 text-[#DF3131] shrink-0" />
                   <span className="flex flex-col leading-tight min-w-0">
                     <span className="text-[10px] uppercase tracking-[0.12em] text-[#999]">Rewards</span>
                     <span className="text-[13px] font-bold text-[#333] dark:text-[#e0e0e0]">{`${points ?? 0} Zeal`}</span>
                   </span>
                 </Link>
                 <button onClick={() => { setCartOpen(true); setMobileOpen(false); }}
                   className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border text-left ${session?.user ? "border-[#E2E2E2] dark:border-[#333]" : "border-dashed border-[#E2E2E2] dark:border-[#333] opacity-60 pointer-events-none"}`}>
                   <FiGift className="w-4 h-4 text-[#DF3131] shrink-0" />
                   <span className="flex flex-col leading-tight min-w-0">
                     <span className="text-[10px] uppercase tracking-[0.12em] text-[#999]">Cart</span>
                     <span className="text-[13px] font-bold text-[#333] dark:text-[#e0e0e0]">{cartCount} item{cartCount === 1 ? "" : "s"}</span>
                   </span>
                 </button>
               </div>

               {/* Mobile search: inside the top section, directly under the
                   Rewards / Cart modules. Placeholder centered. */}
               <div className="mb-3">
                 <input type="text" placeholder="Search WYZ Design LLC" aria-label="Search WYZ Design"
                   className="w-full px-4 py-3 text-[14px] text-center placeholder:text-center border border-[#E2E2E2] dark:border-[#333] bg-white dark:bg-[#252528] text-[#333] dark:text-[#e0e0e0] placeholder:text-[#757575] focus:border-[#DF3131] outline-none"
                   onKeyDown={(e) => { if (e.key === "Enter") { const q = (e.target as HTMLInputElement).value.trim(); if (q) { void earn("use-search"); window.location.href = `/search?q=${encodeURIComponent(q)}`; setMobileOpen(false); } } }} />
               </div>

               {session?.user && (
                 <div className="flex items-center gap-3">
                   <Link href="/account/my-account" onClick={() => setMobileOpen(false)}
                     className="flex-1 text-center py-2.5 px-4 text-[13px] font-semibold border-[1.5px] border-[#DF3131] text-[#DF3131] hover:bg-[#DF3131] hover:text-white rounded-full transition-all">
                     My Account
                   </Link>
                   <button onClick={() => { signOut(); setMobileOpen(false); }}
                     className="flex-1 text-center py-2.5 px-4 text-[13px] font-semibold border-[1.5px] border-[#333] dark:border-[#e0e0e0] text-[#333] dark:text-[#e0e0e0] hover:bg-[#333] dark:hover:bg-[#e0e0e0] hover:text-white dark:hover:text-[#1C1C1E] rounded-full transition-all">
                     Sign Out
                   </button>
                 </div>
               )}
             </div>
             </div>
             </div>
            <button
              type="button"
              onClick={() => setAcctPanelOpen((v) => !v)}
              aria-expanded={acctPanelOpen}
              aria-label={acctPanelOpen ? "Hide account panel" : "Show account panel"}
              className="flex items-center justify-center w-full min-h-[44px] py-1.5 text-[#bbb] dark:text-[#555] hover:text-[#DF3131] transition-colors border-b border-[#E2E2E2] dark:border-[#333]"
            >
              <IoChevronDown className={`w-4 h-4 transition-transform duration-300 ${acctPanelOpen ? "rotate-180" : ""}`} />
            </button>
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-1">
              {NAV_LINKS.map((l, i) => (
                <motion.div key={l.href} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}>
                  <Link href={l.href} onClick={() => setMobileOpen(false)}
                    className={`block py-3 text-center text-[15px] tracking-[0.15em] font-semibold ${
                      isActive(l.href) ? "text-[#DF3131]" : "text-[#333333] dark:text-[#e0e0e0] hover:text-[#DF3131]"
                    }`}
                    aria-current={isActive(l.href) ? "page" : undefined}>
                    {l.label}
                  </Link>
                </motion.div>
              ))}
              {MORE_GROUPS.map((g) => (
                <div key={g.links[0].href} className="pt-4">
                  {g.links.map((l, i) => (
                    <motion.div key={l.href} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}>
                      <Link href={l.href} onClick={() => setMobileOpen(false)}
                        className={`block py-3 text-center text-[15px] tracking-[0.15em] font-semibold ${
                          isActive(l.href) ? "text-[#DF3131]" : "text-[#333333] dark:text-[#e0e0e0] hover:text-[#DF3131]"
                        }`}
                        aria-current={isActive(l.href) ? "page" : undefined}>
                        {l.label}
                      </Link>
                    </motion.div>
                  ))}
                </div>
              ))}
            </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
