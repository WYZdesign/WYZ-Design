"use client";
import HeroDots from "@/components/HeroDots";
import { useState, useRef, useEffect } from "react";
import ScrollReveal from "@/components/ScrollReveal";
import Link from "next/link";
import { FiCpu, FiLayers, FiBarChart2, FiZap, FiFolder, FiMonitor } from "@/components/icons/wyz-icons";

import { FiChevronDown as GlChevronDown } from "@/components/icons/wyz-icons";
const FEATURES = [
  {
    id: "intake",
    title: "AI Intake & Reply Desk",
    icon: <FiCpu />,
    layman: "Every inquiry gets read, sorted, and answered without living in your inbox.",
    details: "Reads incoming email and form inquiries, works out what the person needs, and drafts a reply or next step for approval. The site assistant and outreach desk use the same setup, with a voice check and a dedupe ledger so nobody gets contacted twice. Money, contracts, and account changes always stay behind a human gate."
  },
  {
    id: "memory",
    title: "Brand & Knowledge Brain",
    icon: <FiLayers />,
    layman: "Your rules, past work, and client notes in one searchable memory.",
    details: "Brand rules, offers, project history, and client details live in one shared reference. Vector search finds the right answer fast, a relationship graph connects people, projects, and assets, and every reply or proposal starts from the same facts."
  },
  {
    id: "portals",
    title: "Client Portals & Dashboards",
    icon: <FiBarChart2 />,
    layman: "A private login for projects, files, updates, and approvals.",
    details: "Client-facing dashboards and internal admin views built around how your studio works. Share deliverables, track project status, collect approvals, manage invoices, and keep files organized in one place instead of scattered across email and DMs."
  },
  {
    id: "booking",
    title: "Booking, Forms & Payments",
    icon: <FiZap />,
    layman: "Bookings, confirmations, calendar invites, and payments connected.",
    details: "Service forms and booking flows feed your dashboard, send branded confirmations and calendar invites, and take payment through Stripe. Supports one-off services, subscription plans, packages, gift cards, and e-commerce checkout."
  },
  {
    id: "media",
    title: "Media Ops & Content Safety",
    icon: <FiFolder />,
    layman: "A clean photo, video, and merch library with safety checks built in.",
    details: "Built for high-volume media catalogs: image optimization, album and archive pages, carousel feeds, Printful merch sync, and automated NSFW screening that runs before sensitive media is shown. Every asset gets a place and a check."
  },
  {
    id: "browser",
    title: "Browser & Outreach Automation",
    icon: <FiMonitor />,
    layman: "Repetitive web work handled with human checkpoints where it matters.",
    details: "Playwright browser automation for research, lead lists, form filling, and monitoring, with a structured DOM first approach and desktop fallback. Batches can run single-file with vision checks, daily caps, and a human-in-the-loop gate before anything gets sent or paid."
  },
];

const STACK_ITEMS = [
  { name: "AI Assistant", category: "AI", layman: "A smart assistant that reads messages, answers questions, and handles busywork around the clock", detail: "Uses hosted AI models to read, classify, and draft. Messages sent to the assistant are processed by the model provider; project data stays in your workspace and is never sold. Human approval is required before money, contracts, or sensitive account actions." },
  { name: "Vector Memory", category: "Data", layman: "Search across your past projects, offers, notes, and decisions so nothing gets lost", detail: "Qdrant vector search over your own knowledge base. Ask a question or draft a reply and the system pulls the most relevant facts and past work instead of guessing." },
  { name: "Relationship Graph", category: "Data", layman: "Connects clients, projects, people, and deliverables so context is always one step away", detail: "Neo4j graph links who worked on what, which client owns which project, and how assets relate. Useful for account history, referrals, and opportunity mapping." },
  { name: "State & Task Ledger", category: "Infra", layman: "Keeps tasks, reminders, and contact history straight across every run", detail: "Structured state files, a SQLite outreach dedupe ledger, JSONL action logs, and scheduled jobs. Every outbound touch can be checked against recipient, topic, and channel before it goes out." },
  { name: "Browser Automation", category: "Infra", layman: "Handles web tasks that do not have an API, with checks before anything is sent", detail: "Playwright runs DOM-first automation for forms, research, scraping, and monitoring, with a single-browser queue to protect resources. Desktop GUI tools are a last resort. Vision checks verify page identity and results on sensitive batches." },
  { name: "Local + Cloud Hybrid", category: "Infra", layman: "Local services for private work, cloud where the site and clients need it", detail: "WYZMIND runs on a dedicated Windows workstation with local services and private storage, paired with a Shadow GPU VM over a private relay for heavier compute. This website runs on Vercel, with Supabase and Redis for data and queue state. GPU jobs can pause when the machine is in use." },
  { name: "Custom Code & MCP Tools", category: "Infra", layman: "The glue that connects your tools, databases, and automations", detail: "Python and TypeScript integrations exposed through an MCP tool server for state, outreach, browser control, planning, and execution. New client systems are built from the same reusable blocks instead of starting from scratch." },
  { name: "This Website", category: "Platform", layman: "What you're looking at right now, the front door to everything WYZ Design", detail: "Next.js 16 on Vercel with image optimization, SEO routes, slideshow and gallery systems, booking forms, and status checks. Built to stay fast on real client traffic." },
  { name: "Payments & Commerce", category: "Platform", layman: "Handles bookings, subscriptions, gift cards, and merch checkout", detail: "Stripe checkout and payment links for services, plans, packages, and gift cards, plus Printful catalog sync for merch products, variants, and cart checkout." },
  { name: "Email & Newsletter", category: "Platform", layman: "Sends confirmations, calendar invites, replies, and newsletters", detail: "Gmail API for inbox monitoring, replies, and confirmations; branded newsletter signup with subscriber storage and welcome emails. Outbound replies pass through the voice check before sending." },
  { name: "Safety & Human Gates", category: "Platform", layman: "Guardrails that keep sensitive steps reviewed instead of fully automatic", detail: "Age verification gates, worker-based NSFW image screening before sensitive media appears, voice and dedupe checks on outbound messages, and human-in-the-loop approval for payments, contracts, and account changes." },
];

