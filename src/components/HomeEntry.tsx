"use client";

import { useEffect, useState } from "react";
import { RandomSplash } from "@/components/SplashVariants";
import { useSplashScrollLock } from "@/hooks/useSplashScrollLock";
import HomePage from "@/app/home/page";

const SEEN_KEY = "wyz-splash-seen";

export default function HomeEntry() {
  const [entered, setEntered] = useState(false);

  // Show the splash once per browser session. Returning to "/" in the same
  // session skips straight to content; a new session gets the brand moment again.
  useEffect(() => {
    try {
      if (sessionStorage.getItem(SEEN_KEY) === "1") setEntered(true);
    } catch {}
    // Safety net: never leave the pre-splash black guard on if we unmount.
    return () => document.documentElement.classList.remove("wyz-splash-pending");
  }, []);

  // 2026-12-21 (Claude): a cold lead clicking a link straight into "/" used
  // to hit a dead end here -- black screen, logo, an "Enter Site" button,
  // and nothing else, with no time limit on how long it sat there. Someone
  // mid-scroll on a phone has no reason to know there's a real site behind
  // it and will bounce before ever clicking through. This auto-advances
  // into the real homepage on its own after a few seconds, so the brand
  // moment still plays for anyone who sticks around but nobody is stuck
  // waiting on a click to see content. Manually clicking "Enter Site" still
  // works immediately and cancels this timer.
  useEffect(() => {
    if (entered) return;
    const timer = window.setTimeout(() => {
      setEntered(true);
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {}
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [entered]);

  useEffect(() => {
    if (entered) document.documentElement.classList.remove("wyz-splash-pending");
  }, [entered]);

  useSplashScrollLock(!entered);

  const handleEnter = () => {
    setEntered(true);
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {}
    try {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    } catch {}
  };

  return (
    <>
      {!entered && (
        <div
          data-splash-overlay
          className="fixed inset-0 z-[9999]"
          style={{ backgroundColor: "#111" }}
        >
          <RandomSplash onEnter={handleEnter} />
        </div>
      )}
      <div
        aria-hidden={!entered}
        inert={!entered ? true : undefined}
        style={entered ? undefined : { opacity: 0, pointerEvents: "none" }}
      >
        <HomePage />
      </div>
    </>
  );
}
