// Single source of truth for WYZ Design services: display copy, pricing,
// online-payable options/add-ons, service detail pages, and the guided booking
// wizard. Keep prices aligned with what customers see on the site.

export type ServiceCategory =
  | "Photography"
  | "Branding Design"
  | "Videography"
  | "Consultation"
  | "Web Design"
  | "Printing";

export type ServiceOption = {
  id: string;
  name: string;
  priceCents: number;
  note?: string;
};

export type ServiceAddon = {
  id: string;
  name: string;
  priceCents: number;
};

export type ServiceField = {
  name: string;
  label: string;
  type: "text" | "email" | "tel" | "date" | "time" | "select" | "textarea" | "number";
  required?: boolean;
  placeholder?: string;
  options?: string[];
  halfWidth?: boolean;
  help?: string;
};

export type ServiceDef = {
  slug: string;
  name: string;
  category: ServiceCategory;
  description: string;
  duration: string;
  priceLabel: string;
  image: string;
  includes: string[];
  options: ServiceOption[];
  addons?: ServiceAddon[];
  fields?: ServiceField[];
  allowQuantity?: boolean;
  aliases?: string[];
};

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  "Photography",
  "Branding Design",
  "Videography",
  "Consultation",
  "Web Design",
  "Printing",
];

const PHOTO_DATE_FIELDS: ServiceField[] = [
  { name: "date", label: "Preferred Date", type: "date", halfWidth: true },
  { name: "time", label: "Preferred Time", type: "time", halfWidth: true, help: "Mon-Sat, 10am-7pm PT" },
  { name: "location", label: "Location / Venue", type: "text", placeholder: "Studio, on location, or address", halfWidth: true },
  { name: "people", label: "People / Guests", type: "text", placeholder: "Optional", halfWidth: true },
];

const CONSULT_FIELDS: ServiceField[] = [
  { name: "date", label: "Preferred Date", type: "date", halfWidth: true },
  { name: "time", label: "Preferred Time", type: "time", halfWidth: true, help: "Mon-Sat, 10am-7pm PT" },
  { name: "topic", label: "Main Topic", type: "select", halfWidth: true, options: ["Branding & Identity", "Photography", "Web Design", "Graphic Design", "Videography", "Marketing", "Other"] },
  { name: "format", label: "Format", type: "select", halfWidth: true, options: ["Video call", "Phone call", "In person"] },
];

const DESIGN_FIELDS: ServiceField[] = [
  { name: "deadline", label: "Needed By", type: "date", halfWidth: true },
  { name: "deliverables", label: "Deliverable Format", type: "text", placeholder: "Print, social, web, source files...", halfWidth: true },
];

const VIDEO_FIELDS: ServiceField[] = [
  { name: "date", label: "Shoot / Event Date", type: "date", halfWidth: true },
  { name: "time", label: "Call Time", type: "time", halfWidth: true },
  { name: "location", label: "Location / Venue", type: "text", placeholder: "Address or studio", halfWidth: true },
  { name: "runtime", label: "Final Runtime / Length", type: "text", placeholder: "e.g. 60s promo, 3 min recap", halfWidth: true },
];

const WEB_FIELDS: ServiceField[] = [
  { name: "deadline", label: "Target Launch Date", type: "date", halfWidth: true },
  { name: "currentSite", label: "Current Website (if any)", type: "text", placeholder: "https://", halfWidth: true },
  { name: "pages", label: "Pages / Features Needed", type: "text", placeholder: "Home, about, services, booking, store...", halfWidth: true },
];

const PRINT_FIELDS: ServiceField[] = [
  { name: "deadline", label: "Needed By", type: "date", halfWidth: true },
  { name: "size", label: "Size / Dimensions", type: "text", placeholder: "If custom size", halfWidth: true },
];

