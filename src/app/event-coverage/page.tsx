import type { Metadata } from "next";
import OutreachLanding from "@/components/OutreachLanding";

export const metadata: Metadata = {
  title: "Event Coverage in Los Angeles",
  description: "Show-night, party, and venue event photography in Los Angeles. $200 for up to 3 hours, 72-hour gallery delivery, first project 15% off.",
  alternates: { canonical: "/event-coverage" },
  openGraph: {
    title: "Event Coverage in Los Angeles",
    description: "Show-night and venue event coverage in LA. $200 for up to 3 hours.",
    url: "https://www.wyzdesign.com/event-coverage",
    siteName: "WYZ Design",
    type: "website",
    images: [{ url: "https://www.wyzdesign.com/wyz-og-image.png", width: 1200, height: 630 }],
  },
};

export default function EventCoveragePage() {
  return (
    <OutreachLanding
      eyebrow="Event Coverage - Los Angeles"
      title="Show-night coverage, gallery in 72 hours"
      intro="Photo and video coverage for shows, parties, pop-ups, and venue nights across LA. One photographer on site, raw files the same day and a full gallery within 72 hours, and recap clips ready for socials."
      price="$200"
      priceNote="Up to 3 hours on site"
      details={[
        "Photo coverage of the whole night: performances, crowd, venue, and details.",
        "Raw files delivered the same day, full edited gallery within 72 hours.",
        "Short vertical and horizontal recap clips available for socials.",
        "Second shooter and longer nights available at $350 for 4 to 8 hours.",
        "First project gets 15% off, and a free 30-minute consult to plan coverage.",
      ]}
      images={[
        { src: "/images/services/Event Photography.jpg", alt: "Concert crowd at a live event" },
        { src: "/images/events/event_page_5.jpg", alt: "Event staff at a live show in Los Angeles" },
        { src: "/images/events/event_0002.jpg", alt: "Live performance event coverage" },
        { src: "/images/events/event_page_16.jpg", alt: "Low-light venue event photograph" },
      ]}
      serviceName="Event Coverage"
      servicePrice="200"
      serviceUrl="https://www.wyzdesign.com/event-coverage"
      serviceSlug="event-coverage"
    />
  );
}
