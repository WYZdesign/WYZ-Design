export const CLIENT_EVENTS_RAW = [
 { title: "Birthday Video", video: "/videos/client-events/Birthday Video.mp4" },
 { title: "Cooking Video", video: "/videos/client-events/Cooking Video (AI Voice).mp4" },
 { title: "Family and Friends Recap", video: "/videos/client-events/Family and Friends Recap.mp4" },
 { title: "Funeral Recap", video: "/videos/client-events/Funeral Recap.mp4" },
 { title: "GFT Mini Promo", video: "/videos/client-events/GFT Mini Promo.mp4" },
 { title: "GFT Mini Promo 2", video: "/videos/client-events/GFT Mini Promo 2.mp4" },
 { title: "Lyric Video (Martell)", video: "/videos/client-events/Lyric Video (Martell).mp4" },
];

// 2026-12-20 (Claude): the flyer gallery on /events/diy-shows used to derive
// each tile's image by naively swapping the video's own filename
// (".mp4" -> ".jpg", "/videos/diy-shows/" -> "/images/event-flyers/"),
// assuming a flyer file existed under the exact same name as the video.
// For 7 of these 12 shows that file doesn't exist (the real flyer files in
// public/images/event-flyers use inconsistent naming -- extra words, a
// "flyer" suffix, different casing), so those 7 tiles were 404ing on every
// page load and rendering as a blank gap (the onError handler in
// diy-shows/page.tsx just hides the broken <img>, it doesn't replace it).
// Added an explicit `flyer` override here for every show, so nothing
// relies on filename-matching luck going forward: cross-referenced each
// title against the actual folder listing to find its real flyer.
export const DIY_SHOWS_RAW = [
  // No flyer file in public/images/event-flyers matches "Action Sack Vol. 5"
  // under any name (only vol. 2, 3, 6, 7, and an unnumbered "pt. 4" exist) --
  // genuinely missing, not just misnamed. Flagged for Torree; page.tsx shows
  // a plain placeholder tile for this until a flyer is provided.
  { title: "Action Sack Vol. 5", video: "/videos/diy-shows/Action Sack Vol. 5.mp4", flyer: null },
  { title: "Action Sack Vol. 6", video: "/videos/diy-shows/Action Sack Vol. 6.mp4", flyer: "/images/event-flyers/Action Sack Vol 6 event banner (names).jpg" },
  { title: "C.O. Reloaded Vol. 3 recap", video: "/videos/diy-shows/C.O. Reloaded Vol. 3 recap.mp4", flyer: "/images/event-flyers/C.O. Reloaded Vol. 3 flyer.jpg" },

  // Two un-numbered candidates exist ("Creative Cloud Event Flyer.jpg" and
  // "Creative Cloud Flyer.jpg") and neither is labeled "Vol. 1" -- can't
  // tell which one (if either) is meant for this show. Flagged for Torree.
  { title: "Creative Cloud Vol. 1", video: "/videos/diy-shows/Creative Cloud Vol. 1.mp4", flyer: null },
  { title: "Creative Cloud Vol. 2", video: "/videos/diy-shows/Creative Cloud Vol. 2.mp4", flyer: "/images/event-flyers/Creative Cloud Vol. 2 Flyer.jpg" },
  // Only candidate is "Frequinox Reloaded Vol. 1 flyer (square).jpg" -- the
  // added word "Reloaded" could mean this is actually a different/rebranded
  // event, not this one. Flagged for Torree rather than guessed.
  { title: "Frequinox Vol. 1", video: "/videos/diy-shows/Frequinox Vol. 1.mp4", flyer: null },
  { title: "Frequinox Vol. 3", video: "/videos/diy-shows/Frequinox Vol. 3.mp4", flyer: "/images/event-flyers/Frequinox Flyer vol. 3 flyer.jpg" },
  { title: "Local Love Vol. 2", video: "/videos/diy-shows/Local Love Vol. 2.mp4" },
  { title: "Local Love Vol. 3", video: "/videos/diy-shows/Local Love Vol. 3.mp4" },
  // File exists as "Local Love vol. 4.jpg" (lowercase "vol.") -- the naive
  // derivation is case-sensitive and the server filesystem is too, so this
  // 404'd despite the file being right there.
  { title: "Local Love Vol. 4", video: "/videos/diy-shows/Local Love Vol. 4.mp4", flyer: "/images/event-flyers/Local Love vol. 4.jpg" },
  { title: "Local Love Vol. 5", video: "/videos/diy-shows/Local Love Vol. 5.mp4" },
  { title: "Secret Stash Vol. 1", video: "/videos/diy-shows/Secret Stash Vol. 1.mp4", flyer: "/images/event-flyers/Secret Stash (Event).jpg" },
];

