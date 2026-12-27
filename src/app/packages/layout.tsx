import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Packages",
  description: "WYZ Design packages: 15-minute paid diagnostic, brand and portrait, event coverage, web and brand launch, monthly retainer, private second brain setup, and full campaign. Secure checkout via Stripe.",
  keywords: ["WYZ Design packages", "photography packages", "brand package", "web design package", "monthly retainer", "private second brain"],
  alternates: { canonical: "https://www.wyzdesign.com/packages" },
  openGraph: {
    title: "Packages | WYZ Design",
    description: "Pick the package that fits where you are right now. Secure checkout through Stripe.",
    url: "https://www.wyzdesign.com/packages",
    siteName: "WYZ Design",
    type: "website",
    images: [{ url: "https://www.wyzdesign.com/wyz-og-image.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", title: "Packages | WYZ Design", description: "WYZ Design packages, from diagnostic to full campaign. Secure checkout via Stripe.", images: ["https://www.wyzdesign.com/wyz-og-image.png"] },
};

export default function PackagesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