export const SERVICES: ServiceDef[] = [
  // ── Photography ─────────────────────────────────────────────────────────
  {
    slug: "photoshoot",
    name: "Photoshoot",
    category: "Photography",
    description: "Professional studio and on-location photography: portraits, editorial, lifestyle, brand and content shoots.",
    duration: "From 1 HR",
    priceLabel: "$100/hr",
    image: "/images/services/Photography.webp",
    includes: [
      "Professional photographer with premium gear",
      "Pre-shoot creative consultation",
      "Direction on posing, styling, and setup",
      "Professional color grading and retouching",
      "High-res digital delivery within 5 business days",
      "Online gallery for viewing and downloads",
    ],
    options: [
      { id: "1hr", name: "1 Hour Session", priceCents: 10000, note: "Includes 20 edited photos" },
      { id: "2hr", name: "2 Hour Session", priceCents: 20000, note: "Includes 40 edited photos" },
      { id: "half", name: "Half Day (4 Hours)", priceCents: 35000, note: "Includes 60 edited photos" },
      { id: "full", name: "Full Day (8 Hours)", priceCents: 60000, note: "Includes 120+ edited photos" },
    ],
    addons: [
      { id: "rush", name: "Rush Delivery (24 hours)", priceCents: 7500 },
      { id: "second-look", name: "Extra Look / Wardrobe Change", priceCents: 5000 },
    ],
    fields: PHOTO_DATE_FIELDS,
    aliases: ["photo-shoot"],
  },
  {
    slug: "photo-retouching",
    name: "Photo Retouching",
    category: "Photography",
    description: "Professional retouching and editing to make every image look its best: skin smoothing, color correction, background removal, and more.",
    duration: "Per Photo",
    priceLabel: "from $5",
    image: "/images/services/Photo Retouching.jpg",
    includes: [
      "Skin smoothing & blemish removal",
      "Color correction & grading",
      "Background removal & replacement",
      "Object removal & cleanup",
      "Teeth whitening & eye enhancement",
      "Subtle, natural body contouring on request",
    ],
    options: [
      { id: "basic-1", name: "1 Photo — Basic Retouch", priceCents: 500, note: "$5 per photo" },
      { id: "basic-5", name: "5 Photos — Basic Retouch", priceCents: 2500 },
      { id: "basic-10", name: "10 Photos — Basic Retouch", priceCents: 5000 },
      { id: "extra-batch", name: "Extra Batch (10 photos)", priceCents: 4000, note: "After the first 10 photos" },
      { id: "advanced", name: "Advanced Retouch (1 photo)", priceCents: 3500, note: "Background, objects, composite-level work" },
    ],
    fields: [
      { name: "photoCount", label: "How Many Photos?", type: "select", halfWidth: true, options: ["1-5", "6-10", "11-25", "26+"] },
      { name: "turnaround", label: "Turnaround", type: "select", halfWidth: true, options: ["Standard (3-5 days)", "48 hours", "24 hours (rush)"] },
      { name: "fileLink", label: "Photo Link (Drive, Dropbox, WeTransfer)", type: "text", placeholder: "Paste a link to your files", halfWidth: false },
    ],
  },
  {
    slug: "event-photography",
    name: "Event Photography",
    category: "Photography",
    description: "Expertly capturing every moment, from public showcases to private events, concerts, parties, launches, and behind-the-scenes.",
    duration: "Up to 4 HR",
    priceLabel: "$200",
    image: "/images/services/Event Photography.jpg",
    includes: [
      "Photo coverage of the whole event: performances, crowd, venue, details",
      "48-hour sneak peek preview",
      "Full edited gallery within 5 days",
      "Shareable online gallery with downloads",
      "Raw files available same day on request",
    ],
    options: [
      { id: "standard", name: "Standard Event (up to 4 hours)", priceCents: 20000, note: "Includes 50+ edited photos" },
      { id: "extended", name: "Extended Event (4-8 hours)", priceCents: 35000, note: "Includes 100+ edited photos" },
    ],
    addons: [
      { id: "second-shooter", name: "Second Shooter", priceCents: 15000 },
    ],
    fields: PHOTO_DATE_FIELDS,
    aliases: ["event-coverage"],
  },
  {
    slug: "product-photography",
    name: "Product Photography",
    category: "Photography",
    description: "Professional product photography with clean backgrounds, lighting, and multiple angles for e-commerce and marketing.",
    duration: "2 HR",
    priceLabel: "$120",
    image: "/images/photography-categories/Products.jpg",
    includes: [
      "Studio lighting and clean backgrounds",
      "Multiple angles per product",
      "Color-accurate edited images",
      "Web-ready exports for your store",
      "Up to 10 products per session",
    ],
    options: [
      { id: "session", name: "2-Hour Product Session", priceCents: 12000 },
      { id: "extended", name: "4-Hour Product Session", priceCents: 22000 },
    ],
    fields: PHOTO_DATE_FIELDS,
  },
  {
    slug: "headshot-session",
    name: "Headshot Session",
    category: "Photography",
    description: "Professional headshots for profiles, portfolios, LinkedIn, casting calls, and team pages.",
    duration: "1 HR",
    priceLabel: "$100",
    image: "/images/services/Photography.webp",
    includes: [
      "Studio or on-location headshot session",
      "Posing and expression direction",
      "Retouched final selects",
      "Web-ready and print-ready files",
      "20 edited photos included",
    ],
    options: [
      { id: "1hr", name: "1-Hour Headshot Session", priceCents: 10000, note: "20 edited photos" },
      { id: "2hr", name: "2-Hour Headshot Session", priceCents: 20000, note: "40 edited photos" },
    ],
    fields: PHOTO_DATE_FIELDS,
    aliases: ["team-headshots"],
  },
  {
    slug: "behind-the-scenes",
    name: "Behind the Scenes",
    category: "Photography",
    description: "Document your creative process with candid behind-the-scenes photo and content coverage.",
    duration: "2 HR",
    priceLabel: "$150",
    image: "/images/photography-categories/URBEX.jpg",
    includes: [
      "Candid coverage of your shoot, set, or studio day",
      "Detail shots of your process and team",
      "Edited photo set delivered within 72 hours",
      "Vertical social clips on request",
    ],
    options: [
      { id: "2hr", name: "2-Hour BTS Coverage", priceCents: 15000 },
      { id: "4hr", name: "4-Hour BTS Coverage", priceCents: 28000 },
    ],
    fields: PHOTO_DATE_FIELDS,
  },

  // ── Branding Design ─────────────────────────────────────────────────────
  {
    slug: "graphic-design",
    name: "Graphic Design",
    category: "Branding Design",
    description: "Bring your vision to life with graphic design that hits: campaigns, social assets, print, and brand collateral.",
    duration: "3 HR",
    priceLabel: "$150",
    image: "/images/services/Graphic Design.jpg",
    includes: [
      "Custom concepts tailored to your brand",
      "3 rounds of revisions",
      "Print-ready and web-ready files",
      "Source files on request",
    ],
    options: [
      { id: "standard", name: "Graphic Design Project (3 hr)", priceCents: 15000 },
      { id: "rush", name: "Rush Delivery (48 hr)", priceCents: 22500 },
    ],
    fields: DESIGN_FIELDS,
  },
  {
    slug: "logo-design",
    name: "Logo Design",
    category: "Branding Design",
    description: "Custom logos designed to represent who you are, with research, concepts, and revisions.",
    duration: "3 HR",
    priceLabel: "$100",
    image: "/images/services/Logo Design.jpg",
    includes: [
      "Discovery and brand direction",
      "Multiple logo concepts",
      "Revisions included",
      "PNG, JPG, SVG and transparent files",
    ],
    options: [
      { id: "standard", name: "Logo Design", priceCents: 10000 },
      { id: "logo-guide", name: "Logo + Mini Brand Guide", priceCents: 18000 },
    ],
    fields: DESIGN_FIELDS,
  },
  {
    slug: "brand-identity-package",
    name: "Brand Identity Package",
    category: "Branding Design",
    description: "Complete brand identity system with logo, color palette, typography, and brand guidelines.",
    duration: "6 HR",
    priceLabel: "$300",
    image: "/images/services/Graphic Design.jpg",
    includes: [
      "Primary logo and secondary marks",
      "Color palette and typography system",
      "Brand guidelines PDF",
      "Social profile kit and templates",
      "Print and web asset exports",
    ],
    options: [
      { id: "standard", name: "Brand Identity Package", priceCents: 30000 },
      { id: "extended", name: "Brand Identity + Collateral", priceCents: 45000 },
    ],
    fields: DESIGN_FIELDS,
  },
  {
    slug: "social-media-kit",
    name: "Social Media Kit",
    category: "Branding Design",
    description: "Cohesive social media templates and brand assets for consistent posting across platforms.",
    duration: "4 HR",
    priceLabel: "$200",
    image: "/images/services/Graphic Design.jpg",
    includes: [
      "Editable templates for posts, stories, and reels covers",
      "Brand colors, fonts, and layouts locked in",
      "Canva/Figma editable files",
      "Export-ready PNGs",
    ],
    options: [
      { id: "standard", name: "Social Media Kit (12 templates)", priceCents: 20000 },
      { id: "pro", name: "Social Media Kit Pro (25 templates)", priceCents: 32000 },
    ],
    fields: DESIGN_FIELDS,
  },
  {
    slug: "business-card-design",
    name: "Business Card Design",
    category: "Branding Design",
    description: "Custom business cards that leave a lasting impression.",
    duration: "1 HR",
    priceLabel: "$75",
    image: "/images/services/Logo Design.jpg",
    includes: [
      "Front and back card design",
      "Print-ready bleed and crop marks",
      "Digital business card version",
    ],
    options: [
      { id: "design", name: "Business Card Design", priceCents: 7500 },
      { id: "design-print", name: "Design + Print Coordination", priceCents: 12000 },
    ],
    fields: DESIGN_FIELDS,
  },
  {
    slug: "flyer-design",
    name: "Flyer Design",
    category: "Branding Design",
    description: "Eye-catching flyers for events, promotions, and marketing campaigns.",
    duration: "1 HR",
    priceLabel: "$75",
    image: "/images/services/Graphic Design.jpg",
    includes: [
      "Custom flyer layout and typography",
      "One round of revisions",
      "Print-ready PDF and social PNG",
    ],
    options: [
      { id: "single", name: "Single-Sided Flyer", priceCents: 7500 },
      { id: "double", name: "Double-Sided Flyer", priceCents: 11000 },
    ],
    fields: DESIGN_FIELDS,
  },

  // ── Videography ─────────────────────────────────────────────────────────
  {
    slug: "video-shoot",
    name: "Video Shoot",
    category: "Videography",
    description: "Make an unforgettable impression with our visual storytelling and professional video production.",
    duration: "3 HR",
    priceLabel: "$200",
    image: "/images/services/Video Shoot.jpg",
    includes: [
      "Professional camera, lighting, and audio",
      "Shot list and direction",
      "Edited final video",
      "Vertical + horizontal exports",
    ],
    options: [
      { id: "standard", name: "Video Shoot (3 hr)", priceCents: 20000 },
      { id: "extended", name: "Video Shoot (6 hr)", priceCents: 35000 },
    ],
    fields: VIDEO_FIELDS,
  },
  {
    slug: "video-editing",
    name: "Video Editing",
    category: "Videography",
    description: "Premium video editing with the latest software to bring your footage to life.",
    duration: "4 HR",
    priceLabel: "$200",
    image: "/images/services/Video Editing.jpg",
    includes: [
      "Clean cut, color, and audio mix",
      "Captions and titles",
      "Platform-ready exports",
      "One revision pass included",
    ],
    options: [
      { id: "standard", name: "Video Editing (4 hr)", priceCents: 20000 },
      { id: "rush", name: "Video Editing + Rush (48 hr)", priceCents: 28000 },
    ],
    fields: [
      { name: "footageLink", label: "Footage Link", type: "text", placeholder: "Drive, Dropbox, or WeTransfer link", halfWidth: true },
      { name: "runtime", label: "Final Runtime", type: "text", placeholder: "e.g. 60s, 3 min", halfWidth: true },
    ],
  },
  {
    slug: "motion-graphics",
    name: "Motion Graphics",
    category: "Videography",
    description: "Custom animated graphics and motion design for your promotional videos, ads, and socials.",
    duration: "2 HR",
    priceLabel: "$150",
    image: "/images/services/Video Editing.jpg",
    includes: [
      "Custom animated graphics",
      "Logo sting or lower thirds",
      "Sound design and timing",
      "Source project on request",
    ],
    options: [
      { id: "standard", name: "Motion Graphics (2 hr)", priceCents: 15000 },
      { id: "pack", name: "Motion Graphics Pack (3 animations)", priceCents: 35000 },
    ],
    fields: VIDEO_FIELDS,
  },
  {
    slug: "music-video-production",
    name: "Music Video Production",
    category: "Videography",
    description: "Full music video production from concept to final cut. Flat rate: $250 shoot, $250 edit.",
    duration: "Flat",
    priceLabel: "$500",
    image: "/images/services/Video Shoot.jpg",
    includes: [
      "Concept and shot planning",
      "Production shoot day",
      "Edit, color, and titles",
      "Final master plus social cutdowns",
    ],
    options: [
      { id: "full", name: "Full Music Video Production", priceCents: 50000, note: "$250 shoot + $250 edit" },
      { id: "shoot-only", name: "Shoot Only", priceCents: 25000 },
      { id: "edit-only", name: "Edit Only", priceCents: 25000 },
    ],
    fields: VIDEO_FIELDS,
  },
  {
    slug: "short-form-content",
    name: "Short Form Content",
    category: "Videography",
    description: "Reels, TikToks, and shorts edited for maximum engagement.",
    duration: "1 HR",
    priceLabel: "$100",
    image: "/images/services/Video Editing.jpg",
    includes: [
      "Vertical editing for Reels/TikTok/Shorts",
      "Hook and caption styling",
      "Trend-aware pacing",
      "Multiple clip exports",
    ],
    options: [
      { id: "single", name: "Single Short (1 hr)", priceCents: 10000 },
      { id: "pack5", name: "5-Short Content Pack", priceCents: 40000 },
    ],
    fields: VIDEO_FIELDS,
  },
  {
    slug: "event-recap-video",
    name: "Event Recap Video",
    category: "Videography",
    description: "Highlight-reel recap video for your event, show, or activation, shot and edited for fast turnaround.",
    duration: "4 HR",
    priceLabel: "$250",
    image: "/images/services/Video Shoot.jpg",
    includes: [
      "On-site event coverage",
      "Highlight recap edit",
      "Vertical social cutdown",
      "Fast turnaround delivery",
    ],
    options: [
      { id: "standard", name: "Event Recap Video (4 hr)", priceCents: 25000 },
      { id: "extended", name: "Event Recap + Full Event (8 hr)", priceCents: 45000 },
    ],
    fields: VIDEO_FIELDS,
  },

  // ── Consultation ────────────────────────────────────────────────────────
  {
    slug: "consultation",
    name: "Creative Consultation",
    category: "Consultation",
    description: "Get a clear game plan for your brand in a free, no-pressure 30-minute session.",
    duration: "30 MIN",
    priceLabel: "Free",
    image: "/images/services/Creative Consultation.avif",
    includes: [
      "Brand review",
      "Project scoping",
      "Creative direction",
      "Action plan you can keep",
    ],
    options: [{ id: "free", name: "Free 30-Minute Consultation", priceCents: 0 }],
    fields: CONSULT_FIELDS,
    aliases: ["creative-consultation"],
  },
  {
    slug: "logo-consultation",
    name: "Logo Consultation",
    category: "Consultation",
    description: "Creating captivating logos through in-depth research and collaborative brainstorming.",
    duration: "2 HR",
    priceLabel: "$50",
    image: "/images/services/Logo Consultation.jpg",
    includes: [
      "Logo review and competitive references",
      "Concept direction and moodboard",
      "Practical next steps and quote",
    ],
    options: [{ id: "standard", name: "Logo Consultation (2 hr)", priceCents: 5000 }],
    fields: CONSULT_FIELDS,
  },
  {
    slug: "marketing-consultation",
    name: "Marketing Consultation",
    category: "Consultation",
    description: "Straightforward marketing advice to help more people find your brand.",
    duration: "1 HR",
    priceLabel: "$50",
    image: "/images/services/Marketing Consultation.jpg",
    includes: [
      "Channel and audience review",
      "Content and offer feedback",
      "Prioritized action plan",
    ],
    options: [{ id: "standard", name: "Marketing Consultation (1 hr)", priceCents: 5000 }],
    fields: CONSULT_FIELDS,
  },
  {
    slug: "brand-strategy-session",
    name: "Brand Strategy Session",
    category: "Consultation",
    description: "Deep dive into your brand positioning, audience, and growth roadmap.",
    duration: "2 HR",
    priceLabel: "$75",
    image: "/images/services/Creative Consultation.avif",
    includes: [
      "Positioning and messaging workshop",
      "Audience and competitor map",
      "Growth roadmap",
    ],
    options: [{ id: "standard", name: "Brand Strategy Session (2 hr)", priceCents: 7500 }],
    fields: CONSULT_FIELDS,
  },
  {
    slug: "content-planning",
    name: "Content Planning",
    category: "Consultation",
    description: "Strategic content calendar and posting plan tailored to your audience.",
    duration: "1 HR",
    priceLabel: "$50",
    image: "/images/services/Marketing Consultation.jpg",
    includes: [
      "30-day content calendar",
      "Post formats and hooks",
      "Platform recommendations",
    ],
    options: [{ id: "standard", name: "Content Planning Session (1 hr)", priceCents: 5000 }],
    fields: CONSULT_FIELDS,
  },
  {
    slug: "launch-strategy-session",
    name: "Launch Strategy Session",
    category: "Consultation",
    description: "Plan a product, event, or brand launch from timeline to rollout, start to finish.",
    duration: "2 HR",
    priceLabel: "$75",
    image: "/images/services/Creative Consultation.avif",
    includes: [
      "Launch timeline and milestones",
      "Channel and asset checklist",
      "Rollout and follow-up plan",
    ],
    options: [{ id: "standard", name: "Launch Strategy Session (2 hr)", priceCents: 7500 }],
    fields: CONSULT_FIELDS,
  },

  // ── Web Design ──────────────────────────────────────────────────────────
  {
    slug: "website-design",
    name: "Website Design",
    category: "Web Design",
    description: "Professional website design and organization to help your business thrive online.",
    duration: "1-5+ Pages",
    priceLabel: "$499+",
    image: "/images/services/Website Design.jpg",
    includes: [
      "Custom responsive design",
      "Mobile-first layouts",
      "Contact forms and lead capture",
      "Basic SEO and analytics setup",
      "Launch support",
    ],
    options: [
      { id: "starter", name: "Starter — 1-Page Landing Site", priceCents: 49900, note: "7-day delivery" },
      { id: "business", name: "Business — Up to 5 Pages", priceCents: 129900, note: "CMS + analytics, 14-day delivery" },
      { id: "ecommerce", name: "E-Commerce — Unlimited Products", priceCents: 249900, note: "Payments + inventory, 30-day delivery" },
    ],
    fields: WEB_FIELDS,
  },
  {
    slug: "seo-audit",
    name: "SEO Audit",
    category: "Web Design",
    description: "In-depth website audit for a targeted growth strategy and improved search visibility.",
    duration: "1 HR",
    priceLabel: "$50",
    image: "/images/services/SEO.jpg",
    includes: [
      "Technical SEO review",
      "Keyword and content gaps",
      "Prioritized fix list",
    ],
    options: [{ id: "standard", name: "SEO Audit", priceCents: 5000 }],
    fields: [{ name: "currentSite", label: "Website URL", type: "text", placeholder: "https://", halfWidth: true }, { name: "deadline", label: "Needed By", type: "date", halfWidth: true }],
  },
  {
    slug: "landing-page",
    name: "Landing Page",
    category: "Web Design",
    description: "High-converting single-page website for campaigns and product launches.",
    duration: "2 HR",
    priceLabel: "$250",
    image: "/images/services/Website Design.jpg",
    includes: [
      "Single-page conversion layout",
      "Copy structure and CTA setup",
      "Mobile responsive",
      "Analytics event setup",
    ],
    options: [
      { id: "standard", name: "Landing Page", priceCents: 25000 },
      { id: "pro", name: "Landing Page + Copywriting", priceCents: 40000 },
    ],
    fields: WEB_FIELDS,
  },
  {
    slug: "e-commerce-setup",
    name: "E-Commerce Setup",
    category: "Web Design",
    description: "Full online store setup with product listings, payments, and shipping.",
    duration: "4 HR",
    priceLabel: "$400",
    image: "/images/services/Website Design.jpg",
    includes: [
      "Store setup and product catalog",
      "Payment processing and checkout",
      "Shipping configuration",
      "Launch checklist",
    ],
    options: [
      { id: "standard", name: "E-Commerce Setup", priceCents: 40000 },
      { id: "full", name: "E-Commerce Setup + Migration", priceCents: 65000 },
    ],
    fields: WEB_FIELDS,
  },
  {
    slug: "website-redesign",
    name: "Website Redesign",
    category: "Web Design",
    description: "Modernize your existing site with fresh design and improved performance.",
    duration: "3 HR",
    priceLabel: "$350",
    image: "/images/services/SEO.jpg",
    includes: [
      "Design refresh and content cleanup",
      "Mobile performance pass",
      "SEO preservation",
    ],
    options: [
      { id: "standard", name: "Website Redesign", priceCents: 35000 },
      { id: "pro", name: "Full Redesign + Rebuild", priceCents: 75000 },
    ],
    fields: WEB_FIELDS,
  },
  {
    slug: "website-maintenance",
    name: "Website Maintenance",
    category: "Web Design",
    description: "Monthly updates, content changes, and performance checks so your site stays current.",
    duration: "Monthly",
    priceLabel: "$75",
    image: "/images/services/SEO.jpg",
    includes: [
      "Content and image updates",
      "Plugin and dependency updates",
      "Uptime and performance check",
      "Priority support",
    ],
    options: [
      { id: "monthly", name: "Monthly Maintenance", priceCents: 7500 },
      { id: "quarterly", name: "3-Month Maintenance", priceCents: 20000 },
    ],
    fields: [{ name: "currentSite", label: "Website URL", type: "text", placeholder: "https://", halfWidth: true }, { name: "notes", label: "What needs updating?", type: "textarea", placeholder: "Tell us what you need maintained or changed." }],
  },

  // ── Printing ────────────────────────────────────────────────────────────
  {
    slug: "custom-printing",
    name: "Custom Printing",
    category: "Printing",
    description: "Vinyl stickers, prints and posters, and custom buttons printed in LA, about 10% under standard print shops.",
    duration: "Per Item",
    priceLabel: "from $2",
    image: "/images/printing/vinyl-stickers.jpg",
    includes: [
      "Premium paper and vinyl materials",
      "Kiss-cut or die-cut stickers",
      "Bulk discounts available",
      "Local LA pickup or shipping",
    ],
    allowQuantity: true,
    options: [
      { id: "sticker-2x2", name: "Vinyl Sticker 2\" x 2\"", priceCents: 500 },
      { id: "sticker-3x3", name: "Vinyl Sticker 3\" x 3\"", priceCents: 800 },
      { id: "sticker-4x4", name: "Vinyl Sticker 4\" x 4\"", priceCents: 1200 },
      { id: "sticker-5x5", name: "Vinyl Sticker 5\" x 5\"", priceCents: 1600 },
      { id: "print-letter", name: "Print 8.5\" x 11\" (Letter)", priceCents: 1500 },
      { id: "print-tabloid", name: "Print 11\" x 17\" (Tabloid)", priceCents: 2500 },
      { id: "print-18x24", name: "Poster 18\" x 24\"", priceCents: 4000 },
      { id: "print-24x36", name: "Poster 24\" x 36\"", priceCents: 5500 },
      { id: "button-1", name: "Pin-back Button 1\"", priceCents: 200 },
      { id: "button-1.5", name: "Pin-back Button 1.5\"", priceCents: 300 },
      { id: "button-2", name: "Pin-back Button 2\"", priceCents: 400 },
      { id: "button-3", name: "Pin-back Button 3\"", priceCents: 500 },
    ],
    fields: PRINT_FIELDS,
    aliases: ["printing"],
  },

  // ── Extra landing-page services (payable online) ────────────────────────
  {
    slug: "team-headshots",
    name: "Team Headshots",
    category: "Photography",
    description: "Consistent, professional headshots for real estate, law, and corporate teams. We come to your office or shoot in studio.",
    duration: "1 HR",
    priceLabel: "$100/hr",
    image: "/images/photography/carousel_2/wix_0331.jpg",
    includes: [
      "Same-day sessions at your LA office or in studio",
      "Same-day raw files, edited set within 72 hours",
      "Consistent lighting and framing across the whole team",
      "20 edited photos included per hour",
    ],
    options: [
      { id: "1hr", name: "1-Hour Team Session", priceCents: 10000 },
      { id: "2hr", name: "2-Hour Team Session", priceCents: 20000 },
      { id: "half", name: "Half Day (4 Hours)", priceCents: 35000 },
    ],
    fields: PHOTO_DATE_FIELDS,
  },
  {
    slug: "event-coverage",
    name: "Event Coverage",
    category: "Photography",
    description: "Show-night, party, and venue event photography and video coverage in Los Angeles with a 72-hour gallery.",
    duration: "Up to 3 HR",
    priceLabel: "$200",
    image: "/images/services/Event Photography.jpg",
    includes: [
      "Photo coverage of the whole night: performances, crowd, venue, and details",
      "Raw files delivered the same day, full edited gallery within 72 hours",
      "Short vertical and horizontal recap clips available for socials",
      "First project gets 15% off",
    ],
    options: [
      { id: "3hr", name: "Event Coverage (up to 3 hours)", priceCents: 20000 },
      { id: "8hr", name: "Extended Event Coverage (4-8 hours)", priceCents: 35000 },
    ],
    addons: [{ id: "second-shooter", name: "Second Shooter", priceCents: 15000 }],
    fields: PHOTO_DATE_FIELDS,
  },
  {
    slug: "food-photography",
    name: "Food Photography",
    category: "Photography",
    description: "On-site food, drink, and product photography for LA restaurants, cafes, and brands.",
    duration: "2 HR",
    priceLabel: "$120",
    image: "/images/photography-categories/Products.jpg",
    includes: [
      "2-hour on-site session",
      "Styled food and drink shots",
      "Edited set delivered that week",
      "Web and social ready exports",
    ],
    options: [
      { id: "2hr", name: "2-Hour On-Site Food Session", priceCents: 12000 },
      { id: "4hr", name: "4-Hour On-Site Food Session", priceCents: 22000 },
    ],
    fields: PHOTO_DATE_FIELDS,
  },
];

