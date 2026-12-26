// 2026-12-25 (Claude): per direct instruction, condense the /photography
// category tiles from 13 down to 8 max. The underlying per-category photo
// data (CATEGORY_ALBUMS / CATEGORY_META in photography-category.ts, and
// ALBUMS/ALBUM_DESC/ALBUM_COVERS_STATIC in photography.ts) is auto-generated
// from the real storage folder structure and intentionally untouched here --
// this is purely a display-layer grouping. Several of the original 13
// categories now share one tile and one landing page, picked for genuine
// content overlap (Studio work is mostly portrait work; Urbex and
// Conceptual are both moody/artistic; Street and Concerts are both candid
// live-scene coverage; Editorial and Commercial are both styled brand/
// fashion work; the two NSFW categories sit together since both already
// require the same age gate). Nothing is removed -- every original
// category's photos are still reachable, just grouped under fewer top-level
// tiles. `keys` always lists the real underlying category name(s) exactly
// as they appear in CATEGORY_ALBUMS/CATEGORY_META/ALBUMS/ALBUM_COVERS_STATIC.
export type CategoryGroup = { slug: string; label: string; desc: string; keys: string[] };

export const CATEGORY_GROUPS: CategoryGroup[] = [
  { slug: "events", label: "Events", desc: "Live shows, mixers, workshops, and community gatherings.", keys: ["Events"] },
  { slug: "outdoors", label: "Outdoors", desc: "Natural light, urban landscapes, and open air portraits.", keys: ["Outdoors"] },
  { slug: "studio-portraits", label: "Studio & Portraits", desc: "Controlled lighting, headshots, and expressive portrait sessions.", keys: ["Studio", "Portraits"] },
  { slug: "products", label: "Products", desc: "Commercial product photography, mockups, and branding shots.", keys: ["Products"] },
  { slug: "urbex-conceptual", label: "Urbex & Conceptual", desc: "Abandoned spaces, industrial textures, and idea-driven, surreal imagery.", keys: ["Urbex", "Conceptual"] },
  { slug: "street-concerts", label: "Street & Concerts", desc: "Candid street storytelling, live music performances, and venue coverage.", keys: ["Street", "Concerts"] },
  { slug: "editorial-commercial", label: "Editorial & Commercial", desc: "Magazine-style shoots, fashion editorials, and brand campaigns.", keys: ["Editorial", "Commercial"] },
  { slug: "boudoir-bodypaint", label: "Boudoir & Bodypaint", desc: "Intimate, editorial, and body-as-canvas art portrait sessions.", keys: ["Boudoir", "Bodypaint"] },
];

/** Case-insensitive lookup by the group's own slug OR by any original underlying
 * category key -- so an old deep link straight to a now-merged category (e.g.
 * "/photography/Studio") still resolves to its group instead of 404ing. */
export function findCategoryGroup(slugOrKey: string): CategoryGroup | undefined {
  const needle = slugOrKey.toLowerCase();
  return CATEGORY_GROUPS.find(
    (g) => g.slug.toLowerCase() === needle || g.keys.some((k) => k.toLowerCase() === needle)
  );
}
