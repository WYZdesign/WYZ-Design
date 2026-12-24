"use client";

// 2026-12-24 (Claude): shared "is the heavy stuff on this page actually
// ready yet" signal, built for the home-page splash screen (HomeEntry.tsx)
// but intentionally generic so any other heavy/slow page can gate its own
// loading transition on it the same way.
//
// Why this exists: the splash screen used to dismiss on a pure timer (the
// picked loader animation's own fixed-length onDone, or a 4.5s failsafe),
// completely independent of whether the home page's first carousel strip
// or hero video had actually finished loading over the network. On a fast
// connection that's invisible; on a slower one (reported live on an iPhone
// 13) the splash would drop before those tiles/video had bytes in hand, so
// the "real" page underneath still showed blank/loading gaps for a beat
// right after reveal -- the exact "carousels still show gaps" complaint,
// just moved one layer up from where the Round 9-13 carousel-internal fixes
// (dedup copies, broken-tile filtering, IntersectionObserver-gated preload)
// already solved the *in-carousel* version of this.
//
// Usage: wrap the gate + the content it's gating in <ReadinessProvider>.
// Any content component that should hold the gate open calls
// useRegisterReadiness(id, ready, active) with its own boolean "am I
// actually ready" state (ready=false while loading, true once loaded/failed
// -- a component should still resolve on error rather than hang forever).
// The gate itself reads { total, resolved, progress, allRegistered }
// from usePageReadiness() and decides when (and whether) to show a
// percentage/animation while it waits, always paired with its own hard
// failsafe timer as a backstop in case a producer never calls back.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

type ReadinessState = { total: number; resolved: number };

type ReadinessContextValue = {
  register: (id: string) => void;
  resolve: (id: string) => void;
  total: number;
  resolved: number;
};

const ReadinessContext = createContext<ReadinessContextValue | null>(null);

export function ReadinessProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ReadinessState>({ total: 0, resolved: 0 });
  const registeredIds = useRef(new Set<string>());
  const resolvedIds = useRef(new Set<string>());

  const register = useCallback((id: string) => {
    if (registeredIds.current.has(id)) return;
    registeredIds.current.add(id);
    setState((s) => ({ ...s, total: s.total + 1 }));
  }, []);

  const resolve = useCallback((id: string) => {
    // A component can call resolve() before register() is flushed to state
    // in the same tick (e.g. a cached/instant image load) -- track against
    // the ref set (synchronous) rather than the id being registered first,
    // so a readiness flip is never lost the way it could be waiting on
    // state from the previous render.
    if (resolvedIds.current.has(id)) return;
    resolvedIds.current.add(id);
    setState((s) => ({ ...s, resolved: s.resolved + 1 }));
  }, []);

  const value = useMemo<ReadinessContextValue>(
    () => ({ register, resolve, total: state.total, resolved: state.resolved }),
    [register, resolve, state.total, state.resolved]
  );

  return <ReadinessContext.Provider value={value}>{children}</ReadinessContext.Provider>;
}

/** Producer side: a content component reports its own readiness under a stable id. */
export function useRegisterReadiness(id: string, ready: boolean, active: boolean = true) {
  const ctx = useContext(ReadinessContext);

  useEffect(() => {
    if (!ctx || !active) return;
    ctx.register(id);
    // register() is itself deduped by id, so a re-run from a changing
    // `active`/identity is harmless.
  }, [ctx, active, id]);

  useEffect(() => {
    if (!ctx || !active || !ready) return;
    ctx.resolve(id);
  }, [ctx, active, id, ready]);
}

/**
 * Gate side: how much of the registered work is done. `progress` is 0..1
 * (0 when nothing has registered yet -- callers combine this with their own
 * "has anything had a chance to register" grace window, since zero
 * registrations could mean "not ready to tell yet" just as easily as
 * "nothing to wait for"). `allRegistered` tells the caller whether anything
 * registered at all, so it can distinguish those two cases itself.
 */
export function usePageReadiness(): { total: number; resolved: number; progress: number; allRegisteredReady: boolean } {
  const ctx = useContext(ReadinessContext);
  const total = ctx?.total ?? 0;
  const resolved = ctx?.resolved ?? 0;
  return {
    total,
    resolved,
    progress: total === 0 ? 0 : Math.min(1, resolved / total),
    allRegisteredReady: total > 0 && resolved >= total,
  };
}
