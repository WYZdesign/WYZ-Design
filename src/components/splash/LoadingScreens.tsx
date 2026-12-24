"use client";

/*
 WYZ Design - Loading Screens (plays on "/" once per session)

 2026-12-21 (Claude): the six short, self-contained loading screens that
 replaced the old click-through splash. Each resolves on its own around
 2.6s and cross-fades into the homepage (HomeEntry.tsx). Tap/click or any
 key still skips straight through. Reduced-motion visitors skip the pool
 entirely. Every loader plays once, in random order, before any repeat.

 2026-12-21 (OpenCode polish): shared Scene chrome (ambient crimson/gold
 glow, film grain, gold hairline frame with corner ticks, sparkles, bottom
 meta bar) so every loader is aligned and formatted the same on mobile,
 narrow and desktop. Copy is accurate: WYZ Design, Los Angeles, Photo /
 Design / Video / Print. Nothing waits on input; all run ~2.6s.
*/

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/utils";
import { R, G, GL, OW, CrownLogo, Wordmark, CSS as BRAND_CSS } from "@/components/splash/SplashBrand";

export type LoaderProps = { onDone: () => void };

/** Every loader below is tuned to resolve right around this mark. */
const DONE_MS = 2600;

function useAutoDone(onDone: () => void, ms: number = DONE_MS) {
  useEffect(() => {
    const t = window.setTimeout(onDone, ms);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- onDone is a stable callback from HomeEntry, re-running this on identity churn would restart the timer
  }, []);
}

