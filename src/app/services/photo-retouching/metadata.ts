import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Photo Retouching - Basic to Advanced Professional Editing",
  description: "Professional photo retouching from basic cleanup to advanced editing. Skin smoothing, color correction, background removal, composite work. From $5 per photo.",
  keywords: ["photo retouching", "photo editing", "image retouching", "skin smoothing", "color correction", "background removal", "WYZ Design retouching"],
  openGraph: {
    title: "Photo Retouching | WYZ Design",
    description: "Professional photo retouching from basic cleanup to advanced editing. From $5 per photo.",
    url: "https://wyzdesign.com/services/photo-retouching",
    siteName: "WYZ Design",
    type: "website",
    images: [{ url: "/wyz-og-image.png", width: 1200, height: 630 }],
  },
  alternates: {
    canonical: "/services/photo-retouching",
  },
};