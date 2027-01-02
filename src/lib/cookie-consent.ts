// Shared cookie-consent persistence (Torree 2027-01-02).
// Consent used to live only in localStorage, which is per-origin and can be
// missing between www / apex visits or cleared by Safari. We now write BOTH
// localStorage and a first-party cookie (domain=.wyzdesign.com, 1 year) and
// read either one, so the cookie banner stays dismissed across visits,
// reloads and www/apex switches.

export const CONSENT_KEY = "wyz_cookie_consent";
export const CONSENT_MAX_AGE = 60 * 60 * 24 * 365;

export interface CookieConsent {
  necessary: boolean;
  analytics: boolean;
  marketing: boolean;
}

export const DEFAULT_CONSENT: CookieConsent = {
  necessary: true,
  analytics: false,
  marketing: false,
};

function cookieDomainAttr(): string {
  if (typeof window === "undefined") return "";
  const h = window.location.hostname.toLowerCase();
  if (h === "wyzdesign.com" || h.endsWith(".wyzdesign.com")) return "; domain=.wyzdesign.com";
  return "";
}

export function readConsentRaw(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const ls = window.localStorage.getItem(CONSENT_KEY);
    if (ls) return ls;
  } catch {
    /* storage can throw in private mode */
  }
  try {
    const m = document.cookie.match(new RegExp("(?:^|; )" + CONSENT_KEY + "=([^;]*)"));
    if (m && m[1]) {
      const val = decodeURIComponent(m[1]);
      try {
        window.localStorage.setItem(CONSENT_KEY, val);
      } catch {}
      return val;
    }
  } catch {}
  return null;
}

export function readConsent(): CookieConsent | null {
  const raw = readConsentRaw();
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_CONSENT, ...parsed };
  } catch {
    return null;
  }
}

export function writeConsent(c: CookieConsent): void {
  if (typeof window === "undefined") return;
  const val = JSON.stringify(c);
  try {
    window.localStorage.setItem(CONSENT_KEY, val);
  } catch {}
  try {
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie =
      CONSENT_KEY + "=" + encodeURIComponent(val) +
      "; Path=/; Max-Age=" + CONSENT_MAX_AGE + "; SameSite=Lax" +
      cookieDomainAttr() + secure;
  } catch {}
}
