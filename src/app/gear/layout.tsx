import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Gear & Equipment",
  description: "The cameras, lenses, lighting, and studio setup behind WYZ Design photo and video work in Los Angeles.",
  keywords: ["photography gear", "camera gear", "WYZ Design equipment", "Los Angeles photographer gear", "video kit"],
  alternates: { canonical: "https://www.wyzdesign.com/gear" },
  openGraph: {
    title: "Gear & Equipment | WYZ Design",
    description: "The cameras, lenses, lighting, and studio setup behind WYZ Design photo and video work.",
    url: "https://www.wyzdesign.com/gear",
    siteName: "WYZ Design",
    type: "website",
    images: [{ url: "https://www.wyzdesign.com/wyz-og-image.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", title: "Gear & Equipment | WYZ Design", description: "The cameras, lenses, and lighting behind WYZ Design work.", images: ["https://www.wyzdesign.com/wyz-og-image.png"] },
};

export default function GearLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
