import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Client Events",
  description: "Client event coverage and recaps from WYZ Design: professional photo and video for private parties, brand events, and live experiences.",
  keywords: ["client event coverage", "event photography", "event video", "Los Angeles event photographer", "event recap"],
  alternates: { canonical: "https://www.wyzdesign.com/events/client-events" },
  openGraph: {
    title: "Client Events | WYZ Design",
    description: "Client event coverage and recaps. Professional photo and video for brand events and live experiences.",
    url: "https://www.wyzdesign.com/events/client-events",
    siteName: "WYZ Design",
    type: "website",
    images: [{ url: "https://www.wyzdesign.com/wyz-og-image.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", title: "Client Events | WYZ Design", description: "Client event coverage and recaps from WYZ Design.", images: ["https://www.wyzdesign.com/wyz-og-image.png"] },
};

export default function ClientEventsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
