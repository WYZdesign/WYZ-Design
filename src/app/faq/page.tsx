"use client";

import { useState, useRef, useEffect } from "react";

import { FiSearch, FiMessageCircle, FiZap, FiCamera, FiLayout, FiCalendar, FiPrinter, FiSend, FiHelpCircle } from "@/components/icons/wyz-icons";
import { VideoSources } from "@/lib/video-sources";
import ScrollReveal from "@/components/ScrollReveal";
import TextReveal from "@/components/TextReveal";
import ChatRichText from "@/components/ChatRichText";
import { FAQS, CATEGORIES, CATEGORY_MAP, BOT_RESPONSES, getBotResponse } from "./_components/faq-data";

export default function FAQPage() {
  const [open, setOpen] = useState<number | null>(0);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<{ role: "user" | "bot"; text: string }[]>([
    { role: "bot", text: "Hey! I'm the WYZ Design assistant. Ask me anything about our services, pricing, or how to get started." },
  ]);
  const [chatOpen, setChatOpen] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatOpen) chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, chatOpen]);

  const filteredFaqs = FAQS.filter((faq) => {
    const q = faq.q.toLowerCase();
    const a = faq.a.toLowerCase();
    const s = search.toLowerCase();
    if (!s) return activeCategory === "All" || (CATEGORY_MAP[activeCategory]?.includes(FAQS.indexOf(faq)) ?? false);
    const synonyms: Record<string, string[]> = {
      pricing: ["price", "cost", "how much", "rate", "affordable", "expensive", "cheap", "value", "plan", "subscription"],
      cost: ["price", "pricing", "how much", "rate", "affordable"],
      photography: ["photo", "photos", "shoot", "headshot", "camera", "portrait"],
      design: ["graphic", "logo", "brand", "branding", "visual"],
      event: ["events", "party", "concert", "venue", "planning"],
      web: ["website", "site", "online", "digital"],
      printing: ["print", "flyers", "posters", "stickers", "business cards"],
      video: ["videography", "film", "footage", "recording"],
    };
    const expandedTerms = [s];
    for (const [key, syns] of Object.entries(synonyms)) {
      if (s.includes(key)) expandedTerms.push(...syns);
    }
    const matches = expandedTerms.some((term) => q.includes(term) || a.includes(term));
    const matchesCategory = activeCategory === "All" || (CATEGORY_MAP[activeCategory]?.includes(FAQS.indexOf(faq)) ?? false);
    return matches && matchesCategory;
  });

  function handleSend() {
    if (!chatInput.trim()) return;
    const userMsg = chatInput.trim();
    setChatMessages((prev) => [...prev, { role: "user", text: userMsg }]);
    setChatInput("");
    setTimeout(() => {
      setChatMessages((prev) => [...prev, { role: "bot", text: getBotResponse(userMsg) }]);
    }, 600);
  }

  return (
    <main className="pb-12 bg-white dark:bg-[#1C1C1E]" data-chat-avoid>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: FAQS.map((item) => ({
              "@type": "Question",
              name: item.q,
              acceptedAnswer: {
                "@type": "Answer",
                text: item.a,
              },
            })),
          }),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: "https://www.wyzdesign.com" },
              { "@type": "ListItem", position: 2, name: "FAQ", item: "https://www.wyzdesign.com/faq" },
            ],
          }),
        }}
      />
      <style>{`
        .faq-item{transition:all .3s ease}
        .faq-item:hover{transform:translateY(-2px);box-shadow:0 8px 24px rgba(0,0,0,.06)}
        .dark .faq-item:hover{box-shadow:0 8px 24px rgba(0,0,0,.3)}
      `}</style>

      <style>{`
        @keyframes heroGradFaq{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
      `}</style>

      <div className="max-w-[130rem] mx-auto px-6 lg:px-12">
        {/* Hero */}
        <ScrollReveal animation="fadeUp" duration={1}>
          <div className="relative overflow-hidden mb-12">
            <div className="relative overflow-hidden flex items-center justify-center min-h-[60vh] max-h-[600px] bg-gradient-to-br from-[#DF3131]/20 via-transparent to-[#1a1a1a]/20">
              <video muted loop autoPlay playsInline preload="none" className="absolute inset-0 w-full h-full object-cover opacity-30"><VideoSources src="/videos/wyz-nav-bg.mp4" /></video>
              <div className="absolute inset-0 bg-gradient-to-br from-[#DF3131]/60 to-[#1a1a1a]/80" />
              <div className="relative z-10 text-center px-8">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-6 shadow-lg mx-auto">
                  <FiHelpCircle className="w-8 h-8 text-[#DF3131]" />
                </div>
                <TextReveal text="FREQUENTLY ASKED" className="whitespace-normal break-words text-[clamp(1.2rem,6vw,3rem)] font-heading font-black text-white tracking-[0.08em] leading-[1.05] mb-2" tag="h1" />
                <TextReveal text="QUESTIONS" className="text-[1.5rem] sm:text-[2rem] md:text-[2.5rem] lg:text-[3rem] font-heading font-black text-[#DF3131] tracking-[0.08em] leading-[1.05] mb-4" tag="span" />
                <p className="text-white/70 text-base sm:text-lg max-w-md mx-auto">Simplifying Creative Success. Find Answers to Everything</p>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Search */}
        <ScrollReveal animation="fadeUp" delay={0.1}>
          <div className="max-w-3xl mx-auto">
            <div className="relative">
              <FiSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-[#666] w-5 h-5" />
              <input
                type="text"
                placeholder="Search questions..."
                aria-label="Search frequently asked questions"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-14 pr-14 py-4 border-2 border-[#E2E2E2] dark:border-[#444] bg-white dark:bg-[#252528] text-[16px] text-[#333] dark:text-[#e0e0e0] placeholder-[#757575] text-center outline-none focus:border-[#DF3131] transition-all rounded-xl shadow-sm hover:shadow-md"
              />
            </div>
          </div>
        </ScrollReveal>

        {/* Category Filter */}
        <ScrollReveal animation="fadeUp" delay={0.15}>
          <div className="max-w-3xl mx-auto mt-6 flex flex-wrap justify-center gap-3">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                aria-pressed={activeCategory === cat}
                className={`px-5 py-2 text-[12px] font-heading font-bold tracking-[0.08em] uppercase transition-all rounded-lg border-2 ${
                  activeCategory === cat
                    ? "bg-[#DF3131] border-[#DF3131] text-white shadow-md shadow-[#DF3131]/20"
                    : "border-[#E2E2E2] dark:border-[#444] text-[#666] dark:text-white/70 hover:border-[#DF3131] hover:text-[#DF3131]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </ScrollReveal>

        {/* WYZ Design AI Bot */}
        <ScrollReveal animation="scaleIn" delay={0.2}>
          <div className="mt-12 mb-12">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-gradient-to-br from-[#DF3131] to-[#B82020] rounded-full flex items-center justify-center mx-auto shadow-lg shadow-[#DF3131]/30 mb-5">
                <FiMessageCircle className="w-8 h-8 text-white" />
              </div>
              <h2 className="font-heading font-black text-[2rem] sm:text-[2.5rem] md:text-[3rem] tracking-[0.15em] text-[#333] dark:text-[#e0e0e0] uppercase mb-4">
                ASK WYZ AI
              </h2>
              <p className="text-[16px] text-[#666] dark:text-[#b0b0b0] max-w-2xl mx-auto">
                Got a question? Our AI assistant knows everything about WYZ Design.
              </p>
            </div>

            <div className="max-w-[52rem] mx-auto border-2 border-[#E2E2E2] dark:border-[#444] bg-white dark:bg-[#252528] overflow-hidden rounded-2xl shadow-2xl">
              {/* Chat Header */}
              <div className="relative bg-gradient-to-r from-[#DF3131] to-[#B82020] px-6 py-5 flex items-center justify-center text-center">
                <div className="flex flex-col items-center justify-center gap-2 text-center">
                  <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-lg">
                    <span className="text-[#DF3131] font-heading font-black text-[14px]">WYZ</span>
                  </div>
                  <div className="text-center">
                    <p className="text-white font-heading font-bold text-[15px] text-center">WYZ Design AI</p>
                    <p className="text-white/80 text-[12px] flex items-center justify-center gap-2 text-center">
                      <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                      Always here to help
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setChatOpen(!chatOpen)} 
                  aria-expanded={chatOpen}
                  aria-controls="wyz-ai-chat"
                  aria-label={chatOpen ? "Collapse WYZ Design AI chat" : "Open WYZ Design AI chat"}
                  className="absolute right-5 top-1/2 -translate-y-1/2 w-11 h-11 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center text-white text-[20px] transition-all hover:scale-[1.02]"
                >
                  {chatOpen ? "−" : "+"}
                </button>
              </div>

              {/* Chat Body */}
              <div id="wyz-ai-chat" className={`transition-all duration-500 ${chatOpen ? "h-[450px]" : "h-0"} overflow-hidden`}>
                <div className="h-full flex flex-col bg-gradient-to-b from-[#FFFFFF] to-white dark:from-[#252528] dark:to-[#252528]">
                        <div className="flex-1 overflow-y-auto p-6 space-y-4" tabIndex={0} role="region" aria-label="Search results">
                    {chatMessages.map((msg, i) => (
                      <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                        <div className={`max-w-[80%] px-5 py-4 text-[16px] leading-relaxed shadow-md text-center ${
                          msg.role === "user"
                            ? "bg-gradient-to-br from-[#DF3131] to-[#B82020] text-white rounded-2xl rounded-br-sm"
                            : "bg-white dark:bg-[#252528] text-[#333] dark:text-[#e0e0e0] rounded-2xl rounded-bl-sm border border-[#E2E2E2] dark:border-[#444]"
                        }`}>
                          {msg.role === "user" ? msg.text : <ChatRichText text={msg.text} />}
                        </div>
                      </div>
                    ))}
                    <div ref={chatEndRef} />
                  </div>

              {/* Chat Input */}
              <div className="border-t-2 border-[#E2E2E2] dark:border-[#444] p-5 flex gap-3 bg-white dark:bg-[#252528]">
                    <input
                      type="text"
                      value={chatInput}
                      aria-label="Ask WYZ Design AI a question"
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSend()}
                      placeholder="Ask about services, pricing, booking..."
                      className="flex-1 px-5 py-3 border-2 border-[#E2E2E2] text-[16px] text-[#333] dark:text-[#e0e0e0] dark:bg-[#252528] dark:border-[#444] placeholder-[#757575] text-center outline-none focus:border-[#DF3131] transition-all rounded-lg"
                    />
                    <button
                      onClick={handleSend}
                      className="px-6 py-3 bg-gradient-to-r from-[#DF3131] to-[#B82020] text-white font-heading font-bold text-[13px] tracking-[0.08em] uppercase hover:shadow-lg transition-all rounded-lg hover:scale-[1.02]"
                    >
                      Send
                    </button>
                  </div>
                </div>
              </div>

              {/* Collapsed quick actions */}
              {!chatOpen && (
                <div className="px-6 py-5 flex flex-wrap justify-center gap-3 bg-gradient-to-b from-[#FFFFFF] to-white dark:from-[#252528] dark:to-[#252528]">
                  {["What services do you offer?", "How much does it cost?", "How do I get started?"].map((q) => (
                    <button
                      key={q}
                      onClick={() => {
                        setChatOpen(true);
                        setChatMessages((prev) => [...prev, { role: "user", text: q }]);
                        setTimeout(() => {
                          setChatMessages((prev) => [...prev, { role: "bot", text: getBotResponse(q) }]);
                        }, 600);
                      }}
                      className="px-4 py-2 text-[12px] border-2 border-[#E2E2E2] dark:border-[#444] text-[#666] dark:text-white/70 hover:border-[#DF3131] hover:text-[#DF3131] transition-all rounded-lg hover:shadow-md hover:scale-[1.02]"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </ScrollReveal>

        {/* FAQ Accordion */}
        <div className="mt-12 space-y-4">
          {filteredFaqs.length === 0 && (
            <div className="text-center py-16">
              <FiSearch className="w-12 h-12 text-[#E2E2E2] mx-auto mb-4" />
              <p className="text-[#666] text-lg">No questions match your search.</p>
              <p className="text-[#666] text-sm mt-1">Try different keywords or browse all categories.</p>
            </div>
          )}
          {filteredFaqs.map((faq, i) => {
            const realIndex = FAQS.indexOf(faq);
            const isOpen = open === realIndex;
            return (
              <ScrollReveal key={realIndex} animation="fadeUp" delay={0.04 * i}>
                <div
                  className={`faq-item border-2 bg-white dark:bg-[#252528] overflow-hidden transition-all duration-300 rounded-xl ${
                    isOpen ? "border-[#DF3131] shadow-lg shadow-[#DF3131]/10" : "border-[#E2E2E2] hover:border-[#DF3131]/50"
                  }`}
                >
                  <button
                    onClick={() => setOpen(isOpen ? null : realIndex)}
                    aria-expanded={isOpen}
                    aria-label={faq.q}
                    className="w-full flex items-center justify-center gap-3 px-4 py-5 text-center group sm:gap-4 sm:px-6"
                  >
                    <div className={`hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-all duration-300 sm:flex ${
                      isOpen ? "bg-[#DF3131] text-white" : "bg-white dark:bg-[#252528] text-[#DF3131] border-2 border-[#E2E2E2] dark:border-[#444] group-hover:border-[#DF3131]"
                    }`}>
                      {(() => { const Icon = faq.icon; return <Icon className="w-5 h-5" />; })()}
                    </div>
                     <span className={`flex-1 min-w-0 pr-1 font-heading font-bold text-[16px] leading-snug text-pretty transition-colors sm:pr-4 text-center ${
                       isOpen ? "text-[#DF3131]" : "text-[#333] dark:text-[#e0e0e0] group-hover:text-[#DF3131]"
                     }`}>
                       {faq.q}
                     </span>
                    <span className={`text-xl font-bold shrink-0 w-10 h-10 flex items-center justify-center rounded-full transition-all duration-300 ${
                      isOpen ? "bg-[#DF3131] text-white rotate-45" : "bg-white dark:bg-[#252528] text-[#DF3131] border-2 border-[#E2E2E2] dark:border-[#444] group-hover:border-[#DF3131]"
                    }`}>
                      +
                    </span>
                  </button>
                  <div
                    className="grid transition-all duration-300"
                    style={{ gridTemplateRows: isOpen ? "1fr" : "0fr", opacity: isOpen ? 1 : 0 }}
                    aria-hidden={!isOpen}
                  >
                    <div className="overflow-hidden">
                      <div className="px-6 pb-6 pt-4 border-t-2 border-[#E2E2E2] dark:border-[#444] bg-gradient-to-br from-[#FFFFFF] to-white dark:from-[#252528] dark:to-[#252528]">
                        <p className="text-[16px] text-[#666] dark:text-[#b0b0b0] leading-[1.8] text-center">{faq.a}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </main>
  );
}
