"use client";

import { useEffect, useRef, useState } from "react";
import { RandomLoader } from "@/components/splash/LoadingScreens";
import { useSplashScrollLock } from "@/hooks/useSplashScrollLock";
import { ReadinessProvider, usePageReadiness, useRegisterReadiness } from "@/hooks/usePageReadiness";
import HomePage from "@/app/home/page";

const SEEN_KEY = "wyz-splash-seen";
// Cross-fade length between the loader finishing and the real homepage
// showing. Keep this in sync with the transition below.
const EXIT_MS = 450;
// 2026-12-24 (Claude): hard ceiling, raised from 4500ms. This USED to be
// the only thing standing between "loader is playing" and "reveal the
// homepage" -- a pure timer, with zero awareness of whether the homepage's
// own hero video / first carousel strip had actually finished loading.
// Reported live on an iPhone 13: the splash dropped on schedule while the
// carousel underneath was still fetching tiles over a slower connection, so
// the "real" site was visibly incomplete for a beat right after reveal --
// gaps in the carousel strip that had nothing to do with the carousel code
// itself (already hardened across Rounds 9-13) and everything to do with
// the splash not waiting for it. The reveal is now gated on real readiness
// (see tryAutoFinish below); this constant is only the backstop for when
// that signal never arrives at all (a thrown error, a registration that
// never fires) so a single broken page never traps a visitor on the loader
// forever.
const FAILSAFE_MS = 45000;

