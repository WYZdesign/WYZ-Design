"use client";

import Link from "next/link";
import type { ReactNode } from "react";

// Renders assistant text with safe links only: internal site paths
// (/services, /booking-calendar/photoshoot), the public email, and the public
// phone number. Everything else stays plain text, so model output can never
// inject arbitrary URLs or HTML.
const TOKEN = /(\[[^\]]{1,80}\]\((?:\/[A-Za-z0-9\-_/]*)\)|(?<![\w/])\/(?:[a-z][a-z0-9-]*)(?:\/[a-z0-9-]+)*|info@wyzdesign\.com|\(213\) 399-9610)/g;
const KNOWN_ROOTS = new Set([
  "services", "plans", "booking", "booking-calendar", "printing", "merch", "loyalty", "events", "photography",
  "designs", "blog", "community", "faq", "contact", "about", "web-design", "dying-breed-crew", "nomadic-breed",
  "legal", "gift-card", "referral", "wyzmind", "partnerships", "featured-artist", "model-archive",
]);

export default function ChatRichText({ text }: { text: string }) {
  const out: ReactNode[] = [];
  let last = 0;
  let key = 0;
  for (const m of text.matchAll(TOKEN)) {
    const tok = m[0];
    const idx = m.index ?? 0;
    if (idx > last) out.push(text.slice(last, idx));
    let label = tok;
    let href = tok;
    const md = tok.match(/^\[([^\]]+)\]\((\/[^)]*)\)$/);
    if (md) { label = md[1]; href = md[2]; }
    if (tok === "info@wyzdesign.com") {
      out.push(<a key={key++} href="mailto:info@wyzdesign.com" className="underline text-[#DF3131]">{tok}</a>);
    } else if (tok === "(213) 399-9610") {
      out.push(<a key={key++} href="tel:+12133999610" className="underline text-[#DF3131]">{tok}</a>);
    } else if (KNOWN_ROOTS.has(href.split("/")[1])) {
      out.push(<Link key={key++} href={href} className="underline text-[#DF3131] font-semibold">{label}</Link>);
    } else {
      out.push(tok);
    }
    last = idx + tok.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}