const LOADER_CSS = `
@keyframes wyzLdWordIn { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:none} }
@keyframes wyzLdFlipIn { 0%{opacity:0;filter:blur(5px);transform:translateY(22%) scale(.95)} 60%{filter:blur(0)} 100%{opacity:1;transform:none} }
@keyframes wyzLdGlint { 0%{transform:translateX(-160%) skewX(-20deg);opacity:0} 20%{opacity:1} 100%{transform:translateX(360%) skewX(-20deg);opacity:0} }
@keyframes wyzLdEndFlash { 0%,80%{opacity:0} 100%{opacity:.55} }
@keyframes wyzLdCrownGlow { 0%,100%{filter:drop-shadow(0 0 8px rgba(201,162,39,.25))} 50%{filter:drop-shadow(0 0 22px rgba(249,173,77,.7))} }
@keyframes wyzLdDraw { to { stroke-dashoffset: 0; } }
@keyframes wyzLdFlash { 0%,100%{opacity:0} 45%{opacity:1} }
@keyframes wyzLdCurtainL { 0%,64%{transform:translateX(0)} 100%{transform:translateX(-101%)} }
@keyframes wyzLdCurtainR { 0%,64%{transform:translateX(0)} 100%{transform:translateX(101%)} }
@keyframes wyzLdGlow { from{transform:translate3d(-2%,-1%,0) scale(1)} to{transform:translate3d(2%,2%,0) scale(1.08)} }
@keyframes wyzLdTwinkle { 0%,100%{opacity:0;transform:scale(.4) rotate(45deg)} 50%{opacity:.9;transform:scale(1) rotate(45deg)} }
@keyframes wyzLdSheen { 0%{transform:translateX(-130%) skewX(-18deg)} 100%{transform:translateX(280%) skewX(-18deg)} }
@keyframes wyzLdSweep { 0%{background-position:120% 0%} 100%{background-position:-40% 0%} }
@keyframes wyzLdCellPulse { 0%{opacity:0;transform:scale(.55)} 35%{opacity:1;transform:scale(1)} 72%{opacity:1;transform:scale(1)} 100%{opacity:0;transform:scale(.9)} }
@keyframes wyzLdPop { 0%{opacity:0;transform:scale(.82)} 65%{opacity:1;transform:scale(1.04)} 100%{opacity:1;transform:scale(1)} }
@keyframes wyzLdRingPulse { 0%,100%{opacity:.55} 50%{opacity:1} }
@keyframes wyzLdReveal { 0%{opacity:0;transform:translateY(16px) scale(.96)} 100%{opacity:1;transform:none} }
@keyframes wyzLdGridFade { 0%,68%{opacity:1} 100%{opacity:0} }
@keyframes wyzLdCurtainGlint { 0%,60%{opacity:.25} 100%{opacity:0} }
@keyframes wyzLdRays { 0%{opacity:0;transform:scale(.55) rotate(0deg)} 35%{opacity:.9} 70%{opacity:.6} 100%{opacity:0;transform:scale(1.18) rotate(46deg)} }
@keyframes wyzLdFlicker { 0%,10%,14%,22%,26%,100%{opacity:1} 12%,24%{opacity:.3} 40%{opacity:.7} 65%{opacity:1} }
@keyframes wyzLdFillIn { 0%{opacity:0} 100%{opacity:1} }
@keyframes wyzLdMarqueeL { to { transform: translateX(-50%) } }
@keyframes wyzLdMarqueeR { from { transform: translateX(-50%) } to { transform: translateX(0) } }
@keyframes wyzLdRowsOut { 0%,58%{opacity:1} 100%{opacity:0} }
@keyframes wyzLdWave { 0%{transform:scaleY(.14)} 40%{transform:scaleY(1)} 70%{transform:scaleY(.48)} 100%{transform:scaleY(.14)} }
@keyframes wyzLdWaveOut { 0%,62%{opacity:1} 100%{opacity:0} }

.wyzld-scene{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#0c0a09;color:#fff;isolation:isolate}
.wyzld-scene::before{content:"";position:absolute;inset:-22%;z-index:0;background:
 radial-gradient(42% 48% at 18% 22%, rgba(223,49,49,.26), transparent 70%),
 radial-gradient(48% 52% at 84% 78%, rgba(201,162,39,.22), transparent 70%),
 radial-gradient(46% 46% at 72% 16%, rgba(249,173,77,.12), transparent 72%),
 radial-gradient(52% 54% at 24% 84%, rgba(223,49,49,.12), transparent 72%);
 animation:wyzLdGlow 6s ease-in-out infinite alternate;will-change:transform}
.wyzld-scene::after{content:"";position:absolute;inset:0;z-index:1;pointer-events:none;background:radial-gradient(120% 95% at 50% 50%, transparent 52%, rgba(0,0,0,.72) 100%)}
.wyzld-grain{position:absolute;inset:0;z-index:2;pointer-events:none;opacity:.10;mix-blend-mode:overlay;
 background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='.6'/%3E%3C/svg%3E")}
.wyzld-frame{position:absolute;inset:clamp(12px,2.2vw,24px);z-index:4;pointer-events:none;border:1px solid rgba(201,162,39,.28)}
.wyzld-frame i{position:absolute;width:14px;height:14px;border:1px solid rgba(249,173,77,.85)}
.wyzld-frame i:nth-child(1){top:-1px;left:-1px;border-right:none;border-bottom:none}
.wyzld-frame i:nth-child(2){top:-1px;right:-1px;border-left:none;border-bottom:none}
.wyzld-frame i:nth-child(3){bottom:-1px;left:-1px;border-right:none;border-top:none}
.wyzld-frame i:nth-child(4){bottom:-1px;right:-1px;border-left:none;border-top:none}
.wyzld-spark{position:absolute;z-index:2;width:6px;height:6px;background:linear-gradient(135deg,${GL},${G});box-shadow:0 0 10px rgba(249,173,77,.7);transform:rotate(45deg);opacity:0;animation:wyzLdTwinkle 2.4s ease-in-out infinite;pointer-events:none}
.wyzld-content{position:relative;z-index:3;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;width:100%;max-width:min(440px,88vw);padding:0;box-sizing:border-box}
.wyzld-endflash{position:absolute;inset:0;z-index:7;pointer-events:none;background:linear-gradient(105deg, rgba(201,162,39,.85), rgba(249,173,77,.7) 45%, rgba(223,49,49,.65));opacity:0;animation:wyzLdEndFlash 2.6s ease-in both}
.wyzld-glint{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.wyzld-glint span{position:absolute;top:-20%;bottom:-20%;left:0;width:42%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.85),transparent);filter:blur(2px);animation:wyzLdGlint .55s ease 1.2s both}
.wyzld-crown-glow{animation:wyzLdCrownGlow 1.6s ease-in-out infinite}
.wyzld-content .wyz-lockup{filter:drop-shadow(0 0 26px rgba(201,162,39,.28));animation:none}
.wyzld-tag{font-family:'Montserrat',system-ui,sans-serif;text-transform:uppercase;letter-spacing:.3em;font-weight:600;font-size:clamp(9px,1.5vw,12px);color:rgba(255,255,255,.62);margin:clamp(12px,2vh,18px) 0 0;white-space:nowrap;text-align:center;text-shadow:0 1px 12px rgba(0,0,0,.7)}
.wyzld-meta{position:absolute;bottom:clamp(18px,3vw,30px);z-index:5;font-family:'Montserrat',system-ui,sans-serif;font-weight:700;font-size:clamp(7.5px,1.1vw,10.5px);letter-spacing:clamp(.14em,.26em,.26em);text-transform:uppercase;color:rgba(255,255,255,.42);white-space:nowrap;pointer-events:none}
.wyzld-meta-l{left:clamp(22px,4vw,46px)}
.wyzld-meta-r{right:clamp(22px,4vw,46px)}
.wyzld-hint{position:absolute;bottom:clamp(48px,7vw,60px);left:50%;transform:translateX(-50%);z-index:5;font-family:'Montserrat',system-ui,sans-serif;font-weight:600;font-size:clamp(8px,1.05vw,10px);letter-spacing:.3em;text-transform:uppercase;color:rgba(255,255,255,.30);white-space:nowrap;pointer-events:none}

.wyzld-word{font-family:'Montserrat',system-ui,sans-serif;font-weight:900;text-transform:uppercase;letter-spacing:.08em;animation:wyzLdFlipIn .38s cubic-bezier(.2,.9,.25,1) both;line-height:1;white-space:nowrap}
.wyzld-draw path{stroke-dasharray:340;stroke-dashoffset:340;animation:wyzLdDraw 1.35s cubic-bezier(.4,0,.2,1) .1s forwards;filter:drop-shadow(0 0 8px rgba(249,173,77,.55))}
.wyzld-draw-flash{animation:wyzLdFlash .5s ease 1.15s both}
.wyzld-logo-text{display:flex;flex-direction:column;align-items:center;animation:wyzLdReveal .8s cubic-bezier(.2,.9,.25,1) 1.05s both}
.wyzld-draw-flash .wyz-lockup,.wyzld-draw-flash img{animation:none}
.wyzld-curtain{position:absolute;top:0;bottom:0;width:50%;z-index:6;will-change:transform;animation-duration:2.2s;animation-timing-function:cubic-bezier(.72,0,.22,1);animation-delay:.25s;animation-fill-mode:forwards}
.wyzld-curtain-l{left:0;background:linear-gradient(90deg,#0b0908 0%,#14100d 100%);border-right:1px solid rgba(201,162,39,.55);animation-name:wyzLdCurtainL}
.wyzld-curtain-r{right:0;background:linear-gradient(90deg,#14100d 0%,#0b0908 100%);border-left:1px solid rgba(201,162,39,.55);animation-name:wyzLdCurtainR}
.wyzld-curtain::after{content:"";position:absolute;top:0;bottom:0;width:2px;background:linear-gradient(180deg,transparent,${GL},transparent);opacity:.6;animation:wyzLdCurtainGlint 2.2s ease both}
.wyzld-curtain-l::after{right:-1px;box-shadow:0 0 18px rgba(249,173,77,.8)}
.wyzld-curtain-r::after{left:-1px;box-shadow:0 0 18px rgba(249,173,77,.8)}
.wyzld-curtain-word{position:relative;z-index:3;animation:wyzLdPop .9s cubic-bezier(.2,.9,.25,1) .55s both}
.wyzld-bar{position:relative;width:min(280px,62vw);height:3px;margin:clamp(18px,3vh,26px) auto 0;background:rgba(255,255,255,.10);border-radius:99px;overflow:hidden}
.wyzld-bar-fill{position:relative;height:100%;border-radius:99px;background:linear-gradient(90deg,${R},${G} 55%,${GL});overflow:hidden}
.wyzld-bar-fill::after{content:"";position:absolute;top:0;bottom:0;left:0;width:45%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);animation:wyzLdSheen 1.15s ease-in-out infinite}
.wyzld-pct{font-family:'Montserrat',system-ui,sans-serif;font-weight:700;font-size:clamp(9px,1.3vw,11px);letter-spacing:.28em;text-transform:uppercase;color:rgba(255,255,255,.42);margin-top:10px;font-variant-numeric:tabular-nums}
.wyzld-cell{animation:wyzLdCellPulse 2.15s cubic-bezier(.3,.7,.3,1) both;will-change:transform,opacity;position:relative;overflow:hidden}
.wyzld-cell::after{content:"";position:absolute;inset:0;background:linear-gradient(140deg,rgba(255,255,255,.20),transparent 55%)}
.wyzld-grid{position:absolute;inset:0;z-index:0;display:grid;grid-template-columns:repeat(5,1fr);grid-template-rows:repeat(3,1fr);animation:wyzLdGridFade 2.6s ease both;-webkit-mask-image:radial-gradient(ellipse 68% 46% at 50% 50%, transparent 0%, transparent 34%, rgba(0,0,0,.6) 60%, #000 82%);mask-image:radial-gradient(ellipse 68% 46% at 50% 50%, transparent 0%, transparent 34%, rgba(0,0,0,.6) 60%, #000 82%)}
.wyzld-gridword{position:relative;z-index:3;padding:clamp(16px,4vw,30px) clamp(22px,6vw,46px);background:radial-gradient(closest-side, rgba(12,10,9,.82), rgba(12,10,9,0) 78%);animation:wyzLdReveal 1s cubic-bezier(.2,.9,.25,1) .55s both}
.wyzld-ring{transform:rotate(-90deg)}
.wyzld-ringcircle{filter:drop-shadow(0 0 6px rgba(249,173,77,.5))}
.wyzld-ringpulse{animation:wyzLdRingPulse 1.6s ease-in-out infinite}
.wyzld-count{font-family:'Montserrat',system-ui,sans-serif;font-weight:900;line-height:.95;letter-spacing:-.02em;font-variant-numeric:tabular-nums;background:linear-gradient(100deg,#fff 10%,${GL} 45%,${G} 70%,${R} 110%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 0 22px rgba(201,162,39,.28));margin-top:clamp(10px,2vh,16px);white-space:nowrap}
.wyzld-count sup{font-size:.32em;vertical-align:top;margin-left:.06em;-webkit-text-fill-color:${GL}}
.wyzld-beam{position:absolute;inset:0;z-index:2;pointer-events:none;background:linear-gradient(112deg,transparent 30%,rgba(249,173,77,.12) 44%,rgba(255,255,255,.06) 50%,rgba(249,173,77,.12) 56%,transparent 70%);background-size:260% 100%;background-position:120% 0;background-repeat:no-repeat;animation:wyzLdSweep 3.2s ease-in-out .1s both;mix-blend-mode:screen}
.wyzld-sub{font-family:'Montserrat',system-ui,sans-serif;font-weight:700;text-transform:uppercase;letter-spacing:.26em;font-size:clamp(8px,1.2vw,10.5px);color:rgba(255,255,255,.45);margin-top:clamp(10px,1.8vh,16px);white-space:nowrap}

/* 7. Spotlight */
.wyzld-rays{position:absolute;left:50%;top:50%;width:190vmax;height:190vmax;margin-left:-95vmax;margin-top:-95vmax;z-index:0;pointer-events:none;background:repeating-conic-gradient(from 0deg, rgba(249,173,77,.17) 0deg 2deg, transparent 2deg 12deg);-webkit-mask-image:radial-gradient(circle, #000 0%, rgba(0,0,0,.55) 28%, transparent 60%);mask-image:radial-gradient(circle, #000 0%, rgba(0,0,0,.55) 28%, transparent 60%);animation:wyzLdRays 2.6s cubic-bezier(.2,.7,.3,1) both}

/* 8. Neon sign */
.wyzld-neonbox{position:relative;display:inline-flex;align-items:center;justify-content:center;height:clamp(40px,11.5vw,80px);width:100%}
.wyzld-neon{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);font-family:'Montserrat',system-ui,sans-serif;font-weight:900;text-transform:uppercase;letter-spacing:.08em;font-size:clamp(24px,6.4vw,56px);line-height:1;white-space:nowrap}
.wyzld-neon-outline{color:transparent;-webkit-text-stroke:1.5px rgba(249,173,77,.92);filter:drop-shadow(0 0 10px rgba(249,173,77,.5));animation:wyzLdFlicker 1.45s linear .1s both}
.wyzld-neon-fill{background:linear-gradient(100deg,${OW} 10%,${GL} 48%,${G} 70%,${R} 108%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 0 22px rgba(201,162,39,.5));animation:wyzLdFillIn .45s ease 1.35s both}

/* 9. Marquee rows */
.wyzld-mrows{position:absolute;inset:0;z-index:0;display:flex;flex-direction:column;justify-content:center;gap:clamp(10px,2.4vh,26px);pointer-events:none;animation:wyzLdRowsOut 2.6s ease both;overflow:hidden}
.wyzld-mrow{display:flex;white-space:nowrap;width:max-content;will-change:transform}
.wyzld-mrow-a{animation:wyzLdMarqueeL 16s linear infinite}
.wyzld-mrow-b{animation:wyzLdMarqueeR 18s linear infinite}
.wyzld-mrow span{font-family:'Montserrat',system-ui,sans-serif;font-weight:900;text-transform:uppercase;letter-spacing:.12em;font-size:clamp(18px,4.6vw,46px);line-height:1.1;color:rgba(255,255,255,.085);padding:0 clamp(10px,2vw,20px)}
.wyzld-mrow span.hi{color:rgba(201,162,39,.22)}

/* 10. Waveform */
.wyzld-wave{position:absolute;left:0;right:0;top:14%;bottom:14%;z-index:0;display:flex;align-items:center;justify-content:space-between;padding:0 clamp(14px,5vw,64px);pointer-events:none;animation:wyzLdWaveOut 2.6s ease both;-webkit-mask-image:radial-gradient(ellipse 34% 58% at 50% 50%, transparent 0%, transparent 34%, #000 72%);mask-image:radial-gradient(ellipse 34% 58% at 50% 50%, transparent 0%, transparent 34%, #000 72%)}
.wyzld-wbar{width:clamp(4px,.5vw,7px);height:100%;border-radius:99px;background:linear-gradient(180deg,${GL},${G} 45%,${R});transform-origin:center;opacity:.8;animation:wyzLdWave 1.1s ease-in-out infinite}
`;

