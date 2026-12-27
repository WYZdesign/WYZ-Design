import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "FD Photo Mixers",
  description: "FD Photo Studio photo mixers captured by WYZ Design: mixer moments, portraits, and live event photos from the creative community.",
  keywords: ["FD Photo Studio", "photo mixers", "photography mixer", "Los Angeles photo events", "mixer recap"],
  alternates: { canonical: "https://www.wyzdesign.com/events/photo-mixers" },
  openGraph: {
    title: "FD Photo Mixers | WYZ Design",
    description: "Mixer moments from FD Photo Studio, captured by WYZ Design.",
    url: "https://www.wyzdesign.com/events/photo-mixers",
    siteName: "WYZ Design",
    type: "website",
    images: [{ url: "https://www.wyzdesign.com/wyz-og-image.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", title: "FD Photo Mixers | WYZ Design", description: "Mixer moments from FD Photo Studio, captured by WYZ Design.", images: ["https://www.wyzdesign.com/wyz-og-image.png"] },
};

export default function PhotoMixersLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
