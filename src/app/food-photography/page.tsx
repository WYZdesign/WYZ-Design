import type { Metadata } from "next";
import OutreachLanding from "@/components/OutreachLanding";

export const metadata: Metadata = {
  title: "Food and Product Photography in Los Angeles",
  description: "On-site food, drink, and product photography for LA restaurants, cafes, and brands. $120 for a 2-hour session, edited set delivered that week.",
  alternates: { canonical: "/food-photography" },
  openGraph: {
    title: "Food and Product Photography in Los Angeles",
    description: "On-site food and product photography for LA restaurants and cafes. $120 / 2hr.",
    url: "https://www.wyzdesign.com/food-photography",
    siteName: "WYZ Design",
    type: "website",
    images: [{ url: "https://www.wyzdesign.com/wyz-og-image.png", width: 1200, height: 630 }],
  },
};

export default function FoodPhotographyPage() {
  return (
    <OutreachLanding
      eyebrow="Food and Product Photography - Los Angeles"
      title="Food, drink and product photos that sell"
      intro="We come to your restaurant, cafe, or studio and shoot the menu, the room, and your products. Natural and styled lighting, edited set delivered that same week, ready for your site, delivery apps, and socials."
      price="$120"
      priceNote="2-hour on-site session"
      details={[
        "On-site shoot at your LA restaurant, cafe, or bar.",
        "Menu items, drinks, products, and interior shots in one session.",
        "Edited set delivered that week, sized for web and social.",
        "Photos plus matching menu and social graphics available from the same studio.",
        "First project gets 15% off, and a free 30-minute consult to plan the shots.",
      ]}
      images={[
        { src: "/images/food-photography/food-macarons.webp", alt: "Colorful macarons shot for a food and kitchen brand event in Chicago" },
        { src: "/images/food-photography/food-charcuterie.webp", alt: "Charcuterie board spread with cured meats, pickles, and dips" },
        { src: "/images/food-photography/drinks-wine-service.webp", alt: "Wine bottles chilled on ice with glassware for an event" },
        { src: "/images/food-photography/kitchen-interior.webp", alt: "Modern kitchen interior with serving pieces and wine bottles" },
      ]}
      serviceName="Food and Product Photography"
      servicePrice="120"
      serviceUrl="https://www.wyzdesign.com/food-photography"
      serviceSlug="food-photography"
    />
  );
}