/* deterministic sparkles (percent coords, delay, size) so SSR === client */
const SPARKLES: Array<[string, string, number, number]> = [
  ["12%", "22%", 0.1, 5],
  ["86%", "18%", 0.7, 4],
  ["78%", "76%", 1.3, 6],
  ["18%", "72%", 0.4, 4],
  ["62%", "12%", 1.0, 4],
  ["34%", "84%", 1.6, 5],
  ["92%", "48%", 0.9, 3],
  ["6%", "46%", 1.4, 3],
];

function Scene({ children, backdrop }: { children: React.ReactNode; backdrop?: React.ReactNode }) {
  return (
    <div className="wyzld-scene">
      <div className="wyzld-beam" aria-hidden="true" />
      {SPARKLES.map(([left, top, delay, size], i) => (
        <span key={i} className="wyzld-spark" aria-hidden="true" style={{ left, top, width: size, height: size, animationDelay: `${delay}s` }} />
      ))}
      <div className="wyzld-grain" aria-hidden="true" />
      {backdrop}
      <div className="wyzld-frame" aria-hidden="true"><i /><i /><i /><i /></div>
      <div className="wyzld-content">{children}</div>
      <div className="wyzld-endflash" aria-hidden="true" />
      <div className="wyzld-meta wyzld-meta-l" aria-hidden="true">WYZ DESIGN</div>
      <div className="wyzld-hint" aria-hidden="true">Tap anywhere to skip</div>
      <div className="wyzld-meta wyzld-meta-r" aria-hidden="true">CHICAGO / LOS ANGELES</div>
    </div>
  );
}

