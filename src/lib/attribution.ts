/**
 * First-touch + campaign attribution helpers for pageviews and form leads.
 * Client-safe; stores in sessionStorage so every form can forward where the
 * visitor came from (UTMs, landing page, referrer) into /api/forms.
 */

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
const STORE_KEY = "wyz-attribution";

export function readUtm(search: string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!search) return out;
  const params = new URLSearchParams(search);
  for (const key of UTM_KEYS) {
    const value = params.get(key);
    if (value && value.trim()) out[key] = value.trim().slice(0, 200);
  }
  return out;
}

export function captureFirstTouch(search: string, pathname: string, referrer: string): void {
  if (typeof window === "undefined") return;
  try {
    let existing: Record<string, string> = {};
    try {
      existing = JSON.parse(sessionStorage.getItem(STORE_KEY) || "{}") as Record<string, string>;
    } catch {
      existing = {};
    }
    const next: Record<string, string> = {
      ...existing,
      ...readUtm(search),
      landing_page: existing.landing_page || pathname,
      referrer: existing.referrer || referrer || "",
    };
    sessionStorage.setItem(STORE_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable */
  }
}

export function getStoredAttribution(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(sessionStorage.getItem(STORE_KEY) || "{}") as Record<string, string>;
  } catch {
    return {};
  }
}

export function getFormAttribution(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const live = readUtm(window.location.search);
  const stored = getStoredAttribution();
  const out: Record<string, string> = { ...stored, ...live, page_path: window.location.pathname };
  // Drop empty fields so they don't clutter lead emails/records
  for (const key of Object.keys(out)) if (!out[key]) delete out[key];
  return out;
}
