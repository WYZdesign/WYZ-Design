

export const NAV_LINKS = [
  { href: "/", label: "H O M E" },
  { href: "/photography", label: "P H O T O G R A P H Y" },
  { href: "/designs", label: "D E S I G N S" },
  { href: "/events", label: "E V E N T S" },
  { href: "/printing", label: "P R I N T I N G" },
];

// Order within and across these groups is deliberate: About, Services, Merch,
// F.A.O.T.M., WYZMiND, Rewards, Community, Blog, Contact, FAQ -- flattening
// MORE_GROUPS in declaration order must reproduce that exact sequence.
// Gear stays searchable in ALL_PAGES and is linked contextually from photography/FAQ
// instead of taking a dropdown slot.
export const MORE_GROUPS = [
  { links: [
    { href: "/about", label: "A B O U T" },
    { href: "/services", label: "S E R V I C E S" },
  ] },
  { links: [
    { href: "/merch", label: "M E R C H" },
    { href: "/featured-artist", label: "F. A. O. T. M." },
    { href: "/wyzmind", label: "W Y Z M i N D" },
    { href: "/loyalty", label: "R E W A R D S" },
  ] },
  { links: [
    { href: "/community", label: "C O M M U N I T Y" },
    { href: "/blog", label: "B L O G" },
  ] },
  { links: [
    { href: "/contact", label: "C O N T A C T" },
    { href: "/faq", label: "F. A. Q." },
  ] },
];

export const MORE_LINKS = MORE_GROUPS.flatMap((g) => g.links);


export const ALL_PAGES = [
  { title: "Photography", href: "/photography", desc: "Portraits, events, and editorial shoots", tags: ["photo", "camera", "portrait", "event", "headshot"] },
  { title: "Designs", href: "/designs", desc: "Logo design, cover art, flyers, and branding", tags: ["logo", "design", "flyer", "brand", "graphic", "cover art"] },
  { title: "Events", href: "/events", desc: "Event photography and videography", tags: ["event", "party", "concert", "mixer", "live"] },
  { title: "Services", href: "/services", desc: "All creative services offered", tags: ["service", "price", "booking", "consultation"] },
  { title: "About", href: "/about", desc: "Our mission, Torree, and brands", tags: ["about", "mission", "torree", "story", "brand"] },
  { title: "Gear & Equipment", href: "/gear", desc: "Camera, lighting, audio kit and studio access", tags: ["gear", "equipment", "camera", "lens", "lighting", "audio", "kit", "canon", "sigma"] },
  { title: "Flat-Rate Pricing", href: "/pricing", desc: "How flat-rate pricing works", tags: ["pricing", "rate", "flat rate", "cost", "quote", "no surprises"] },
  { title: "Quality Guarantee", href: "/guarantee", desc: "Tested gear, satisfaction, and cancellation window", tags: ["guarantee", "quality", "satisfaction", "refund", "cancel", "terms"] },
  { title: "Plans & Pricing", href: "/services#plans", desc: "Subscription plans and à la carte pricing", tags: ["plan", "price", "subscription", "monthly", "package"] },
  { title: "Packages", href: "/packages", desc: "Project packages from diagnostic to full campaign", tags: ["package", "packages", "stripe", "buy", "brand", "web", "campaign", "retainer", "diagnostic"] },
  { title: "Merch Store", href: "/merch", desc: "Official WYZ Design merchandise", tags: ["merch", "store", "shop", "buy", "tshirt", "hoodie"] },
  { title: "Printing", href: "/printing", desc: "Business cards, flyers, banners, stickers", tags: ["print", "business card", "flyer", "banner", "sticker"] },
  { title: "Web Design", href: "/services#web-design", desc: "Custom website design and development", tags: ["web", "website", "site", "seo", "online"] },
  { title: "Gift Cards", href: "/loyalty#gift-card", desc: "Gift cards for any occasion", tags: ["gift", "card", "present", "voucher"] },
  { title: "Booking", href: "/booking", desc: "Book a session or consultation", tags: ["book", "schedule", "appointment", "session"] },
  { title: "FAQ", href: "/faq", desc: "Frequently asked questions", tags: ["faq", "question", "help", "answer", "support"] },
  { title: "Blog", href: "/blog", desc: "News, tips, and behind-the-scenes", tags: ["blog", "news", "post", "article", "update"] },
  { title: "Gallery", href: "/gallery", desc: "Complete portfolio of our work", tags: ["gallery", "portfolio", "collection", "showcase"] },
  { title: "Rewards", href: "/loyalty", desc: "Earn points and redeem rewards", tags: ["loyalty", "rewards", "points", "perks", "vip", "zeal"] },
  { title: "Featured Artist", href: "/featured-artist", desc: "Artist of the Month spotlight", tags: ["artist", "featured", "spotlight", "monthly"] },
  { title: "Creative Consultation", href: "/services/consultation", desc: "Free 30-minute strategy session", tags: ["consultation", "strategy", "free", "session"] },
  { title: "Photoshoot", href: "/services/photoshoot", desc: "Professional photoshoot services", tags: ["photoshoot", "photo", "session", "studio"] },
  { title: "Photo Retouching", href: "/services/photo-retouching", desc: "Professional photo retouching", tags: ["retouch", "edit", "photo", "polish"] },
  { title: "Event Photography", href: "/services/event-photography", desc: "Event coverage and documentation", tags: ["event", "coverage", "documentation"] },
  { title: "Model Archive", href: "/model-archive", desc: "Every talent who has graced our lens", tags: ["model", "talent", "archive", "roster"] },
  { title: "Community", href: "/community", desc: "Community discussions", tags: ["forum", "community", "discussion", "chat"] },
  { title: "Privacy Policy", href: "/legal/privacy", desc: "How we handle your data", tags: ["privacy", "policy", "data", "gdpr"] },
  { title: "Terms & Conditions", href: "/legal/terms", desc: "Terms of service", tags: ["terms", "conditions", "legal"] },
  { title: "My Account", href: "/account/my-account", desc: "Login and account settings", tags: ["account", "login", "register", "profile"] },
];
