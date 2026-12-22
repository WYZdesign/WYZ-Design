"use client";

import { useEffect, useState } from "react";

export type Testimonial = { quote: string; author: string; role?: string };

/**
 * Testimonial section infrastructure (board #69). Renders nothing until there is
 * at least one real testimonial — no placeholder/fabricated quotes. Drop entries
 * in TESTIMONIALS (or pass via prop) and the section appears in the site's
 * existing card style.
 */
export const TESTIMONIALS: Testimonial[] = [];

export default function Testimonials({ items = TESTIMONIALS }: { items?: Testimonial[] }) {
  const [list, setList] = useState<Testimonial[]>(items);
  useEffect(() => { setList(items); }, [items]);
  if (!list.length) return null;
  return (
    <section className="section-gap bg-[#F5F5F3] dark:bg-[#252528]">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-10">
          <span className="text-[11px] font-bold tracking-[0.25em] uppercase text-[#DF3131] block mb-2">WORD OF MOUTH</span>
          <h2 className="text-[1.6rem] sm:text-[2rem] md:text-[2.4rem] font-heading font-black tracking-[0.08em] uppercase text-[#333] dark:text-[#e0e0e0]">
            WHAT CLIENTS SAY
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {list.map((t, i) => (
            <figure key={i} className="bg-white dark:bg-[#1C1C1E] border border-[#E2E2E2] dark:border-white/10 p-6">
              <blockquote className="text-[15px] leading-relaxed text-[#444] dark:text-white/80">&ldquo;{t.quote}&rdquo;</blockquote>
              <figcaption className="mt-4 text-[12px] font-bold tracking-[0.08em] uppercase text-[#DF3131]">
                {t.author}{t.role ? ` — ${t.role}` : ""}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