export function getService(idOrName: string | null | undefined): ServiceDef | undefined {
  if (!idOrName) return undefined;
  const q = idOrName.trim().toLowerCase();
  // Exact slug wins over name/alias matches. An earlier service's alias must
  // never shadow another service's real slug (e.g. headshot-session aliasing
  // "team-headshots", or event-photography aliasing "event-coverage").
  return (
    SERVICES.find((s) => s.slug === q) ||
    SERVICES.find((s) => s.name.toLowerCase() === q) ||
    SERVICES.find((s) => (s.aliases || []).some((a) => a.toLowerCase() === q))
  );
}

export function getServiceOption(service: ServiceDef, optionId?: string | null): ServiceOption {
  return service.options.find((o) => o.id === optionId) || service.options[0];
}

export function getServiceAddons(service: ServiceDef, addonIds?: string[] | null): ServiceAddon[] {
  if (!addonIds || !service.addons) return [];
  const set = new Set(addonIds);
  return service.addons.filter((a) => set.has(a.id));
}

export function servicePriceCents(
  service: ServiceDef,
  optionId?: string | null,
  addonIds?: string[] | null,
  quantity = 1
): number {
  const option = getServiceOption(service, optionId);
  const addons = getServiceAddons(service, addonIds);
  const qty = service.allowQuantity ? Math.max(1, Math.min(100, Math.floor(quantity || 1))) : 1;
  const addonCents = addons.reduce((n, a) => n + a.priceCents, 0);
  return (option.priceCents + addonCents) * qty;
}

export function formatPriceCents(cents: number): string {
  if (cents === 0) return "Free";
  return `$${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: cents % 100 === 0 ? 0 : 2, maximumFractionDigits: 2 })}`;
}

export function serviceDefaultFields(service: ServiceDef): ServiceField[] {
  return service.fields || [];
}
