import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductWithVariants } from "@/lib/printful";
import MerchProductClient from "./MerchProductClient";

const SITE = "https://www.wyzdesign.com";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const productId = parseInt(id, 10);
  if (!productId || isNaN(productId)) notFound();
  const product = await getProductWithVariants(productId);
  if (!product) notFound();
  const url = `${SITE}/merch/${productId}`;
  const description = `Premium print-on-demand ${product.type || "apparel"}, printed fresh on every order. Dying Breed Crew. Ships in 3-5 business days via Printful.`;
  return {
    title: `${product.title} | WYZ Merch`,
    description,
    alternates: { canonical: `/merch/${productId}` },
    openGraph: {
      title: product.title,
      description,
      url,
      siteName: "WYZ Design",
      type: "website",
      images: [{ url: product.image, width: 1200, height: 1200, alt: product.title }],
    },
  };
}

export default async function MerchProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const productId = parseInt(id, 10);
  const product = !productId || isNaN(productId) ? null : await getProductWithVariants(productId);

  if (!product) notFound();

  const pricedVariants = product.variants.filter((v) => v.price > 0);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    image: product.image,
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "USD",
      lowPrice: pricedVariants.length ? Math.min(...pricedVariants.map((v) => v.price)) : 0,
      highPrice: pricedVariants.length ? Math.max(...pricedVariants.map((v) => v.price)) : 0,
      offerCount: pricedVariants.length,
      availability: pricedVariants.length ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <MerchProductClient product={product} />
    </>
  );
}
