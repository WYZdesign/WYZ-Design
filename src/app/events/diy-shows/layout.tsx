import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "DIY Shows",
  description: "DIY show recaps and flyers from WYZ Design: raw energy, live photo and video coverage, and event artwork for independent LA shows.",
  keywords: ["DIY shows", "show recap", "concert photography", "event flyers", "Los Angeles shows"],
  alternates: { canonical: "https://www.wyzdesign.com/events/diy-shows" },
  openGraph: {
    title: "DIY Shows | WYZ Design",
    description: "DIY show recaps and flyers, live photo and video coverage for independent LA shows.",
    url: "https://www.wyzdesign.com/events/diy-shows",
    siteName: "WYZ Design",
    type: "website",
    images: [{ url: "https://www.wyzdesign.com/wyz-og-image.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", title: "DIY Shows | WYZ Design", description: "DIY show recaps and flyers from WYZ Design.", images: ["https://www.wyzdesign.com/wyz-og-image.png"] },
};

export default function DiyShowsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
