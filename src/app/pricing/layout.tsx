import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Flat-Rate Pricing",
  description: "How WYZ Design flat-rate pricing works: fixed hourly and project rates, no surprise add-ons, and monthly plans for repeat work.",
  keywords: ["flat-rate pricing", "photography pricing", "creative services pricing", "monthly plans", "WYZ Design pricing"],
  alternates: { canonical: "https://www.wyzdesign.com/pricing" },
  openGraph: {
    title: "Flat-Rate Pricing | WYZ Design",
    description: "Fixed hourly and project rates with no surprise add-ons, plus monthly plans for repeat work.",
    url: "https://www.wyzdesign.com/pricing",
    siteName: "WYZ Design",
    type: "website",
    images: [{ url: "https://www.wyzdesign.com/wyz-og-image.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", title: "Flat-Rate Pricing | WYZ Design", description: "Fixed rates with no surprise add-ons, plus monthly plans.", images: ["https://www.wyzdesign.com/wyz-og-image.png"] },
};

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
