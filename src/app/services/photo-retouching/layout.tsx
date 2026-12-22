import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Photo Retouching in Los Angeles | WYZ Design",
  description: "Professional photo retouching, from basic cleanup to advanced editing. Fast turnaround. $5 per photo.",
  keywords: ["photo retouching", "image editing", "professional retouching"],
  alternates: { canonical: "https://www.wyzdesign.com/services/photo-retouching" },
  openGraph: {
    title: "Photo Retouching in Los Angeles | WYZ Design",
    description: "Professional retouching from $5 per photo.",
    url: "https://www.wyzdesign.com/services/photo-retouching",
    siteName: "WYZ Design",
    type: "website",
    images: [{ url: "https://www.wyzdesign.com/wyz-og-image.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", title: "Photo Retouching in Los Angeles | WYZ Design", description: "Professional retouching from $5 per photo.", images: ["https://www.wyzdesign.com/wyz-og-image.png"] },
};

export default function PhotoRetouchingLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

