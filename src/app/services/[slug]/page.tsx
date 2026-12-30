import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Image from "next/image";
import { SERVICES, getService, formatPriceCents } from "@/lib/service-catalog";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();
  const title = `${service.name} — ${service.priceLabel} | WYZ Design`;
  const url = `https://www.wyzdesign.com/services/${service.slug}`;
  return {
    title,
    description: service.description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description: service.description,
      url,
      siteName: "WYZ Design",
      type: "website",
      images: [{ url: "https://www.wyzdesign.com/wyz-og-image.png", width: 1200, height: 630 }],
    },
  };
}

export default async function ServiceDetailPage({ params }: Props) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();

  const startingCents = Math.min(...service.options.map((o) => o.priceCents));
  const bookHref = `/booking?service=${encodeURIComponent(service.slug)}`;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Service",
            name: service.name,
            description: service.description,
            url: `https://www.wyzdesign.com/services/${service.slug}`,
            image: `https://www.wyzdesign.com/wyz-og-image.png`,
            provider: { "@type": "LocalBusiness", name: "WYZ Design", url: "https://www.wyzdesign.com" },
            areaServed: { "@type": "Country", name: "United States" },
            serviceType: service.category,
            offers: {
              "@type": "Offer",
              price: (startingCents / 100).toString(),
              priceCurrency: "USD",
            },
          }),
        }}
      />
      <main className="min-h-screen bg-white dark:bg-[#111] pb-20 pt-28 lg:pt-36">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-10">
            <p className="text-[#DF3131] font-heading font-bold tracking-[0.15em] uppercase text-sm mb-2">{service.category}</p>
            <h1 className="text-[clamp(1.5rem,7vw,3.6rem)] font-heading font-black tracking-[0.06em] sm:tracking-[0.08em] uppercase text-[#333] dark:text-white leading-[1.04] mb-5 break-words" style={{ overflowWrap: "anywhere" }}>
              {service.name}
            </h1>
            <p className="text-lg text-[#666] dark:text-white/65 max-w-2xl mx-auto mb-6">{service.description}</p>
            <div className="inline-flex flex-col items-center border-2 border-[#DF3131] px-8 py-4">
              <span className="text-[#DF3131] font-heading font-black text-[2rem] leading-none">{service.priceLabel}</span>
              <span className="text-[12px] tracking-[0.08em] uppercase text-[#666] dark:text-white/60 mt-2">{service.duration}</span>
            </div>
          </div>

          <div className="relative aspect-[16/7] overflow-hidden mb-10 border border-[#E2E2E2] dark:border-[#444] bg-[#f5f5f5] dark:bg-[#252528]">
            <Image src={service.image} alt={service.name} fill sizes="(max-width: 1024px) 100vw, 1024px" className="object-cover" priority />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-12 text-left">
            <section>
              <h2 className="text-[1.4rem] sm:text-[1.75rem] font-heading font-bold tracking-[0.1em] uppercase text-[#333] dark:text-white mb-4">What&apos;s Included</h2>
              <ul className="space-y-3 text-[#555] dark:text-white/70">
                {service.includes.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-[8px] w-2 h-2 bg-[#DF3131] shrink-0" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="bg-[#333] text-white p-6 sm:p-8">
              <h2 className="text-[1.4rem] sm:text-[1.75rem] font-heading font-bold tracking-[0.1em] uppercase mb-4">Pricing</h2>
              <div className="space-y-4">
                {service.options.map((o) => (
                  <div key={o.id} className="border-b border-white/15 pb-4 last:border-0 last:pb-0">
                    <div className="flex justify-between gap-4">
                      <span className="font-semibold">{o.name}</span>
                      <span className="text-[#DF3131] font-bold whitespace-nowrap">{formatPriceCents(o.priceCents)}</span>
                    </div>
                    {o.note && <p className="text-sm text-white/60 mt-1">{o.note}</p>}
                    {o.priceCents > 0 && (
                      <Link
                        href={`${bookHref}&option=${encodeURIComponent(o.id)}`}
                        className="inline-block mt-2 text-[11px] font-bold tracking-[0.1em] uppercase text-white/80 underline underline-offset-2 hover:text-white"
                      >
                        Book this option →
                      </Link>
                    )}
                  </div>
                ))}
                {service.addons && service.addons.length > 0 && (
                  <div className="pt-2">
                    <p className="text-[11px] font-bold tracking-[0.15em] uppercase text-white/50 mb-2">Add-ons</p>
                    {service.addons.map((a) => (
                      <div key={a.id} className="flex justify-between gap-4 text-sm text-white/75 py-1">
                        <span>{a.name}</span><span className="font-bold">+{formatPriceCents(a.priceCents)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>

          <div className="text-center border-t border-[#E2E2E2] dark:border-white/10 pt-10">
            <p className="text-[15px] text-[#666] dark:text-white/65 mb-5">
              Ready to book? Choose your option, add your details, and pay securely online in one guided checkout.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href={bookHref} className="inline-block bg-[#DF3131] text-white px-8 py-3.5 font-heading font-bold tracking-[0.12em] uppercase text-[13px] hover:bg-[#B82020] transition-colors">
                Book &amp; Pay — {formatPriceCents(startingCents)}{service.options.length > 1 ? "+" : ""}
              </Link>
              <Link href="/services" className="inline-block border-2 border-[#333] dark:border-white/40 text-[#333] dark:text-white px-8 py-3.5 font-heading font-bold tracking-[0.12em] uppercase text-[13px] hover:bg-[#333] hover:text-white transition-colors">
                All Services
              </Link>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