/* ---------- 1. Photo odometer: a gold ring fills while the true 200,000+ photo count rolls up ---------- */
const PHOTO_TOTAL = 200000;
function CounterReveal({ onDone }: LoaderProps) {
  useAutoDone(onDone);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (prefersReducedMotion()) {
      setN(PHOTO_TOTAL);
      return;
    }
    const start = performance.now();
    const dur = 2200;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setN(Math.round(eased * PHOTO_TOTAL));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  const RR = 62;
  const C = 2 * Math.PI * RR;
  const pct = n / PHOTO_TOTAL;
  return (
    <Scene>
      <div className="wyzld-ringpulse" style={{ position: "relative", width: "clamp(122px, 30vw, 170px)", aspectRatio: "1 / 1", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg className="wyzld-ring" viewBox="0 0 140 140" width="100%" height="100%" aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
          <defs>
            <linearGradient id="wyzLdRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={R} />
              <stop offset="55%" stopColor={G} />
              <stop offset="100%" stopColor={GL} />
            </linearGradient>
          </defs>
          <circle cx="70" cy="70" r={RR} fill="none" stroke="rgba(255,255,255,.10)" strokeWidth="1.6" />
          <circle className="wyzld-ringcircle" cx="70" cy="70" r={RR} fill="none" stroke="url(#wyzLdRingGrad)" strokeWidth="2.6" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - pct)} />
        </svg>
        <CrownLogo size={50} />
      </div>
      <div className="wyzld-count" style={{ fontSize: "clamp(34px, 9.5vw, 78px)" }}>
        {n.toLocaleString("en-US")}
        <sup>+</sup>
      </div>
      <div className="wyzld-sub">PHOTOS DELIVERED</div>
    </Scene>
  );
}

