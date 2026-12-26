import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Top-Quality Guaranteed",
  description: "WYZ Design quality commitment: tested equipment, satisfaction as the goal on every project, and a real 14-day cancellation window on monthly plans.",
  keywords: ["quality guarantee", "satisfaction guarantee", "photography guarantee", "WYZ Design guarantee"],
  alternates: { canonical: "https://www.wyzdesign.com/guarantee" },
  openGraph: {
    title: "Top-Quality Guaranteed | WYZ Design",
    description: "Tested equipment, satisfaction as the goal, and a real cancellation window on monthly plans.",
    url: "https://www.wyzdesign.com/guarantee",
    siteName: "WYZ Design",
    type: "website",
    images: [{ url: "https://www.wyzdesign.com/wyz-og-image.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", title: "Top-Quality Guaranteed | WYZ Design", description: "Tested equipment, satisfaction as the goal, and a real cancellation window.", images: ["https://www.wyzdesign.com/wyz-og-image.png"] },
};

export default function GuaranteeLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
