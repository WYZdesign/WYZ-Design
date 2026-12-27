import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Photo Archive by Date",
  description: "Browse the full WYZ Design photo archive by capture date. 301 dated albums, 200k+ photos, searchable and organized from 2017 to today.",
  keywords: ["photo archive", "WYZ Design archive", "event photo archive", "dated photo albums", "Los Angeles photographer archive"],
  alternates: { canonical: "https://www.wyzdesign.com/photography/archive" },
  openGraph: {
    title: "Photo Archive by Date | WYZ Design",
    description: "Browse the full WYZ Design photo archive by capture date, 2017 to today.",
    url: "https://www.wyzdesign.com/photography/archive",
    siteName: "WYZ Design",
    type: "website",
    images: [{ url: "https://www.wyzdesign.com/wyz-og-image.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", title: "Photo Archive by Date | WYZ Design", description: "Browse the WYZ Design photo archive by capture date.", images: ["https://www.wyzdesign.com/wyz-og-image.png"] },
};

export default function PhotographyArchiveLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
