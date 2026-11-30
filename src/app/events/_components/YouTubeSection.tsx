"use client";
import { useRef, useState } from "react";
import AnimatedCounter from "@/components/AnimatedCounter";

export default function YouTubeSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.5 });
  const [isHovering, setIsHovering] = useState(false);

  const ytPath = "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z";

  const ytRows = [
    { color: "#FF0000" },
    { color: "#FFFFFF" },
    { color: "#FF1A1A" },
    { color: "#CC0000" },
    { color: "#FF4D4D" },
    { color: "#FF8080" },
  ];

  const LogoItem = ({ color, col, row }: { color: string; col: number; row: number }) => {
    // col/row map this logo's actual on-screen grid position (0-1 in each axis) so the
    // spotlight proximity is measured against where the item really sits, not a flattened
    // index that ignored which of the 8 marquee rows it was in.
    const dist = Math.sqrt(
      Math.pow((col % 8) / 7 - mousePos.x, 2) +
      Math.pow(row / 7 - mousePos.y, 2)
    );
    const proximity = isHovering ? Math.max(0, 1 - dist * 1.5) : 0;

    return (
      <div
        className="flex-none flex items-center gap-2 px-6 py-3 transition-all duration-300"
        style={{
          opacity: isHovering ? 0.2 + proximity * 0.8 : undefined,
        }}
      >
        <svg className="w-10 h-10 sm:w-12 sm:h-12" fill={color} viewBox="0 0 24 24"><path d={ytPath}/></svg>
      </div>
    );
  };

  const buildRow = (arr: typeof ytRows, times: number) => Array.from({ length: times }, () => arr).flat();

  return (
  <div
    ref={sectionRef}
    className="relative overflow-hidden bg-[#0a0a0a]"
    onMouseMove={(e) => {
      const rect = sectionRef.current?.getBoundingClientRect();
      if (!rect) return;
      setMousePos({
        x: (e.clientX - rect.left) / rect.width,
        y: (e.clientY - rect.top) / rect.height,
      });
    }}
    onMouseEnter={() => setIsHovering(true)}
    onMouseLeave={() => setIsHovering(false)}
  >
  {/* 2026-10-10 (Claude, board K11): the dark overlay below was already
      unconditional (good, keep it always on). The red radial-gradient
      "spotlight" right after it was NOT gated on isHovering at all -- it
      always rendered, centered at the default mousePos (0.5, 0.5) whenever
      the cursor wasn't actively over the section, so a faint glow sat
      visible at rest instead of appearing only on hover. Fixed by fading
      it in/out with isHovering, same transition duration as the per-logo
      hover effects elsewhere in this component. */}
  <div className="absolute inset-0 z-0 bg-black/65" />
  <div
    className="absolute inset-0 z-[5] pointer-events-none transition-opacity duration-300"
    style={{
      opacity: isHovering ? 1 : 0,
      background: `radial-gradient(circle 280px at ${mousePos.x * 100}% ${mousePos.y * 100}%, rgba(255,0,0,0.18), transparent 70%)`,
    }}
  />

  <div className="absolute inset-0 z-10 flex flex-col justify-between gap-6 py-8 opacity-40">
  <div className="overflow-hidden py-3">
    <div className="flex whitespace-nowrap animate-marquee-left">
      {buildRow(ytRows, 8).map((logo, i) => (<LogoItem key={`r1-${i}`} color={logo.color} col={i} row={0} />))}
    </div>
  </div>
  <div className="overflow-hidden py-3">
    <div className="flex whitespace-nowrap animate-marquee-right">
      {buildRow([...ytRows].reverse(), 8).map((logo, i) => (<LogoItem key={`r2-${i}`} color={logo.color} col={i} row={1} />))}
    </div>
  </div>
  <div className="overflow-hidden py-3">
    <div className="flex whitespace-nowrap animate-marquee-left-fast">
      {buildRow(ytRows, 8).map((logo, i) => (<LogoItem key={`r3-${i}`} color={logo.color} col={i} row={2} />))}
    </div>
  </div>
  <div className="overflow-hidden py-3">
    <div className="flex whitespace-nowrap animate-marquee-right">
      {buildRow([...ytRows].reverse(), 8).map((logo, i) => (<LogoItem key={`r4-${i}`} color={logo.color} col={i} row={3} />))}
    </div>
  </div>
  <div className="overflow-hidden py-3">
    <div className="flex whitespace-nowrap animate-marquee-left">
      {buildRow(ytRows, 8).map((logo, i) => (<LogoItem key={`r5-${i}`} color={logo.color} col={i} row={4} />))}
    </div>
  </div>
  <div className="overflow-hidden py-3">
    <div className="flex whitespace-nowrap animate-marquee-right-fast">
      {buildRow([...ytRows].reverse(), 8).map((logo, i) => (<LogoItem key={`r6-${i}`} color={logo.color} col={i} row={5} />))}
    </div>
  </div>
  <div className="overflow-hidden py-3">
    <div className="flex whitespace-nowrap animate-marquee-left">
      {buildRow(ytRows, 8).map((logo, i) => (<LogoItem key={`r7-${i}`} color={logo.color} col={i} row={6} />))}
    </div>
  </div>
  <div className="overflow-hidden py-3">
    <div className="flex whitespace-nowrap animate-marquee-right">
      {buildRow([...ytRows].reverse(), 8).map((logo, i) => (<LogoItem key={`r8-${i}`} color={logo.color} col={i} row={7} />))}
    </div>
  </div>
  </div>

 <div className="relative z-20 flex flex-col items-center justify-center py-20 sm:py-28 px-6 text-center">
 <div className="yt-float mb-8">
 <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#FF0000] flex items-center justify-center yt-pulse shadow-lg shadow-[#FF0000]/40">
 <svg className="w-10 h-10 sm:w-12 sm:h-12 text-white ml-1" fill="currentColor" viewBox="0 0 24 24"><path d={ytPath}/></svg>
 </div>
 </div>
 <h2 className="text-[2.25rem] sm:text-[2rem] md:text-[2.5rem] lg:text-[3.5rem] font-heading font-black text-white tracking-[0.08em] leading-tight mb-4">
 SUBSCRIBE TO OUR<br />
 <span className="text-[#FF0000]">YOUTUBE</span>
 </h2>
  <p className="text-white/60 text-[16px] sm:text-[17px] max-w-lg leading-relaxed mb-8">
 Watch full event recaps, behind-the-scenes footage, live performances, and exclusive content from every WYZ Design event.
 </p>
  <div className="flex flex-row flex-wrap gap-4 items-center justify-center">
  <a href="https://www.youtube.com/@wyzdesign?sub_confirmation=1" target="_blank" rel="noopener noreferrer"
  className="inline-flex items-center gap-2 sm:gap-3 px-6 sm:px-10 py-3 sm:py-4 bg-[#FF0000] text-white font-heading font-bold tracking-[0.12em] text-[12px] sm:text-[15px] text-center hover:bg-[#CC0000] transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-[#FF0000]/30">
  <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M10 15l5.19-3L10 9v6m11.56-7.83c.13.47.22 1.1.28 1.9.07.8.1 1.49.1 2.09L22 12c0 2.19-.16 3.8-.44 4.83-.25.9-.83 1.48-1.73 1.73-.47.13-1.33.22-2.65.28-1.3.07-2.49.1-3.59.1L12 19c-4.19 0-6.8-.16-7.83-.44-.9-.25-1.48-.83-1.73-1.73-.13-.47-.22-1.1-.28-1.9-.07-.8-.1-1.49-.1-2.09L2 12c0-2.19.16-3.8.44-4.83.25-.9.83-1.48 1.73-1.73.47-.13 1.33-.22 2.65-.28 1.3-.07 2.49.1 3.59.1L12 5c4.19 0 6.8.16 7.83.44.9.25 1.48.83 1.73 1.73z"/></svg>
SUBSCRIBE
</a>
<a href="https://www.youtube.com/@wyzdesign" target="_blank" rel="noopener noreferrer"
className="inline-flex items-center gap-2 sm:gap-3 px-6 sm:px-10 py-3 sm:py-4 bg-white text-[#111] border-2 border-white font-heading font-bold tracking-[0.12em] text-[12px] sm:text-[15px] text-center hover:bg-[#FF0000] hover:text-white hover:border-[#FF0000] transition-all hover:scale-[1.02]">
VISIT CHANNEL
</a>
 </div>
  <div className="flex flex-wrap justify-center gap-6 sm:gap-8 lg:gap-12 mt-10 pt-8 border-t border-white/25">
 <AnimatedCounter end={90} suffix="+" label="Client Events" className="text-[2.1rem] sm:text-[2.8rem] font-heading font-black text-[#FF0000]" labelClassName="text-[11px] sm:text-[12px] text-white/40 tracking-[0.15em] uppercase" />
 <AnimatedCounter end={12} suffix="+" label="DIY Shows" className="text-[2.1rem] sm:text-[2.8rem] font-heading font-black text-[#FF0000]" labelClassName="text-[11px] sm:text-[12px] text-white/40 tracking-[0.15em] uppercase" />
 <AnimatedCounter end={600} suffix="+" label="Live Shows" className="text-[2.1rem] sm:text-[2.8rem] font-heading font-black text-[#FF0000]" labelClassName="text-[11px] sm:text-[12px] text-white/40 tracking-[0.15em] uppercase" />
 </div>
 </div>
 </div>
 );
}
