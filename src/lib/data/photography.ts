// 2026-12-19 (Claude): this list used to be ["Events", "Studio", "Products",
// "Outdoors", "Urbex", "Conceptual", "Intimate", "Bodypaint"] -- 8 of the 13
// real categories in CATEGORY_ALBUMS (src/lib/data/photography-category.ts).
// Two bugs: "Intimate" doesn't match any real category key (the real one is
// "Boudoir"), so that tile on the main /photography page linked to a
// category page with zero albums while the real, populated Boudoir page
// sat unlinked from site navigation entirely; and Portraits, Concerts,
// Street, Editorial and Commercial (158 albums combined) had no tile on
// the main photography page at all -- the only way to reach them was a
// direct URL. Fixed: renamed Intimate -> Boudoir, and added the 5 missing
// categories with real cover photos pulled from their own first album (see
// ALBUM_COVERS_STATIC below) rather than new local assets.
// 2026-12-21 (Claude): Boudoir and Bodypaint (both 18+, already blur-gated
// below until age verification) used to sit in positions 7-8, right in the
// middle of the grid next to Events/Studio/Products/Outdoors. For outreach
// to venues, cafes and small businesses, that's the first thing a lead sees
// after clicking the portfolio link -- a mismatch for a B2B pitch. Moved
// both to the end of the list instead of removing them; the grid renders in
// this array's order, so they're still fully present and reachable, just
// last instead of front and center.
export const ALBUMS = ["Events", "Studio", "Products", "Outdoors", "Urbex", "Conceptual", "Portraits", "Concerts", "Street", "Editorial", "Commercial", "Boudoir", "Bodypaint"];
export const ALBUM_DESC: Record<string, string> = {
  Events: "Live event coverage, concerts, showcases, and private functions.",
  Outdoors: "Natural light sessions in urban and rural environments.",
  Studio: "Controlled lighting for portraits, headshots, and creative work.",
  Boudoir: "Intimate, editorial, and personal portrait sessions.",
  Bodypaint: "Body art captured through the lens.",
  Urbex: "Exploring abandoned spaces through photography.",
  Products: "Professional product shots for brands and e-commerce.",
  Conceptual: "Art-driven editorial and conceptual photo work.",
  Portraits: "Expressive portrait sessions capturing personality and emotion.",
  Concerts: "Live music performances, venue shoots, and artist coverage.",
  Street: "Urban storytelling through candid street photography.",
  Editorial: "Magazine-style shoots, fashion editorials, and styled storytelling.",
  Commercial: "Brand campaigns, product launches, and commercial advertising work.",
};
export const ALBUM_COVERS_STATIC: Record<string, string> = {
  Events: "/images/photography-categories/Events.jpg",
  Outdoors: "/images/photography-categories/Outdoors.jpg",
  Studio: "/images/photography-categories/Studio.JPG",
  Boudoir: "/images/photography-categories/Boudoir.jpg",
  Bodypaint: "/images/photography-categories/Bodypaint.jpg",
  Urbex: "/images/photography-categories/URBEX.jpg",
  Products: "/images/photography-categories/Products.jpg",
  Conceptual: "/images/photography-categories/Conceptual.JPG",
  // 2026-12-19 (Claude): these 5 categories had no local cover asset yet
  // (nothing to rename or restyle -- they simply never had a tile). Rather
  // than uploading new files, each points straight at a real, verified
  // photo from that category's own first album on Supabase (already
  // whitelisted for next/image in next.config). Swap for a hand-picked
  // local file anytime by just changing the path here.
  Portraits: "https://ccznkpcmpadgftqhwvdx.supabase.co/storage/v1/object/public/portfolio/Portraits/19233305_studio-portraits--october-2026/00.jpg",
  Concerts: "https://ccznkpcmpadgftqhwvdx.supabase.co/storage/v1/object/public/portfolio/Concerts/18641484_house-show--magenta-light/00.jpg",
  Street: "https://ccznkpcmpadgftqhwvdx.supabase.co/storage/v1/object/public/portfolio/Street/18664337_denim-and-burgundy--block-by-block/00.jpg",
  Editorial: "https://ccznkpcmpadgftqhwvdx.supabase.co/storage/v1/object/public/portfolio/Editorial/18751656_session--please-close/00.jpg",
  Commercial: "https://ccznkpcmpadgftqhwvdx.supabase.co/storage/v1/object/public/portfolio/Commercial/18653263_four-looks/00.jpg",
};