export const ALL_EVENT_IMAGES = [
 { title: "Action Sack Flyer (2)", img: "/images/event-flyers/Action Sack Flyer (2).jpg" },
 { title: "Action Sack Flyer", img: "/images/event-flyers/Action Sack Flyer.jpg" },
 { title: "Action Sack in the Trap", img: "/images/event-flyers/Action Sack in the Trap.jpg" },
 { title: "Action Sack Lineup", img: "/images/event-flyers/Action Sack Lineup.jpg" },
 { title: "Action Sack pt. 4 (artist cover flyer)", img: "/images/event-flyers/Action Sack pt. 4 (artist cover flyer).jpg" },
 { title: "Action Sack pt. 4 (artist flyer)", img: "/images/event-flyers/Action Sack pt. 4 (artist flyer).jpg" },
 { title: "Action Sack Vol 6 event banner (names)", img: "/images/event-flyers/Action Sack Vol 6 event banner (names).jpg" },
 { title: "Action Sack vol. 3", img: "/images/event-flyers/Action Sack vol. 3.jpg" },
 { title: "Action Sack vol. 7", img: "/images/event-flyers/Action Sack vol. 7.jpg" },
 { title: "Action Sack vol.2 artist flyer", img: "/images/event-flyers/Action Sack vol.2 artist flyer.jpg" },
 { title: "B.Y.O.C. flyer 2", img: "/images/event-flyers/B.Y.O.C. flyer 2.jpg" },
 { title: "B.Y.O.C. flyer", img: "/images/event-flyers/B.Y.O.C. flyer.jpg" },
 { title: "BOW 3 FLyer (Square)", img: "/images/event-flyers/BOW 3 FLyer (Square).jpg" },
 { title: "BPRS Flyer (square)", img: "/images/event-flyers/BPRS Flyer (square).jpg" },
 { title: "BPRS Flyer2 (square)", img: "/images/event-flyers/BPRS Flyer2 (square).jpg" },
 { title: "C.O. Reloaded Vol. 1 Flyer", img: "/images/event-flyers/C.O. Reloaded Vol. 1 Flyer.jpg" },
 { title: "C.O. Reloaded Vol. 2 flyer", img: "/images/event-flyers/C.O. Reloaded Vol. 2 flyer.jpg" },
 { title: "C.O. Reloaded Vol. 3 flyer", img: "/images/event-flyers/C.O. Reloaded Vol. 3 flyer.jpg" },
 { title: "C.O. Reloaded Vol. 4 flyer", img: "/images/event-flyers/C.O. Reloaded Vol. 4 flyer.jpg" },
 { title: "C.O. Reloaded Vol. 5 flyer copy", img: "/images/event-flyers/C.O. Reloaded Vol. 5 flyer copy.jpg" },
 { title: "C.O. vol 4 (square)", img: "/images/event-flyers/C.O. vol 4 (square).jpg" },
 { title: "C.O. vol 5 (square)", img: "/images/event-flyers/C.O. vol 5 (square).jpg" },
 { title: "C.O. vol 6 (square)", img: "/images/event-flyers/C.O. vol 6 (square).jpg" },
 { title: "C.O. vol 7 (square) - Copy", img: "/images/event-flyers/C.O. vol 7 (square) - Copy.jpg" },
 { title: "C.O. vol. 2 (S2)", img: "/images/event-flyers/C.O. vol. 2 (S2).jpg" },
 { title: "C.O. vol. 3 (S2)(flyer)", img: "/images/event-flyers/C.O. vol. 3 (S2)(flyer).jpg" },
 { title: "C.O. Vol. 6 IG flyer", img: "/images/event-flyers/C.O. Vol. 6 IG flyer.jpg" },
 { title: "Chronotopia Flyer (January)", img: "/images/event-flyers/Chronotopia Flyer (January).jpg" },
 { title: "Chronotopia Flyer (March)", img: "/images/event-flyers/Chronotopia Flyer (March).jpg" },
 { title: "Chronotopia Flyer", img: "/images/event-flyers/Chronotopia Flyer.jpg" },
 { title: "Common Unity (reloaded) Vol. 2 Street flyer", img: "/images/event-flyers/Common Unity (reloaded) Vol. 2 Street flyer.jpg" },
 { title: "Common Unity Flyer", img: "/images/event-flyers/Common Unity Flyer.jpg" },
 { title: "Common Unity Reloaded Vol. 1. (Facebook)", img: "/images/event-flyers/Common Unity Reloaded Vol. 1. (Facebook).jpg" },
 { title: "Common Unity Vol. II Flyer", img: "/images/event-flyers/Common Unity Vol. II Flyer.jpg" },
 { title: "Creative Cloud Event Flyer", img: "/images/event-flyers/Creative Cloud Event Flyer.jpg" },
 { title: "Creative Cloud Event vol. 2 Flyer", img: "/images/event-flyers/Creative Cloud Event vol. 2 Flyer.jpg" },
 { title: "Creative Cloud Flyer", img: "/images/event-flyers/Creative Cloud Flyer.jpg" },
 { title: "Creative Cloud Vol. 2 Flyer", img: "/images/event-flyers/Creative Cloud Vol. 2 Flyer.jpg" },
 { title: "Creative Cloud Vol. 3 Flyer", img: "/images/event-flyers/Creative Cloud Vol. 3 Flyer.jpg" },
 { title: "Creative Cloud Vol. 4 flyer 2", img: "/images/event-flyers/Creative Cloud Vol. 4 flyer 2.jpg" },
 { title: "Creative Cloud Vol. 4 flyer", img: "/images/event-flyers/Creative Cloud Vol. 4 flyer.jpg" },
 { title: "Creative Oasis flyer", img: "/images/event-flyers/Creative Oasis flyer.jpg" },
 { title: "D.I.Chi. Open Call Flyer", img: "/images/event-flyers/D.I.Chi. Open Call Flyer.jpg" },
 { title: "dark arts flyer", img: "/images/event-flyers/dark arts flyer.jpg" },
 { title: "First Friday (September)", img: "/images/event-flyers/First Friday (September).jpg" },
 { title: "Frequinox Event Flyer", img: "/images/event-flyers/Frequinox Event Flyer.jpg" },
 { title: "Frequinox Flyer vol. 2", img: "/images/event-flyers/Frequinox Flyer vol. 2.jpg" },
 { title: "Frequinox Flyer vol. 3 flyer", img: "/images/event-flyers/Frequinox Flyer vol. 3 flyer.jpg" },
 { title: "Frequinox Flyer vol. 4 flyer", img: "/images/event-flyers/Frequinox Flyer vol. 4 flyer.jpg" },
 { title: "Frequinox Reloaded Vol. 1 flyer (square)", img: "/images/event-flyers/Frequinox Reloaded Vol. 1 flyer (square).jpg" },
 { title: "Local Love event flyer (facebook)", img: "/images/event-flyers/Local Love event flyer (facebook).jpg" },
 { title: "Local Love event flyer (names)", img: "/images/event-flyers/Local Love event flyer (names).jpg" },
 { title: "Local Love Reloaded (1)", img: "/images/event-flyers/Local Love Reloaded (1).jpg" },
 { title: "Local Love Vol. 2", img: "/images/event-flyers/Local Love Vol. 2.jpg" },
 { title: "Local Love Vol. 3", img: "/images/event-flyers/Local Love Vol. 3.jpg" },
 { title: "Local Love vol. 4", img: "/images/event-flyers/Local Love vol. 4.jpg" },
 { title: "Local Love Vol. 5", img: "/images/event-flyers/Local Love Vol. 5.jpg" },
 { title: "Local Love Vol. 6 flyer", img: "/images/event-flyers/Local Love Vol. 6 flyer.jpg" },
 { title: "Secret Stash (Event)", img: "/images/event-flyers/Secret Stash (Event).jpg" },
 { title: "SSTR1 Flyer", img: "/images/event-flyers/SSTR1 Flyer.jpg" },
 { title: "Untitled-1", img: "/images/event-flyers/Untitled-1.jpg" },
 { title: "Vibrant Vibes Event Flyer", img: "/images/event-flyers/Vibrant Vibes Event Flyer.jpg" },
 { title: "Vibrant Vibes Reloaded (flyer)", img: "/images/event-flyers/Vibrant Vibes Reloaded (flyer).jpg" },
 { title: "Vibrant Vibes Reloaded vol. 2(flyer)", img: "/images/event-flyers/Vibrant Vibes Reloaded vol. 2(flyer).jpg" },
 { title: "Vibrant Vibes Reloaded vol. 2(square)", img: "/images/event-flyers/Vibrant Vibes Reloaded vol. 2(square).jpg" },
 { title: "Vibrant Vibes Reloaded vol. 3 (flyer)", img: "/images/event-flyers/Vibrant Vibes Reloaded vol. 3 (flyer).jpg" },
 { title: "Vibrant Vibes Vol. 2", img: "/images/event-flyers/Vibrant Vibes Vol. 2.jpg" },
 { title: "Vibrant Vibes Vol. 3", img: "/images/event-flyers/Vibrant Vibes Vol. 3.jpg" },
];

