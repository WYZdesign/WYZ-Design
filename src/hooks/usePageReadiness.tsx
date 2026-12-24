"use client";

// 2026-12-24 (Claude): shared "is the heavy stuff on this page actually
// ready yet" signal, built for the home-page splash screen (HomeEntry.tsx)
// but intentionally generic so any other heavy/slow page can gate its own
// loading transition on it the same way.
//
// 2026-12-24 (site session, dynamic-progress pass): each producer can now
// report fractional progress (0..1) as its own work completes, not just a
// single false->true flip. The carousel reports every tile that finishes
// its preload probe, so the home loading bar advances with real network
// progress instead of jumping 0 / 50 / 100. Boolean-only producers still
// work unchanged (0 until ready, then 1).
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

type ReadinessState = { total: number; resolved: number; progressById: Record<string, number> };

type ReadinessContextValue = {
  register: (id: string) => void;
  resolve: (id: string) => void;
  report: (id: string, progress: number) => void;
  total: number;
  resolved: number;
  progressById: Record<string, number>;
};

const ReadinessContext = createContext<ReadinessContextValue | null>(null);

function clamp01(n: number) {
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(1, n));
}

export function ReadinessProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ReadinessState>({ total: 0, resolved: 0, progressById: {} });
  const registeredIds = useRef(new Set<string>());
  const resolvedIds = useRef(new Set<string>());

  const register = useCallback((id: string) => {
    if (registeredIds.current.has(id)) return;
    registeredIds.current.add(id);
    setState((s) => ({
      ...s,
      total: s.total + 1,
      progressById: { ...s.progressById, [id]: s.progressById[id] ?? 0 },
    }));
  }, []);

  const resolve = useCallback((id: string) => {
    if (resolvedIds.current.has(id)) return;
    // A component can resolve before register() is flushed to state in the
    // same tick (e.g. an instant/cached load) -- track against the ref set
    // (synchronous) and register it here if needed, so a readiness flip is
    // never lost.
    const wasRegistered = registeredIds.current.has(id);
    registeredIds.current.add(id);
    resolvedIds.current.add(id);
    setState((s) => ({
      ...s,
      total: wasRegistered ? s.total : s.total + 1,
      resolved: s.resolved + 1,
      progressById: { ...s.progressById, [id]: 1 },
    }));
  }, []);

  const report = useCallback((id: string, value: number) => {
    const v = clamp01(value);
    if (!registeredIds.current.has(id)) {
      registeredIds.current.add(id);
      setState((s) => ({
        ...s,
        total: s.total + 1,
        progressById: { ...s.progressById, [id]: v },
      }));
      return;
    }
    if (resolvedIds.current.has(id)) return;
    setState((s) => {
      const prev = s.progressById[id] ?? 0;
      if (Math.abs(prev - v) < 0.004) return s;
      return { ...s, progressById: { ...s.progressById, [id]: v } };
    });
  }, []);

  const value = useMemo<ReadinessContextValue>(
    () => ({
      register,
      resolve,
      report,
      total: state.total,
      resolved: state.resolved,
      progressById: state.progressById,
    }),
    [register, resolve, report, state.total, state.resolved, state.progressById]
  );

  return <ReadinessContext.Provider value={value}>{children}</ReadinessContext.Provider>;
}

/** Producer side: a content component reports its own readiness under a stable id. */
export function useRegisterReadiness(id: string, ready: boolean, active: boolean = true, progress?: number) {
  const ctx = useContext(ReadinessContext);

  useEffect(() => {
    if (!ctx || !active) return;
    ctx.register(id);
    // register() is itself deduped by id, so a re-run from a changing
    // `active`/identity is harmless.
  }, [ctx, active, id]);

  useEffect(() => {
    if (!ctx || !active) return;
    if (ready) {
      ctx.resolve(id);
      return;
    }
    if (typeof progress === "number") {
      ctx.report(id, progress);
    }
  }, [ctx, active, id, ready, progress]);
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
  let progress = 0;
  if (ctx && total > 0) {
    let sum = 0;
    for (const value of Object.values(ctx.progressById)) sum += clamp01(value);
    progress = Math.min(1, sum / total);
  }
  return {
    total,
    resolved,
    progress,
    allRegisteredReady: total > 0 && resolved >= total,
  };
}
