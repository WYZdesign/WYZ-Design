"use client";

import Link from "next/link";
import ScrollReveal from "@/components/ScrollReveal";
import TextMaskReveal from "@/components/TextMaskReveal";

type GearGroup = { label: string; items: string[] };

const PERSONAL_GEAR: GearGroup[] = [
  {
    label: "Camera & Lens",
    items: [
      "Canon EOS R50",
      "Canon AD-E1 multi-function shoe adapter + EF/RF lens adapters",
      "Sigma 18-35mm f/1.8 DC HSM Art",
      "K&F Concept 1/8 Black Mist diffusion filter",
      "K&F Concept variable ND filter",
      "Handheld fractal glass prisms",
    ],
  },
  {
    label: "Rigging & Video",
    items: [
      "SmallRig camera cage for the R50 (built-in Arca-Swiss baseplate) + tripod",
      "FeiyuTech 3-axis motorized gimbal",
      "ILOKNZI teleprompter",
      "Silkland HDMI cable",
      "Elgato Cam Link 4K + Bescor LP-E17 dummy battery",
    ],
  },
  {
    label: "Studio Lighting",
    items: [
      "Paul C. Buff AlienBees studio strobes",
      "Godox TT600 speedlite",
      "Godox X2T-C wireless TTL trigger",
      "Godox S-Type Bowens mount bracket",
    ],
  },
  {
    label: "On-Camera & Continuous",
    items: [
      "Flashpoint Flashback Junior on-camera flash",
      "Godox FV150 continuous/strobe hybrid light",
      "Continuous RGB & bi-color LED bar/tube wands",
      "Continuous white LED panel lights",
    ],
  },
  {
    label: "Audio",
    items: [
      "Phenyx Pro PTU-52 2-channel wireless lavalier system",
      "Wired podcast microphones on boom arms",
      "Backup wired XLR lavaliers",
      "Zoom PodTrak P4 mixer",
      "WH201A headset",
    ],
  },
  {
    label: "Print & Merch Fabrication",
    items: [
      "75\" backdrop crossbar (two backdrop paper rolls side by side)",
      "Canon PIXMA wide-format inkjet (up to 13x19)",
      "Cricut EasyPress 3",
      "VEVOR heat press",
      "Silhouette vinyl/paper cutter",
    ],
  },
];

const STUDIO_ACCESS: GearGroup[] = [
  {
    label: "FD Photo Studio house gear (available via studio access, not owned)",
    items: [
      "Beauty dishes with diffusion socks",
      "Large octaboxes, rectangular softboxes, and slim stripboxes",
      "Optical snoots, standard metal cone snoots, and pattern gobos",
      "C-stands and grip heads",
      "Industrial floor fans",
      "Rolling backdrop / CYC walls",
      "Specialty sets: Rain Room (Main Studio B), Art 4 wood/blinds, Art 2 blackout, Hill 2 Showtime lighting rig, DTLA daylight lofts",
    ],
  },
];

function GearBlock({ group }: { group: GearGroup }) {
  return (
    <div className="h-full bg-white dark:bg-[#1a1a1a] border border-[#E2E2E2] dark:border-white/10 p-5 sm:p-6 text-center">
      <h3 className="text-[13px] font-heading font-bold tracking-[0.14em] uppercase text-[#DF3131] mb-3 text-center">
        {group.label}
      </h3>
      <ul className="space-y-1.5">
        {group.items.map((item) => (
          <li key={item} className="text-[14px] leading-relaxed text-[#555] dark:text-white/70 flex items-start justify-center gap-2 text-center">
            <span className="text-[#DF3131] select-none mt-0.5">•</span>
            <span className="text-center">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function GearPage() {
  return (
    <main className="min-h-screen bg-white dark:bg-[#111] pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: "Gear & Equipment",
            description:
              "The camera, lighting, audio, and production kit behind WYZ Design shoots, plus studio access available through FD Photo Studio.",
            url: "https://www.wyzdesign.com/gear",
            isPartOf: { "@type": "WebSite", name: "WYZ Design", url: "https://www.wyzdesign.com" },
          }),
        }}
      />

      <div className="max-w-5xl mx-auto px-6 pt-20 sm:pt-28 lg:pt-32">
        <ScrollReveal animation="fadeUp">
          <div className="text-center mb-14 sm:mb-20">
            <p className="text-[#DF3131] font-heading font-bold tracking-[0.15em] uppercase text-sm mb-3">
              Behind the Lens
            </p>
            <TextMaskReveal direction="up">
              <h1
                className="text-[2rem] sm:text-[2.5rem] md:text-[3rem] lg:text-[3.6rem] font-heading font-black tracking-[0.1em] uppercase text-[#333333] dark:text-[#e0e0e0] mb-6"
                style={{ lineHeight: 0.95 }}
              >
                Gear &amp; Equipment
              </h1>
            </TextMaskReveal>
            <p className="text-lg text-[#666665] dark:text-white/60 max-w-2xl mx-auto">
              What actually shows up on set. Personal kit I own and shoot with, plus studio access
              available through FD Photo Studio for bigger productions.
            </p>
          </div>
        </ScrollReveal>

        <ScrollReveal animation="fadeUp">
          <section className="mb-16">
            <h2 className="text-[1.35rem] sm:text-[1.6rem] md:text-[1.9rem] font-heading font-bold tracking-[0.12em] uppercase text-[#333333] dark:text-[#e0e0e0] mb-2 text-center">
              Personal Kit
            </h2>
            <p className="text-[14px] text-[#666665] dark:text-white/50 mb-7 text-center">
              Owned and active on every shoot.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {PERSONAL_GEAR.map((g) => (
                <GearBlock key={g.label} group={g} />
              ))}
            </div>
          </section>
        </ScrollReveal>

        <ScrollReveal animation="fadeUp">
          <section className="mb-16">
            <h2 className="text-[1.35rem] sm:text-[1.6rem] md:text-[1.9rem] font-heading font-bold tracking-[0.12em] uppercase text-[#333333] dark:text-[#e0e0e0] mb-2 text-center">
              Studio Access
            </h2>
            <p className="text-[14px] text-[#666665] dark:text-white/50 mb-7 text-center">
              House equipment available through FD Photo Studio access, not personal property.
            </p>
            <div className="grid grid-cols-1 gap-5">
              {STUDIO_ACCESS.map((g) => (
                <GearBlock key={g.label} group={g} />
              ))}
            </div>
          </section>
        </ScrollReveal>

        <ScrollReveal animation="fadeUp">
          <div className="text-center border-t border-[#E2E2E2] dark:border-white/10 pt-12">
            <p className="text-[15px] text-[#666665] dark:text-white/60 mb-6">
              Curious what the kit can do for your shoot?
            </p>
            <Link
              href="/booking?service=photoshoot"
              className="inline-block px-8 py-3 bg-[#DF3131] text-white text-[13px] font-heading font-bold tracking-[0.14em] uppercase hover:bg-[#c52828] transition-colors"
            >
              Book a Shoot
            </Link>
          </div>
        </ScrollReveal>
      </div>
    </main>
  );
}
