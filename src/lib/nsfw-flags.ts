// Client-side cache helpers for NSFW scan results.
//
// NsfwImage persists every scan to localStorage as `nsfw:<src>`; carousel
// builders can read those results so previously flagged photos are never
// selected again (and replacements skip them before re-scanning). Memory
// captures flags discovered during the current page load before any reload.

const memoryFlagged = new Set<string>();

function keyToSource(key: string): string {
  let raw = key.slice("nsfw:".length);
  if (raw.includes("/_next/image")) {
    try {
      const url = new URL(raw, typeof window !== "undefined" ? window.location.origin : "https://www.wyzdesign.com");
      const inner = url.searchParams.get("url");
      if (inner) raw = inner;
    } catch {
      // keep raw
    }
  }
  try { raw = decodeURIComponent(raw); } catch { /* keep raw */ }
  return raw;
}

/** Source paths that nsfwjs flagged (persisted + this session). */
export function readKnownFlaggedSrcs(): Set<string> {
  const out = new Set<string>(memoryFlagged);
  if (typeof window === "undefined") return out;
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (!key || !key.startsWith("nsfw:")) continue;
      try {
        const parsed = JSON.parse(window.localStorage.getItem(key) || "null") as { nsfw?: boolean } | null;
        if (parsed?.nsfw) out.add(keyToSource(key));
      } catch { /* skip malformed entry */ }
    }
  } catch { /* storage unavailable */ }
  return out;
}

export function rememberFlaggedSrc(src: string): void {
  if (src) memoryFlagged.add(src);
}

export function isKnownFlaggedSrc(src: string): boolean {
  if (memoryFlagged.has(src)) return true;
  if (typeof window === "undefined") return false;
  try {
    const keys = [
      `nsfw:${src}`,
      `nsfw:/_next/image?url=${encodeURIComponent(src)}&w=828&q=75`,
    ];
    for (const key of keys) {
      const parsed = JSON.parse(window.localStorage.getItem(key) || "null") as { nsfw?: boolean } | null;
      if (parsed?.nsfw) return true;
    }
  } catch { /* ignore */ }
  return false;
}
