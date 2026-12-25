import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "WYZMiND Systems",
  description: "Custom AI systems for studios and agencies: AI intake and replies, private knowledge vaults, client portals, booking and Stripe checkout, media safety pipelines, and browser automation.",
  keywords: ["AI creative tools", "AI intake", "private AI vault", "client portal", "booking automation", "Stripe checkout", "media safety", "browser automation"],
  alternates: { canonical: "https://www.wyzdesign.com/wyzmind" },
  openGraph: {
    title: "WYZMiND Systems | WYZ Design",
    description: "Custom creative infrastructure that scales your business.",
    url: "https://www.wyzdesign.com/wyzmind",
    siteName: "WYZ Design",
    type: "website",
    images: [{ url: "https://www.wyzdesign.com/wyz-og-image.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", title: "WYZMiND Systems | WYZ Design", description: "Custom creative infrastructure.", images: ["https://www.wyzdesign.com/wyz-og-image.png"] },
};

export default function WyzmindLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