/* ---------- 2. Logo draw: the crown's outline draws itself on, then the gold mark locks in ---------- */
// 2026-12-24 (Claude): Torree reported this drawn outline was "the wrong
// shape" -- it was a rough 3-evenly-spaced-peaks guess that never matched
// the real crown (/wyz-crown.webp, which CrownLogo renders once the draw
// finishes): the real mark has two small jagged points on the left, two
// thin tall twin spikes center, then a lower sweeping flourish on the
// right (not a third symmetric peak). Re-traced to follow that silhouette.
function LogoDraw({ onDone }: LoaderProps) {
  useAutoDone(onDone);
  return (
    <Scene>
      <div className="wyzld-draw" style={{ marginBottom: "clamp(14px,2.6vh,22px)", position: "relative", display: "flex", justifyContent: "center", padding: "6px 16px" }}>
        <svg viewBox="0 0 128 84" width="clamp(82px, 16vw, 112px)" height={(112 * 84) / 128 / 1.36} aria-hidden="true" style={{ overflow: "visible" }}>
          <path d="M8 80 L12 40 L26 58 L32 34 L42 52 L50 6 L56 30 L64 10 L72 46 L84 34 L96 50 L106 38 L116 62 L120 80 Z" fill="none" stroke={G} strokeWidth="3" strokeLinejoin="round" />
        </svg>
        <div className="wyzld-draw-flash" style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <CrownLogo size={112} />
        </div>
        <div className="wyzld-glint" aria-hidden="true"><span /></div>
      </div>
      <div className="wyzld-logo-text">
        <Wordmark color={OW} />
        <div className="wyzld-tag">PHOTO + DESIGN / LOS ANGELES</div>
      </div>
    </Scene>
  );
}

