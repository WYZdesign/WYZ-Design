import { FiZap, FiCamera, FiLayout, FiCalendar, FiPrinter, FiSend, FiHelpCircle } from "@/components/icons/wyz-icons";

export const FAQS = [
  { q: "What exactly is a creative design agency?", a: "A creative design agency offers web design, graphic design, marketing, branding, and event curation to help individuals and companies build and promote their brands effectively.", icon: FiZap },
  { q: "What kind of clients does WYZ Design work with?", a: "We work with startup businesses, individual artists, and established companies looking to strengthen their brand and sharpen their marketing.", icon: FiSend },
  { q: "How can WYZ Design help me grow my brand?", a: "From web design and marketing strategies to custom printing and 3D sculpting, our team has the expertise to support your brand's success across every channel.", icon: FiZap },
  { q: "Can WYZ Design help me with branding and marketing?", a: "Yes. We develop strong brand identities, create marketing plans, and execute campaigns to help you reach your target audience effectively.", icon: FiLayout },
  { q: "How can WYZ Design assist independent artists?", a: "We offer graphic design, photography, and event curation to help you showcase your work and promote your brand to a wider audience.", icon: FiCamera },
  { q: "What sets WYZ Design apart from other agencies?", a: "We deliver high-quality, custom services at competitive pricing. Our team has a wide range of skills, allowing us to provide full support for all your creative and business needs.", icon: FiZap },
  { q: "How does WYZ Design approach web design?", a: "We take a strategic approach, creating sites that are visually appealing and user-friendly, designed around your goals and target audience. Pricing starts at $500 for up to 5 pages.", icon: FiLayout },
  { q: "What custom printing services do you offer?", a: "Business cards, flyers, brochures, stickers, posters, and promotional materials, all custom-designed to reflect your brand's identity. Contact us for pricing details.", icon: FiPrinter },
  { q: "Can WYZ Design help with event planning?", a: "Yes. We create unique, memorable events that promote your brand and engage your audience from concept to execution. Event photography starts at $200.", icon: FiCalendar },
  { q: "How do I get started?", a: "Contact us with your needs and goals. We'll put together a clear plan of action that fits your situation. Book a free consultation at info@wyzdesign.com.", icon: FiSend },
  { q: "How do you ensure quality and satisfaction?", a: "We work closely with every client, understanding goals and requirements, then deliver custom strategies built around your specific needs.", icon: FiHelpCircle },
  { q: "Can WYZ Design work with clients remotely?", a: "Absolutely. We have extensive experience working with clients remotely and can serve you anywhere in the world.", icon: FiZap },
  { q: "What camera, lighting, and studio gear does WYZ Design use?", a: "Personal kit includes a Canon R50 with Sigma glass, AlienBees strobes, Godox and continuous LED lighting, wireless audio, and print plus merch equipment. Larger productions also get FD Photo Studio house gear. See the full list at wyzdesign.com/gear.", icon: FiCamera },
];

export const CATEGORIES = ["All", "Design", "Marketing", "Events", "Printing", "Getting Started"];

export const CATEGORY_MAP: Record<string, number[]> = {
  "Design": [0, 6],
  "Marketing": [3, 5],
  "Events": [8],
  "Printing": [7],
  "Getting Started": [9, 10, 11, 12],
};

export const BOT_RESPONSES: Record<string, string> = {
  "services": "We offer photography ($100/hr), graphic design ($75+), videography ($200), web design ($500+), printing, branding, marketing consultations ($50), and full event planning. What interests you most?",
  "photography": "WYZ Design offers professional photography services starting at $100/hr. This includes headshots, event coverage, product photography, and more. Would you like to book a session?",
  "web design": "We build custom websites starting at $500 for up to 5 pages. Our sites are modern, responsive, and built to turn visitors into customers. Want a free consultation?",
  "printing": "We offer custom printing for flyers, stickers, posters, business cards, and more. Upload your design or let us create one for you. Visit our printing page for details!",
  "branding": "Our branding packages include logo design, brand guidelines, color palettes, typography, and marketing materials. We build everything around your vision.",
  "event": "WYZ Design handles event photography, videography, and full event recaps. We've covered concerts, corporate events, and private parties. Want to book us for your next event?",
  "pricing": "Our pricing starts at $100/hr for photography, $500 for web design, and $50 for marketing consultations. We also have monthly subscription plans starting at $250.",
  "price": "Our pricing starts at $100/hr for photography, $500 for web design, and $50 for marketing consultations. We also have monthly subscription plans starting at $250.",
  "cost": "Photography starts at $100/hr, graphic design at $75, videography at $200, web design at $500+, and consultations at $50. Monthly plans from $250.",
  "subscribe": "Our most popular plan is the Starter Pack at $250/month ($725 value). It includes photography, graphic design, and marketing support. Check out /plans for all tiers.",
  "plan": "We have 4 plans: Starter ($250/mo), Business Boost ($500/mo), Pro Plus ($750/mo), and Ultimate Suite ($1,000/mo). Each includes different service combinations.",
  "video": "We offer event videography, recap videos, and promotional content. Our video services start at $200 for event coverage. Want to discuss your project?",
  "retouching": "Photo retouching services range from basic cleanup to advanced professional retouching. Pricing varies based on complexity. Upload your photos to get a quote!",
  "consultation": "We offer free creative consultations, logo consultations ($50), and marketing consultations ($50). Book one at info@wyzdesign.com or call (213) 399-9610.",
  "book": "You can book services through our website or by contacting us at info@wyzdesign.com / (213) 399-9610. Which service are you interested in?",
  "contact": "Reach us at info@wyzdesign.com or call (213) 399-9610. We're based in Los Angeles, CA.",
  "hello": "Hey! I'm the WYZ Design assistant. I can help you with info about our services, pricing, booking, and more. What are you looking for?",
  "hi": "Hi there! Welcome to WYZ Design. How can I help you today?",
  "help": "I can answer questions about our photography, gear, web design, printing, branding, events, pricing, and more. Just ask away!",
  "gear": "Our personal kit includes Canon R50 and Sigma glass, AlienBees and Godox strobes, continuous LED lighting, wireless audio, and print/merch gear. Studio access through FD Photo Studio adds larger softboxes, CYC walls, and specialty sets. Full list: wyzdesign.com/gear",
  "equipment": "Our personal kit includes Canon R50 and Sigma glass, AlienBees and Godox strobes, continuous LED lighting, wireless audio, and print/merch gear. Studio access through FD Photo Studio adds larger softboxes, CYC walls, and specialty sets. Full list: wyzdesign.com/gear",
  "default": "Great question! For detailed assistance with that, I'd recommend reaching out to our team directly at info@wyzdesign.com or calling (213) 399-9610. Is there anything else I can help with?",
};

export function getBotResponse(input: string): string {
  const lower = input.toLowerCase();
  for (const [key, response] of Object.entries(BOT_RESPONSES)) {
    if (key === "default") continue;
    if (lower.includes(key)) return response;
  }
  return BOT_RESPONSES.default;
}
