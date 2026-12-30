import type { Metadata } from "next";
import OutreachLanding from "@/components/OutreachLanding";

export const metadata: Metadata = {
  title: "Team Headshots in Los Angeles",
  description: "Same-day team headshots for real estate, law, and corporate teams in Los Angeles. $100/hr, 72-hour edited delivery, first project 15% off.",
  alternates: { canonical: "/team-headshots" },
  openGraph: {
    title: "Team Headshots in Los Angeles",
    description: "Same-day team headshots for LA teams. $100/hr, 72-hour edited delivery.",
    url: "https://www.wyzdesign.com/team-headshots",
    siteName: "WYZ Design",
    type: "website",
    images: [{ url: "https://www.wyzdesign.com/wyz-og-image.png", width: 1200, height: 630 }],
  },
};

export default function TeamHeadshotsPage() {
  return (
    <OutreachLanding
      eyebrow="Team Headshots - Los Angeles"
      title="Team headshots, done in a day"
      intro="Consistent, professional headshots for real estate, law, and corporate teams. We come to your office or shoot in studio, same-day sessions, raw files the same day, edited set delivered within 72 hours."
      price="$100/hr"
      priceNote="1-hour minimum - 20 edited photos included"
      details={[
        "Same-day sessions on location at your LA office or in studio.",
        "Same-day raw files, then the edited, retouched set within 72 hours.",
        "Consistent lighting and framing across the whole team.",
        "One flat hourly rate, 50% deposit confirms your slot.",
        "First project gets 15% off, and a free 30-minute consult to plan the shoot.",
      ]}
      images={[
        { src: "/images/photography/carousel_2/wix_0331.jpg", alt: "Studio headshot on a clean white backdrop" },
        { src: "/images/photography/carousel_3/wix_0287.jpg", alt: "Professional portrait on a warm yellow backdrop" },
        { src: "/images/photography/carousel_3/wix_0285.jpg", alt: "Editorial studio portrait in blue light" },
        { src: "/images/models/ALEXANDRIA.JPG", alt: "Corporate headshot with glasses in a studio" },
      ]}
      serviceName="Team Headshots"
      servicePrice="100"
      serviceUrl="https://www.wyzdesign.com/team-headshots"
      serviceSlug="team-headshots"
    />
  );
}
