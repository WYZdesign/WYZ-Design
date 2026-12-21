"use client";

import { useEffect, useRef, useState } from "react";
import { RandomLoader } from "@/components/splash/LoadingScreens";
import { useSplashScrollLock } from "@/hooks/useSplashScrollLock";
import HomePage from "@/app/home/page";

const SEEN_KEY = "wyz-splash-seen";
// Cross-fade length between the loader finishing and the real homepage
// showing. Keep this in sync with the transition below.
const EXIT_MS = 450;
// Hard ceiling in case a loader's own onDone call never fires for some
// reason (a thrown error inside it, a stalled requestAnimationFrame
// loop, etc). Every loader in LoadingScreens.tsx finishes well before
// this, so in normal operation this timer never gets a chance to fire.
const FAILSAFE_MS = 4500;

export default function HomeEntry() {
  const [entered, setEntered] = useState(false);
  const [closing, setClosing] = useState(false);
  const closingRef = useRef(false);

  // Show the loader once per browser session. Returning to "/" in the same
  // session skips straight to content; a new session gets the brand moment again.
  useEffect(() => {
    try {
      if (sessionStorage.getItem(SEEN_KEY) === "1") setEntered(true);
    } catch {}
    // Safety net: never leave the pre-loader black guard on if we unmount.
    return () => document.documentElement.classList.remove("wyz-splash-pending");
  }, []);

  // 2026-12-21 (Claude): finishes the handoff once a loader (or the skip
  // path below) says it's done. closingRef guards against double-firing --
  // a loader's own onDone plus a stray key/click in the same tick would
  // otherwise restart the exit fade from the top.
  const finish = () => {
    if (closingRef.current || entered) return;
    closingRef.current = true;
    setClosing(true);
    window.setTimeout(() => {
      setEntered(true);
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {}
      try {
        window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      } catch {}
    }, EXIT_MS);
  };

  useEffect(() => {
    if (entered) return;
    const failsafe = window.setTimeout(finish, FAILSAFE_MS);
    return () => window.clearTimeout(failsafe);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- finish is stable for the lifetime of one mount
  }, [entered]);

  // Anyone who doesn't want to wait out the loader can click/tap it or
  // press any key to skip straight through, same as the old "Enter Site"
  // button did, just without a literal button cluttering up the animation.
  useEffect(() => {
    if (entered) return;
    const skip = () => finish();
    window.addEventListener("keydown", skip);
    return () => window.removeEventListener("keydown", skip);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- finish is stable for the lifetime of one mount
  }, [entered]);

  useEffect(() => {
    if (entered) document.documentElement.classList.remove("wyz-splash-pending");
  }, [entered]);

  useSplashScrollLock(!entered);

  return (
    <>
      {!entered && (
        <div
          data-splash-overlay
          className="fixed inset-0 z-[9999]"
          style={{
            backgroundColor: "#111",
            opacity: closing ? 0 : 1,
            transition: `opacity ${EXIT_MS}ms ease`,
            cursor: "pointer",
          }}
          onClick={finish}
          role="button"
          tabIndex={0}
          aria-label="Skip intro"
        >
          <RandomLoader onDone={finish} />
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