/* ---------- 3. Word cycle: quick words flip by and land on the brand lockup ---------- */
const CYCLE_WORDS = ["PHOTO", "VIDEO", "DESIGN", "PRINT", "WYZ DESIGN"];
function WordCycle({ onDone }: LoaderProps) {
  useAutoDone(onDone);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (prefersReducedMotion()) {
      setI(CYCLE_WORDS.length - 1);
      return;
    }
    const id = setInterval(() => setI((p) => Math.min(p + 1, CYCLE_WORDS.length - 1)), 430);
    return () => clearInterval(id);
  }, []);
  const isLast = i === CYCLE_WORDS.length - 1;
  return (
    <Scene>
      {isLast ? (
        <div className="wyzld-word" key="lockup" style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Wordmark color={OW} />
          <div className="wyzld-tag">PHOTO + DESIGN / LOS ANGELES</div>
        </div>
      ) : (
        <>
          <div className="wyzld-word" key={CYCLE_WORDS[i]} style={{
            fontSize: "clamp(34px, 9vw, 86px)",
            fontWeight: 900,
            background: `linear-gradient(100deg, ${OW} 10%, ${GL} 50%, ${G} 70%, ${R} 108%)`,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            WebkitTextFillColor: "transparent",
            filter: "drop-shadow(0 0 24px rgba(201,162,39,.25))",
          }}>
            {CYCLE_WORDS[i]}
          </div>
          <div className="wyzld-sub">PHOTO / VIDEO / BRAND / WEB</div>
        </>
      )}
    </Scene>
  );
}

/* ---------- 4. Curtain reveal: gold-edged panels pull apart off the mark ---------- */
function CurtainReveal({ onDone }: LoaderProps) {
  useAutoDone(onDone);
  return (
    <Scene
      backdrop={
        <>
          <div className="wyzld-curtain wyzld-curtain-l" aria-hidden="true" />
          <div className="wyzld-curtain wyzld-curtain-r" aria-hidden="true" />
        </>
      }
    >
      <div className="wyzld-curtain-word">
        <div style={{ display: "flex", justifyContent: "center", marginBottom: "clamp(12px,2.4vh,18px)" }}>
          <CrownLogo size={72} />
        </div>
        <Wordmark color={OW} />
        <div className="wyzld-tag">PHOTO + DESIGN / LOS ANGELES</div>
      </div>
    </Scene>
  );
}

