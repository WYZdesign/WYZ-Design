"use client";
import { useEffect } from "react";

interface CalNamespaceStub {
  (...args: unknown[]): void;
  q: unknown[][];
}

interface CalStub {
  (...args: unknown[]): void;
  q: unknown[][];
  loaded: boolean;
  ns: Record<string, CalNamespaceStub>;
}

interface CalWindow extends Window {
  Cal?: CalStub;
}

export default function CalBooking({ calLink }: { calLink: string }) {
  useEffect(() => {
    if (!calLink || typeof window === "undefined") return;

    const w = window as CalWindow;
    if (!w.Cal) {
      // Official Cal.com embed stub. Namespace APIs must be created
      // SYNCHRONOUSLY during init, before embed.js loads, or callers
      // that invoke Cal.ns.<name> right after init will crash.
      w.Cal = function (...args: unknown[]) {
        const cal = w.Cal as CalStub;
        if (!cal.loaded) {
          cal.ns = {};
          cal.q = cal.q || [];
          document.head.appendChild(document.createElement("script")).src =
            "https://app.cal.com/embed/embed.js";
          cal.loaded = true;
        }
        if (args[0] === "init") {
          const namespace = String(args[1] || "");
          if (!namespace) return;
          const api: CalNamespaceStub = (...inner: unknown[]) => {
            api.q.push(inner);
          };
          api.q = [];
          cal.ns[namespace] = api;
          return;
        }
        cal.q.push(args);
      } as CalStub;
      w.Cal.q = [];
      w.Cal.loaded = false;
    }

    // Detect system theme and pass theme to Cal embed init
    const html = document.documentElement;
    const prefersDark = html.classList.contains("dark");
    const theme = prefersDark ? "dark" : "light";

    if (!w.Cal.ns?.booking) {
      w.Cal("init", "booking", { origin: "https://app.cal.com", theme });
    }
    w.Cal.ns.booking("inline", { elementOrSelector: "#cal-embed", calLink });
  }, [calLink]);

  if (!calLink) {
    return (
      <div className="text-center p-8 bg-white dark:bg-[#252528] border border-[#E2E2E2] dark:border-[#333] rounded-lg">
        <p className="text-[#666] dark:text-[#b0b0b0] text-[14px] mb-4">Calendar booking is being set up.</p>
        <a href="mailto:info@wyzdesign.com" className="inline-block px-8 py-3 bg-[#DF3131] text-white font-heading font-bold tracking-[0.1em] uppercase text-[14px] hover:bg-[#B82020] transition-all">
          Email to Book
        </a>
      </div>
    );
  }

  return <div id="cal-embed" style={{ width: "100%", minHeight: "650px", overflow: "hidden" }} />;
}