function HomeEntryGate() {
  const [entered, setEntered] = useState(false);
  const [closing, setClosing] = useState(false);
  const closingRef = useRef(false);
  // 2026-12-24 (Claude): the picked loader's own onDone now means "the
  // brand animation has played its minimum length", not "go" -- it used to
  // be wired straight to finish(). Splitting it out lets the reveal wait a
  // beat longer for real asset readiness (see tryAutoFinish) on a slow
  // connection, while changing nothing for a fast one: if assets are
  // already ready by the time the animation itself finishes, this still
  // reveals immediately, same as before.
  const [animDone, setAnimDone] = useState(false);
  const [fontsReady, setFontsReady] = useState(false);
  const { progress, allRegisteredReady, total } = usePageReadiness();
  const readinessRef = useRef({ total, ready: allRegisteredReady });
  readinessRef.current = { total, ready: allRegisteredReady };

  // 2026-12-24 (site session): fonts are part of the real above-the-fold
  // load too -- the hero headline would otherwise repeat its layout/swap
  // animation right after the splash lifts. Keep this capped so a blocked
  // font file can never hold the gate open on its own.
  useRegisterReadiness("home-fonts", fontsReady, !entered);
  useEffect(() => {
    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      setFontsReady(true);
    };
    const cap = window.setTimeout(done, 2500);
    try {
      if (typeof document !== "undefined" && document.fonts?.ready) {
        document.fonts.ready.then(done).catch(done);
      } else {
        done();
      }
    } catch {
      done();
    }
    return () => window.clearTimeout(cap);
  }, []);

  // Show the loader once per browser session. Returning to "/" in the same
  // session skips straight to content; a new session gets the brand moment again.
  useEffect(() => {
    try {
      if (sessionStorage.getItem(SEEN_KEY) === "1") setEntered(true);
    } catch {}
    // Safety net: never leave the pre-loader black guard on if we unmount.
    return () => document.documentElement.classList.remove("wyz-splash-pending");
  }, []);

  // 2026-12-21 (Claude): finishes the handoff once something (auto-complete
  // below, or the manual skip path) says it's done. closingRef guards
  // against double-firing -- auto-complete plus a stray key/click in the
  // same tick would otherwise restart the exit fade from the top.
  const finish = (force = false) => {
    if (closingRef.current || entered) return;
    if (!force && readinessRef.current.total > 0 && !readinessRef.current.ready) return;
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

  // Auto-complete once the animation has played its minimum length AND the
  // registered homepage content (hero video + first carousel strip) both
  // report ready -- whichever of the two finishes last is what the visitor
  // actually waits on. A page with nothing registered (allRegisteredReady
  // only ever true once total>0, see usePageReadiness) still gets revealed
  // via the hard failsafe below rather than hanging indefinitely.
  useEffect(() => {
    if (entered || !animDone || !allRegisteredReady) return;
    finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- finish is stable for the lifetime of one mount
  }, [entered, animDone, allRegisteredReady]);

  useEffect(() => {
    if (entered) return;
    const failsafe = window.setTimeout(() => finish(true), FAILSAFE_MS);
    return () => window.clearTimeout(failsafe);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- finish is stable for the lifetime of one mount
  }, [entered]);

  // Anyone who doesn't want to wait out the loader can click/tap it or
  // press any key to skip straight through, same as the old "Enter Site"
  // button did, just without a literal button cluttering up the animation.
  // This bypasses both the animation-minimum and readiness gating above on
  // purpose -- a visitor who's actively asking to skip shouldn't be made to
  // wait on either.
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

  // Only worth showing once the brand animation itself has finished (so it
  // never competes with that animation's own motion) and only while we're
  // actually still waiting on something.
  const showWaitIndicator = animDone && !allRegisteredReady && !closing;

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
          onClick={() => finish()}
          role="button"
          tabIndex={0}
          aria-label="Skip intro"
        >
          {/* 2026-12-23 (Claude): unmount the loader's own scene (its
              graphics/text/animation) the instant the exit starts, instead
              of letting it keep rendering while this div's opacity ramps
              down over EXIT_MS. Previously the loader's own busy imagery
              stayed fully visible through most of that fade while the real
              homepage (below) was simultaneously fading up underneath --
              for a good chunk of that ~450ms window BOTH scenes were
              clearly visible at once, double-exposed on top of each other.
              Reproduced live: the loader's graphic and the real hero
              headline/buttons both legible on screen at the same time,
              reading exactly as the reported "flash" on every fresh load.
              Dropping to a flat color here the moment closing starts means
              only a plain #111 sheet fades out, so the homepage fading in
              at the same time (see the sibling div below) reads as one
              clean dissolve instead of two unrelated scenes colliding. */}
          {!closing && <RandomLoader onDone={() => setAnimDone(true)} />}

          {/* 2026-12-24 (Claude): the picked brand animation has a fixed
              length and finishes on its own; this is the separate "we're
              still actually waiting on the real page" indicator that only
              appears if assets haven't caught up by the time it ends. A
              thin progress bar rather than reusing/looping one of the ten
              bespoke brand animations -- those are built as one-shot
              reveals, not indefinite loaders, and forcing them to loop
              gracefully would be a much larger, riskier change than this
              page actually needs most of the time (on a typical connection
              assets are already ready before the animation itself ends, so
              this never renders at all). */}
          {showWaitIndicator && (
            <div className="absolute inset-x-0 bottom-12 flex flex-col items-center gap-3 px-6">
              <div className="w-40 h-[3px] bg-white/15 rounded-full overflow-hidden">
                <div
                  className="h-full bg-white/70 rounded-full transition-[width] duration-300 ease-out"
                  style={{ width: `${Math.max(6, Math.round(progress * 100))}%` }}
                />
              </div>
              <p className="text-white/40 text-[10px] tracking-[0.25em] uppercase">Loading</p>
            </div>
          )}
        </div>
      )}
      <div
        aria-hidden={!entered}
        // 2027-01-02 (Torree mobile audit): once the splash is dismissed the
        // homepage MUST be interactive. Previously this also stayed inert /
        // pointer-events:none whenever allRegisteredReady was false, so a slow
        // or stalled video preload left every button on the home page dead.
        inert={!entered ? true : undefined}
        style={{
          // 2026-12-23 (Claude): fade the homepage in over the SAME EXIT_MS
          // window the overlay fades out over (driven by the same `closing`
          // flag), instead of the previous hard cut from opacity 0 to 1 the
          // instant `entered` flipped true. Paired with the loader-graphic
          // unmount above, this makes the handoff a single synchronized
          // crossfade -- flat color dissolving while the real page
          // simultaneously resolves underneath -- rather than a snap.
          opacity: closing || entered ? 1 : 0,
          pointerEvents: entered ? undefined : "none",
          transition: closing && !entered ? `opacity ${EXIT_MS}ms ease` : undefined,
        }}
      >
        <HomePage />
      </div>
    </>
  );
}

export default function HomeEntry() {
  // ReadinessProvider has to be an ancestor of both HomeEntryGate (which
  // reads the aggregate signal via usePageReadiness) and HomePage (which,
  // through its hero VideoPlaylist and first SmoothCarousel, is what
  // actually reports readiness via useRegisterReadiness) -- it renders here
  // rather than inside HomeEntryGate so both sides of that contract share
  // the same provider instance.
  return (
    <ReadinessProvider>
      <HomeEntryGate />
    </ReadinessProvider>
  );
}