/* ---------- 5. Progress bar: a gold-to-red bar and percentage fill together under the mark ---------- */
function ProgressBar({ onDone }: LoaderProps) {
  useAutoDone(onDone);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (prefersReducedMotion()) {
      setN(100);
      return;
    }
    const start = performance.now();
    const dur = 2200;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setN(Math.round(eased * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <Scene>
      <div className="wyzld-crown-glow" style={{ display: "flex", justifyContent: "center", marginBottom: "clamp(14px,2.4vh,20px)" }}>
        <CrownLogo size={68} />
      </div>
      <Wordmark color={OW} />
      <div className="wyzld-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={n} aria-label="Loading WYZ Design">
        <div className="wyzld-bar-fill" style={{ width: `${n}%` }} />
      </div>
      <div className="wyzld-pct">{n}%</div>
    </Scene>
  );
}

/* ---------- 6. Grid reveal: a brand-toned mosaic waves in and clears to the mark ---------- */
const GRID_COLS = 5;
const GRID_ROWS = 3;
function GridReveal({ onDone }: LoaderProps) {
  useAutoDone(onDone);
  return (
    <Scene
      backdrop={
        <div className="wyzld-grid" aria-hidden="true">
          {Array.from({ length: GRID_COLS * GRID_ROWS }).map((_, i) => {
            const col = i % GRID_COLS;
            const row = Math.floor(i / GRID_COLS);
            const tone = i % 4 === 0 ? R : i % 4 === 1 ? G : i % 4 === 2 ? "#1d1612" : "#2a1a14";
            return (
              <div
                key={i}
                className="wyzld-cell"
                style={{ background: tone, animationDelay: `${(col + row) * 65}ms` }}
              />
            );
          })}
        </div>
      }
    >
      <div className="wyzld-gridword">
        <Wordmark color={OW} />
        <div className="wyzld-tag">PHOTO + DESIGN / LOS ANGELES</div>
      </div>
    </Scene>
  );
}

/* ---------- 7. Spotlight: gold rays fan out behind the mark and sweep away ---------- */
function SpotlightReveal({ onDone }: LoaderProps) {
  useAutoDone(onDone);
  return (
    <Scene backdrop={<div className="wyzld-rays" aria-hidden="true" />}>
      <div className="wyzld-crown-glow" style={{ display: "flex", justifyContent: "center", marginBottom: "clamp(12px,2.4vh,18px)" }}>
        <CrownLogo size={74} />
      </div>
      <div className="wyzld-logo-text" style={{ animationDelay: ".45s" }}>
        <Wordmark color={OW} />
        <div className="wyzld-tag">PHOTO + DESIGN / LOS ANGELES</div>
      </div>
    </Scene>
  );
}

/* ---------- 8. Neon sign: the outline flickers on, then the gradient fill ignites ---------- */
function NeonSign({ onDone }: LoaderProps) {
  useAutoDone(onDone);
  return (
    <Scene>
      <div style={{ display: "flex", justifyContent: "center", marginBottom: "clamp(10px,2vh,16px)" }}>
        <CrownLogo size={56} />
      </div>
      <div className="wyzld-neonbox" aria-label="WYZ Design">
        <div className="wyzld-neon wyzld-neon-outline" aria-hidden="true">WYZ DESIGN</div>
        <div className="wyzld-neon wyzld-neon-fill" aria-hidden="true">WYZ DESIGN</div>
      </div>
      <div className="wyzld-tag">PHOTO + DESIGN / LOS ANGELES</div>
    </Scene>
  );
}

/* ---------- 9. Marquee rows: two rows of service words slide past, then give way to the mark ---------- */
const MARQUEE_WORDS = ["PHOTO", "DESIGN", "VIDEO", "PRINT", "EVENTS", "LOS ANGELES", "WYZ DESIGN"];
function MarqueeRows({ onDone }: LoaderProps) {
  useAutoDone(onDone);
  const row = (offset: number) => (
    <>
      {[0, 1].map((rep) =>
        MARQUEE_WORDS.map((w, i) => (
          <span key={`${rep}-${i}`} className={(i + offset) % 3 === 0 ? "hi" : ""}>{w}</span>
        ))
      )}
    </>
  );
  return (
    <Scene
      backdrop={
        <div className="wyzld-mrows" aria-hidden="true">
          <div className="wyzld-mrow wyzld-mrow-a">{row(0)}</div>
          <div className="wyzld-mrow wyzld-mrow-b">{row(1)}</div>
        </div>
      }
    >
      <div className="wyzld-gridword" style={{ animationDelay: ".55s" }}>
        <Wordmark color={OW} />
        <div className="wyzld-tag">PHOTO + DESIGN / LOS ANGELES</div>
      </div>
    </Scene>
  );
}

/* ---------- 10. Sound wave: a gold-to-red waveform pulses outward and clears to the mark ---------- */
const WAVE_BARS = 34;
function Waveform({ onDone }: LoaderProps) {
  useAutoDone(onDone);
  return (
    <Scene
      backdrop={
        <div className="wyzld-wave" aria-hidden="true">
          {Array.from({ length: WAVE_BARS }).map((_, i) => {
            const d = Math.abs(i - (WAVE_BARS - 1) / 2);
            return (
              <div
                key={i}
                className="wyzld-wbar"
                style={{ animationDelay: `${Math.round(d * 42 + (i % 3) * 70)}ms`, height: `${38 + ((i * 37) % 60)}%` }}
              />
            );
          })}
        </div>
      }
    >
      <div className="wyzld-gridword" style={{ animationDelay: ".35s" }}>
        <Wordmark color={OW} />
        <div className="wyzld-tag">PHOTO + DESIGN / LOS ANGELES</div>
      </div>
    </Scene>
  );
}

/* ============ REGISTRY + RANDOM + GALLERY ============ */
const LOADERS: { name: string; desc: string; Comp: (p: LoaderProps) => React.JSX.Element; bg: string }[] = [
  { name: "Photo odometer", desc: "A gold ring fills while 200,000+ photos delivered rolls up", Comp: CounterReveal, bg: "#0c0a09" },
  { name: "Logo draw", desc: "The crown outline draws on, glints, then the mark locks in", Comp: LogoDraw, bg: "#0c0a09" },
  { name: "Word cycle", desc: "Photo, Video, Design, Print flip by, landing on WYZ Design", Comp: WordCycle, bg: "#0c0a09" },
  { name: "Curtain reveal", desc: "Gold-edged panels pull apart off the mark", Comp: CurtainReveal, bg: "#0c0a09" },
  { name: "Progress bar", desc: "A gold-to-red bar and percentage fill under the wordmark", Comp: ProgressBar, bg: "#0c0a09" },
  { name: "Grid reveal", desc: "A brand-toned mosaic waves in and clears to the mark", Comp: GridReveal, bg: "#0c0a09" },
  { name: "Spotlight", desc: "Gold rays fan out behind the mark and sweep away", Comp: SpotlightReveal, bg: "#0c0a09" },
  { name: "Neon sign", desc: "The outline flickers on, then the gradient fill ignites", Comp: NeonSign, bg: "#0c0a09" },
  { name: "Marquee rows", desc: "Service words slide past, then give way to the mark", Comp: MarqueeRows, bg: "#0c0a09" },
  { name: "Sound wave", desc: "A gold-to-red waveform pulses outward and clears to the mark", Comp: Waveform, bg: "#0c0a09" },
];

export const LOADER_COUNT = LOADERS.length;

/* Shuffled-bag rotation: every loader plays once, in random order, before
   any repeat, tracked in localStorage. Pure time-driven animations, one
   pool covers every visitor. */
function shuffledBag(n: number): number[] {
  const bag = Array.from({ length: n }, (_, i) => i);
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}
function pickLoader(): number {
  const bagKey = "wyz-loader-bag";
  let bag: number[] = [];
  try {
    const raw = localStorage.getItem(bagKey);
    if (raw) bag = (JSON.parse(raw) as number[]).filter((i) => i >= 0 && i < LOADERS.length);
  } catch {}
  if (bag.length === 0) bag = shuffledBag(LOADERS.length);
  const next = bag.pop();
  try {
    localStorage.setItem(bagKey, JSON.stringify(bag));
  } catch {}
  return next ?? 0;
}

export function RandomLoader({ onDone }: LoaderProps) {
  const [i, setI] = useState<number | null>(null);
  // Dev-mode StrictMode double-invokes effects on mount; guard so
  // pickLoader()'s bag.pop() only fires once per real page load.
  const pickedRef = useRef(false);
  useEffect(() => {
    if (pickedRef.current) return;
    pickedRef.current = true;
    if (prefersReducedMotion()) {
      onDone();
      return;
    }
    setI(pickLoader());
    // eslint-disable-next-line react-hooks/exhaustive-deps -- onDone is a stable callback from HomeEntry
  }, []);
  if (i === null) return null;
  const C = LOADERS[i].Comp;
  return (
    <>
      {/* BRAND_CSS carries the .wyz-lockup/.wyz-grad rules Wordmark and
          CrownLogo depend on for real Montserrat sizing and gradient fill. */}
      <style>{BRAND_CSS + LOADER_CSS}</style>
      <C onDone={onDone} />
    </>
  );
}

export default function LoaderGallery() {
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => {
    if (open === null) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
    };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [open]);
  const Active = open !== null ? LOADERS[open].Comp : null;
  return (
    <div style={{ minHeight: "100vh", background: "#0e0c0b", padding: "48px 32px", fontFamily: "var(--font-body),system-ui,sans-serif" }}>
      <style>{BRAND_CSS + LOADER_CSS}</style>
      <div style={{ maxWidth: 1180, margin: "0 auto" }}>
        <h1 style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 900, color: OW, textAlign: "center", letterSpacing: ".05em", fontSize: 38, margin: 0 }}>
          LOADING <span style={{ color: R }}>SCREENS</span>
        </h1>
        <p style={{ color: "#757575", textAlign: "center", marginTop: 8, fontSize: 15 }}>
          {LOADERS.length} variants, each finishes on its own around 2.6s. This is what plays on &quot;/&quot; instead of the old click-through splash. Click a card to preview it full screen, Escape to close.
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(300px, 100%), 1fr))", gap: 18 }}>
          {LOADERS.map((v, idx) => (
            <button
              key={idx}
              className="wyz-card"
              aria-label={`Preview ${v.name}`}
              style={{ background: v.bg, position: "relative", padding: 0, border: "1px solid #2a2522", borderRadius: 14, aspectRatio: "16/10", overflow: "hidden", cursor: "pointer" }}
              onClick={() => setOpen(idx)}
            >
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: 16, textAlign: "left", background: "linear-gradient(to top,rgba(0,0,0,.85),transparent)" }}>
                <div style={{ fontFamily: "'Montserrat',sans-serif", fontWeight: 700, color: "#fff", letterSpacing: ".05em", textTransform: "uppercase", fontSize: 16 }}>{v.name}</div>
                <div style={{ color: "#bbb", fontSize: 12.5, marginTop: 3 }}>{v.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
      {Active !== null && (
        <div style={{ position: "fixed", inset: 0, zIndex: 999999 }}>
          <div style={{ position: "absolute", inset: 0 }}>
            <Active onDone={() => setOpen(null)} />
          </div>
          <button
            onClick={() => setOpen(null)}
            style={{ position: "absolute", top: 30, right: 40, zIndex: 210, padding: "8px 16px", borderRadius: 999, border: "1px solid rgba(255,255,255,.25)", background: "rgba(255,255,255,.1)", backdropFilter: "blur(6px)", color: "#fff", fontSize: 13, cursor: "pointer" }}
          >
            Close
          </button>
          <div style={{ position: "absolute", top: 40, left: 42, zIndex: 210, color: "rgba(255,255,255,.45)", fontSize: 12, fontFamily: "'Montserrat',sans-serif", letterSpacing: ".18em", textTransform: "uppercase" }}>
            {LOADERS[open!].name}
          </div>
        </div>
      )}
    </div>
  );
}