/**
 * Hero-banner copies of the DIY recap videos (public/videos/diy-shows/hero/).
 * Each is cut to start at the 5 second mark of the original recap, 30s long,
 * silent, <=1280px wide, H.264 CRF 28 with faststart (about 1 to 3 MB each),
 * so the events hero can pick one at random on every load and loop it without
 * seeking.
 */
export const DIY_HERO_CLIPS = [
  "/videos/diy-shows/hero/action-sack-vol-5.mp4",
  "/videos/diy-shows/hero/action-sack-vol-6.mp4",
  "/videos/diy-shows/hero/c-o-reloaded-vol-1-recap.mp4",
  "/videos/diy-shows/hero/c-o-reloaded-vol-3-recap.mp4",
  "/videos/diy-shows/hero/creative-cloud-vol-1.mp4",
  "/videos/diy-shows/hero/creative-cloud-vol-2.mp4",
  "/videos/diy-shows/hero/frequinox-vol-1.mp4",
  "/videos/diy-shows/hero/frequinox-vol-3.mp4",
  "/videos/diy-shows/hero/local-love-vol-2.mp4",
  "/videos/diy-shows/hero/local-love-vol-3.mp4",
  "/videos/diy-shows/hero/local-love-vol-4.mp4",
  "/videos/diy-shows/hero/local-love-vol-5.mp4",
  "/videos/diy-shows/hero/secret-stash-vol-1.mp4",
];

