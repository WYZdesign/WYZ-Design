"use client";

import { useEffect, useState } from "react";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { CONSENT_KEY, readConsent } from "@/lib/cookie-consent";

export default function ConsentGatedAnalytics() {
  const [consent, setConsent] = useState(false);

  useEffect(() => {
    try {
      setConsent(readConsent()?.analytics === true);
    } catch {}

    const handleStorage = (e: StorageEvent) => {
      if (e.key === CONSENT_KEY && e.newValue) {
        try {
          const c = JSON.parse(e.newValue);
          setConsent(c.analytics === true);
        } catch {}
      }
    };
    window.addEventListener("storage", handleStorage);
    // Same-tab updates: the storage event never fires in the tab that made the
    // change, so the banner dispatches this event when the user saves a choice.
    const handleLocal = () => {
      try {
        setConsent(readConsent()?.analytics === true);
      } catch {}
    };
    window.addEventListener("wyz:consent-changed", handleLocal);
    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("wyz:consent-changed", handleLocal);
    };
  }, []);

  if (!consent) return null;

  return (
    <>
      <Analytics />
      <SpeedInsights />
    </>
  );
}
