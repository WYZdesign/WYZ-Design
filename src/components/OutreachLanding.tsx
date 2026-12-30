import Image from "next/image";
import Link from "next/link";

export type LandingImage = { src: string; alt: string };

interface Props {
  eyebrow: string;
  title: string;
  intro: string;
  price: string;
  priceNote: string;
  details: string[];
  images: LandingImage[];
  serviceName: string;
  servicePrice: string;
  serviceUrl: string;
  serviceSlug: string;
}

/**
 * Shared shell for the outreach landing pages (/team-headshots,
 * /food-photography, /event-coverage). One clear price, a small matching
 * photo set, one primary action (Book) plus an email fallback. Plain
 * server markup: no client JS needed.
 */
export default function OutreachLanding({
  eyebrow,
  title,
  intro,
  price,
  priceNote,
  details,
  images,
  serviceName,
  servicePrice,
  serviceUrl,
  serviceSlug,
}: Props) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Service",
            name: serviceName,
            description: intro,
            url: serviceUrl,
            image: "https://www.wyzdesign.com/wyz-og-image.png",
            provider: { "@type": "LocalBusiness", name: "WYZ Design", url: "https://www.wyzdesign.com" },
            areaServed: { "@type": "City", name: "Los Angeles" },
            offers: { "@type": "Offer", price: servicePrice, priceCurrency: "USD" },
          }),
        }}
      />
      <main className="min-h-screen bg-white dark:bg-[#111] pb-20 px-6 pt-28 lg:pt-36">
        <div className="max-w-5xl mx-auto">
          <div className="text-center">
            <p className="text-[#DF3131] font-heading font-bold tracking-[0.2em] uppercase text-[12px] sm:text-sm mb-3">{eyebrow}</p>
            <h1 className="text-[clamp(1.75rem,5vw,3.4rem)] font-heading font-black tracking-[0.08em] uppercase text-[#333] dark:text-white leading-[1.05] mb-5">
              {title}
            </h1>
            <p className="text-[16px] sm:text-lg text-[#666] dark:text-white/65 max-w-2xl mx-auto leading-relaxed mb-8">
              {intro}
            </p>

            <div className="inline-flex flex-col items-center border-2 border-[#DF3131] px-8 py-5 mb-4">
              <span className="text-[#DF3131] font-heading font-black text-[2rem] sm:text-[2.5rem] leading-none">{price}</span>
              <span className="text-[12px] sm:text-[13px] tracking-[0.08em] uppercase text-[#666] dark:text-white/60 mt-2 text-center">{priceNote}</span>
            </div>
            <p className="text-[13px] font-bold tracking-[0.06em] uppercase text-[#333] dark:text-white/80">First project gets 15% off. Free 30-minute consult.</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mt-10 mb-12">
            {images.map((im, i) => (
              <div key={im.src} className="relative aspect-[4/5] overflow-hidden bg-[#F5F5F3] dark:bg-[#252528] border border-[#E2E2E2] dark:border-[#444]">
                <Image
                  src={im.src}
                  alt={im.alt}
                  fill
                  sizes="(max-width: 640px) 50vw, 25vw"
                  className="object-cover"
                  priority={i < 2}
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start mb-12">
            <div className="text-center">
              <h2 className="font-heading font-black tracking-[0.1em] uppercase text-[#333] dark:text-white text-[1.25rem] sm:text-[1.5rem] mb-4 text-center">What you get</h2>
              <ul className="space-y-3 text-[15px] text-[#555] dark:text-white/70 leading-relaxed">
                {details.map((d) => (
                  <li key={d} className="flex items-start justify-center gap-3 text-center">
                    <span className="mt-[7px] w-2 h-2 bg-[#DF3131] shrink-0" aria-hidden="true" />
                    <span className="text-center">{d}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="border border-[#E2E2E2] dark:border-[#444] p-6 sm:p-8 text-center">
              <h2 className="font-heading font-black tracking-[0.1em] uppercase text-[#333] dark:text-white text-[1.25rem] sm:text-[1.5rem] mb-3">Book a session</h2>
              <p className="text-[14px] text-[#666] dark:text-white/60 mb-6">Book and pay securely online. We reply within 24 hours.</p>
              <div className="flex flex-col gap-3">
                <Link
                  href={`/booking?service=${serviceSlug}`}
                  className="block w-full bg-[#DF3131] text-white text-center py-3 font-heading font-bold tracking-[0.14em] uppercase text-[13px] hover:bg-[#B82020] transition-colors"
                >
                  Book &amp; Pay
                </Link>
                <a
                  href="mailto:info@wyzdesign.com"
                  className="block w-full border-2 border-[#333] dark:border-white/40 text-[#333] dark:text-white text-center py-3 font-heading font-bold tracking-[0.14em] uppercase text-[13px] hover:bg-[#333] hover:text-white transition-colors"
                >
                  Email info@wyzdesign.com
                </a>
                <Link href="/photography" className="text-[13px] font-bold tracking-[0.08em] uppercase text-[#DF3131] hover:underline mt-2">
                  See the full portfolio
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