const STACK_CATEGORIES = ["All", "AI", "Data", "Infra", "Platform"];

export default function WYZMiNDPage() {
   const [activeFeature, setActiveFeature] = useState<string | null>(null);
   const [activeStackCat, setActiveStackCat] = useState("All");
   const [expandedStack, setExpandedStack] = useState<string | null>(null);
   const brainCanvasRef = useRef<HTMLCanvasElement>(null);

   useEffect(() => {
     const c = brainCanvasRef.current;
     if (!c) return;
     const cx = c.getContext("2d");
     if (!cx) return;
     // Read the live theme primary so the canvas network follows the color theme.
     const readPrimaryRgb = () => {
       const v = getComputedStyle(document.documentElement).getPropertyValue("--wyz-primary").trim();
       const h = v.replace("#", "");
       const f = h.length === 3 ? h.split("").map((ch) => ch + ch).join("") : h;
       const n = parseInt(f, 16);
       return Number.isNaN(n) ? "223,49,49" : `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
     };
     let primaryRgb = readPrimaryRgb();
     const themeObserver = new MutationObserver(() => { primaryRgb = readPrimaryRgb(); });
     themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["style", "data-color-theme"] });
     let animId: number;
     const nodes: { x: number; y: number; vx: number; vy: number; r: number }[] = [];
      function resize() {
        const w = c!.offsetWidth;
        const h = c!.offsetHeight;
        c!.width = w * 2;
        c!.height = h * 2;
        cx!.setTransform(2, 0, 0, 2, 0, 0);
        nodes.length = 0;
        for (let i = 0; i < 40; i++) {
          nodes.push({
            x: Math.random() * w,
            y: Math.random() * h,
            vx: (Math.random() - 0.5) * 0.3,
            vy: (Math.random() - 0.5) * 0.3,
            r: Math.random() * 2 + 1,
          });
        }
      }
     resize();
     window.addEventListener("resize", resize);
     function draw() {
       const w = c!.offsetWidth;
       const h = c!.offsetHeight;
       cx!.clearRect(0, 0, w, h);
       for (let i = 0; i < nodes.length; i++) {
         for (let j = i + 1; j < nodes.length; j++) {
           const dx = nodes[i].x - nodes[j].x;
           const dy = nodes[i].y - nodes[j].y;
           const dist = Math.sqrt(dx * dx + dy * dy);
           if (dist < 120) {
             cx!.beginPath();
              cx!.strokeStyle = `rgba(${primaryRgb},${0.4 * (1 - dist / 120)})`;
             cx!.lineWidth = 0.5;
             cx!.moveTo(nodes[i].x, nodes[i].y);
             cx!.lineTo(nodes[j].x, nodes[j].y);
             cx!.stroke();
           }
         }
       }
       nodes.forEach((n) => {
         n.x += n.vx;
         n.y += n.vy;
         if (n.x < 0 || n.x > w) n.vx *= -1;
         if (n.y < 0 || n.y > h) n.vy *= -1;
         cx!.beginPath();
          cx!.fillStyle = `rgba(${primaryRgb},0.6)`;
         cx!.arc(n.x, n.y, n.r, 0, Math.PI * 2);
         cx!.fill();
       });
       animId = requestAnimationFrame(draw);
     }
     draw();
     return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", resize); themeObserver.disconnect(); };
   }, []);

  const filteredStack = activeStackCat === "All"
    ? STACK_ITEMS
    : STACK_ITEMS.filter((s) => s.category === activeStackCat);

  return (
    <main className="bg-white dark:bg-[#1C1C1E] min-h-screen text-[#333] dark:text-[#e0e0e0] pb-20">
      <ScrollReveal animation="fadeUp">
{/* Hero */}
          <section className="relative min-h-[75vh] section-gap px-6 text-center border-b border-[#E2E2E2] dark:border-[#444] overflow-hidden hero-banner">
      <HeroDots variant={4} />
    <div className="absolute inset-0 hero-grad-wyzmind z-0" />
    <div className="absolute inset-0 bg-black/20 z-[1]" />
    {/* Neural network canvas background */}
    <canvas ref={brainCanvasRef} className="absolute inset-0 z-[2] w-full h-full" style={{ opacity: 0.3 }} />
    <div className="relative z-10 pt-32 lg:pt-40">
            <p className="text-[#DF3131] text-[13px] font-heading font-bold tracking-[0.2em] uppercase mb-2">WYZMiND</p>
 <h1 className="text-[1.75rem] sm:text-[2.5rem] md:text-[3.5rem] font-heading font-black tracking-[0.05em] text-white mb-6 sm:mb-8" style={{ lineHeight: 0.9, width: "max-content", maxWidth: "100%" }}>
               <span className="block whitespace-nowrap">your own</span>
               <span className="block whitespace-nowrap text-[#DF3131]">Second Brain</span>
             </h1>
            <p className="text-white/70 text-[16px] sm:text-lg max-w-md sm:max-w-xl mx-auto leading-relaxed">
              The behind-the-scenes system that keeps WYZ Design running, plus custom builds for studios, agencies, and small teams that need the same kind of setup.
            </p>
            </div>
          </section>

        {/* Features - dynamic interactive cards */}
        <section className="max-w-[90rem] mx-auto px-6 lg:px-12 section-gap">
          <h2 className="text-center font-heading font-black text-[1.65rem] sm:text-[2.2rem] tracking-[0.05em] text-[#333] dark:text-[#e0e0e0] mb-4">What WYZMiND Does</h2>
          <p className="text-center text-[#666] dark:text-[#b0b0b0] text-[16px] sm:text-[17.6px] mb-12">Built in-house for WYZ Design, available as custom builds for your team. Click any card for details.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 auto-rows-fr">
              {FEATURES.map((f) => {
                const isActive = activeFeature === f.id;
                return (
                  <div key={f.id}
                    role="button"
                    tabIndex={0}
                    aria-expanded={isActive}
                    aria-label={`${f.title} - ${f.layman}`}
                    onClick={() => setActiveFeature(isActive ? null : f.id)}
                    onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setActiveFeature(isActive ? null : f.id); } }}
                    style={{ minHeight: "380px" }}
                    className={`relative cursor-pointer transition-all duration-500 rounded-lg overflow-hidden flex flex-col justify-between ${
                      isActive ? "ring-2 ring-[#DF3131] ring-offset-2 dark:ring-offset-[#252528] shadow-2xl shadow-[#DF3131]/20 z-10 bg-white dark:bg-[#252528]" : "bg-white dark:bg-[#252528] border border-[#E2E2E2] dark:border-[#444] hover:border-[#DF3131] hover:-translate-y-1 hover:shadow-lg"
                    }`}>
                    {/* Card content - icon stacked on top of title and description */}
                    <div className="flex flex-col items-center text-center p-7 flex-1 justify-center">
                      <div className="text-4xl mb-4 text-[#DF3131]">
                        {f.icon}
                      </div>
                      <h3 className="font-heading font-bold text-[19.5px] sm:text-[19.5px] text-[#333] dark:text-[#e0e0e0] text-center mb-3">
                        {f.title}
                      </h3>
                      <p className="text-[14px] leading-relaxed text-[#666] dark:text-[#b0b0b0] text-center">
                        {f.layman}
                      </p>
                    </div>

                    {/* Expanded detail */}
                    <div className={`transition-all duration-500 ease-in-out overflow-hidden ${
                      isActive ? "max-h-[600px] opacity-100 border-t border-[#E2E2E2] dark:border-[#444]" : "max-h-0 opacity-0"
                    }`}>
                      <div className="p-5 text-center bg-gray-50 dark:bg-[#1a1a1c]">
                        <p className="text-[#333] dark:text-[#e0e0e0] text-[14px] leading-relaxed">{f.details}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
        </section>

        {/* Stack - interactive tabs */}
        <section className="bg-white dark:bg-[#111] border-y border-[#E2E2E2] dark:border-[#333] section-gap px-6">
          <div className="max-w-4xl mx-auto">
            <h2 className="font-heading font-black text-[1.5rem] sm:text-[2rem] tracking-[0.05em] text-[#333] dark:text-white text-center mb-4">How It All Works</h2>
            <p className="text-[#666] dark:text-white/30 text-[13px] text-center mb-8">The tools and systems behind WYZ Design, explained in plain English</p>

            {/* Category tabs */}
            <div className="flex justify-center overflow-x-auto overflow-y-hidden -mx-6 px-6 sm:mx-0 sm:px-0 gap-2 mb-8 whitespace-nowrap scrollbar-thin scrollbar-thumb-[#DF3131] scrollbar-track-transparent pb-2">
              {STACK_CATEGORIES.map((cat) => (
                <button key={cat} onClick={() => { setActiveStackCat(cat); setExpandedStack(null); }}
                  className={`flex-shrink-0 px-4 py-2 rounded-full text-[12px] font-bold tracking-[0.08em] uppercase transition-all ${
                    activeStackCat === cat ? "bg-[#DF3131] text-white" : "bg-[#E2E2E2] dark:bg-white/10 text-[#666] dark:text-white/50 hover:bg-[#ccc] dark:hover:bg-white/20 hover:text-[#333] dark:hover:text-white/80"
                  }`}>
                  {cat}
                </button>
              ))}
            </div>

            {/* Stack items */}
            <div className="space-y-2">
              {filteredStack.map((item) => {
                const isOpen = expandedStack === item.name;
                return (
                  <div key={item.name}
                    role="button"
                    tabIndex={0}
                    aria-expanded={isOpen}
                    aria-label={`${item.name} - ${item.layman}`}
                    onClick={() => setExpandedStack(isOpen ? null : item.name)}
                    onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setExpandedStack(isOpen ? null : item.name); } }}
                    className={`cursor-pointer transition-all duration-300 rounded-lg ${
                      isOpen ? "bg-[#E2E2E2] dark:bg-white/15 border border-[#ccc] dark:border-white/30" : "bg-[#F5F5F3] dark:bg-white/5 border border-[#E2E2E2] dark:border-white/10 hover:bg-[#eee] dark:hover:bg-white/10 hover:border-[#ccc] dark:hover:border-white/20"
                    }`}>
                    <div className="relative px-10 py-3.5 flex items-center justify-center gap-4 text-center">
                      <div className="flex-1 min-w-0 text-center">
                        <p className="text-[#333] dark:text-white text-[14px] font-heading font-bold tracking-[0.03em] mb-2 text-center">{item.name}</p>
                        <p className="text-[#666] dark:text-white/40 text-[12px] mt-0.5 text-center">{item.layman}</p>
                      </div>
                      <span className={`absolute right-4 top-1/2 -translate-y-1/2 text-[#666] dark:text-white/40 text-[14px] transition-transform duration-300 shrink-0 ${isOpen ? "rotate-180" : ""}`}><GlChevronDown aria-hidden="true" /></span>
                    </div>
                    <div className={`transition-all duration-300 overflow-hidden ${isOpen ? "max-h-[320px] opacity-100 pb-4" : "max-h-0 opacity-0"}`}>
                      <div className="px-5 border-t border-[#E2E2E2] dark:border-white/10 pt-3 text-center">
                        <p className="text-[#666] dark:text-white/60 text-[13px] leading-relaxed text-center">{item.detail}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="max-w-4xl mx-auto px-6 section-gap text-center">
          <h2 className="font-heading font-black text-[1.5rem] sm:text-[2rem] tracking-[0.05em] mb-4">Want a System Like This for Your Business?</h2>
          <p className="text-[#666] dark:text-[#b0b0b0] text-[16px] max-w-2xl mx-auto mb-4 leading-relaxed">
            WYZMiND is our internal system, and we build custom versions for studios, agencies, photographers, and small teams. Common builds include an AI intake and reply desk, a private searchable brand vault, client portals, booking and Stripe checkout, media safety pipelines, and browser automation for research and outreach.
          </p>
          <p className="text-[#666] dark:text-[#b0b0b0] text-[15px] max-w-xl mx-auto mb-8 leading-relaxed">
            Best fit: businesses with steady inquiry volume, recurring client work, or a messy content and follow-up process. You get the setup, the handoff, and a system that fits how your team already works.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/contact" className="inline-block bg-[#DF3131] text-white border-2 border-[#DF3131] px-8 py-4 font-heading font-bold tracking-[0.15em] uppercase text-[14px] hover:bg-[#b82020] hover:border-[#b82020] transition-all">
              Inquire About a Build
            </Link>
            <Link href="/packages" className="inline-block bg-transparent text-[#333] dark:text-white border-2 border-[#333] dark:border-white/60 px-8 py-4 font-heading font-bold tracking-[0.15em] uppercase text-[14px] hover:bg-[#333] hover:text-white dark:hover:bg-white dark:hover:text-[#111] transition-all">
              View Packages
            </Link>
          </div>
        </section>
      </ScrollReveal>
    </main>
  );
}