/**
 * Photo Mixers recap videos (horizontal versions only, labeled "recap").
 * Source: G:\My Drive\Videos\FD Events\FD Mixers. Copy the optimized files into
 * public/videos/photo-mixers/ and add one entry per video, same shape as
 * CLIENT_EVENTS_RAW. The Events page renders the PHOTO MIXERS carousel
 * automatically as soon as this array is non-empty.
 */
export const PHOTO_MIXERS_RAW: { title: string; video: string }[] = [
  { title: "FD Mixer (January '26)", video: "/videos/photo-mixers/fd-mixer-recap-january-26.mp4" },
  { title: "FD Mixer (Valentines '26)", video: "/videos/photo-mixers/fd-mixer-recap-valentines-26.mp4" },
  { title: "FD Mixer (March '26)", video: "/videos/photo-mixers/fd-mixer-recap-march-26.mp4" },
  { title: "FD Mixer (April '26)", video: "/videos/photo-mixers/fd-mixer-recap-april-26.mp4" },
  { title: "FD Mixer (May '26)", video: "/videos/photo-mixers/fd-mixer-recap-may-26.mp4" },
  { title: "FD Mixer (June '26)", video: "/videos/photo-mixers/fd-mixer-recap-june-26.mp4" },
  { title: "FD Mixer (July)", video: "/videos/photo-mixers/fd-mixer-recap-july.mp4" },
  { title: "FD Mixer (August)", video: "/videos/photo-mixers/fd-mixer-recap-august.mp4" },
  { title: "FD Mixer (September)", video: "/videos/photo-mixers/fd-mixer-recap-september.mp4" },
  { title: "FD Halloween Mixer", video: "/videos/photo-mixers/fd-mixer-recap-halloween.mp4" },
  { title: "FD Mixer (October)", video: "/videos/photo-mixers/fd-mixer-recap-october.mp4" },
  { title: "FD Mixer (November)", video: "/videos/photo-mixers/fd-mixer-recap-november.mp4" },
  { title: "FD Mixer (December)", video: "/videos/photo-mixers/fd-mixer-recap-december.mp4" },
  { title: "FD Cosplay Mixer", video: "/videos/photo-mixers/fd-mixer-recap-cosplay.mp4" },
];
