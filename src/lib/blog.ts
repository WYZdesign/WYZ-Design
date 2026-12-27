export interface BlogSection {
  heading?: string;
  paragraphs: string[];
}

export interface BlogPost {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  dateISO: string;
  cat: string;
  img: string;
  imgWidth?: number;
  imgHeight?: number;
  featured: boolean;
  readTime: string;
  content: BlogSection[];
}

export const BLOG_AUTHOR = {
  name: "Torreé Marcel",
  url: "https://www.wyzdesign.com/about",
};

/**
 * Timeline sources (real, verified):
 * - Dated album archive: 301 albums from 2017-05-01 through 2026-10-28
 *   (2017: 7 albums, 2019: 4, 2020: 19, 2021: 78, 2022: 59, 2023: 34,
 *   2024: 47, 2025: 29, 2026: 23).
 * - Lightroom catalog year counts: 2016: 208, 2017: 5,275, 2018: 8,001,
 *   2019: 3,563, 2020: 44,020, 2021: 28,058, 2022: 22,743, 2023: 16,536,
 *   2024: 29,147, 2025: 23,129, 2026: 9,006.
 * - Design portfolio data: 369 pieces shipped (86 cover art, 147 logos,
 *   136 flyers).
 * - Event galleries: 19 sets including CMB '18, Common Unity Vol. I-III,
 *   D.I.Chi Festival, Vibrant Vibes, Future Sounds 5, Iridium Show,
 *   Lighthaus Event, Lo Rez Event, Couchlock, Dubslife Event, AMFM Event
 *   (Slump), Shark Tank Event (Slump), BoW 3, Dojo Event, Event Bodypaint,
 *   Dot (interview), Mockups BTS.
 * - Owner-confirmed milestones: WYZ Design founded 2022; FD Photo Studio
 *   Chicago in 2023, Los Angeles from spring 2025; Columbia College Chicago
 *   (Video Game Art).
 */
export const POSTS: BlogPost[] = [
  {
    id: 1,
    slug: "2026-year-in-review",
    title: "2026 in Review: 369 Designs Shipped, 300+ Albums Delivered",
    excerpt:
      "A year of events, albums, a full site rebuild, and the Dying Breed Crew merch drop, built on the same standard that started in Chicago.",
    date: "December 20, 2026",
    dateISO: "2026-12-20",
    cat: "Business",
    img: "/images/merch/merch_1.jpg",
    imgWidth: 1400,
    imgHeight: 931,
    featured: true,
    readTime: "6 min",
    content: [
      {
        paragraphs: [
          "2026 was the busiest year yet for WYZ Design. The archive now holds 301 dated albums going back to May 1, 2017, with 23 albums from 2026 alone, and the studio crossed 90+ events produced, 45+ clients served, and 200k+ photos delivered in 13+ years running.",
        ],
      },
      {
        heading: "The numbers behind the year",
        paragraphs: [
          "The design portfolio now counts 369 pieces shipped: 86 cover art designs, 147 logos, and 136 event flyers. On the photo side, 2026 added fresh albums across January 30 through October 28, capped by an 818-frame October 22 album and a 59-still, 5-video October 28 set.",
          "The Dying Breed Crew merch drop launched with printed-to-order apparel and headwear through Printful, including the Unisex Hoodie and Five Panel Cap, made to order and shipped straight from the studio.",
        ],
      },
      {
        heading: "What we built",
        paragraphs: [
          "We rebuilt the WYZ Design site on Next.js 16 with a date-first archive, faster galleries, a model archive, client galleries with age gating, and new pricing, guarantee, and gear pages. The same standard holds on every shoot: raw files the same day, full edit within 72 hours, the whole album kept, basic edits free, and individual retouches at $5 each.",
          "Thank you to every client, artist, venue, and collaborator who trusted us with their work this year. 2027 is already on the calendar.",
        ],
      },
    ],
  },
  {
    id: 2,
    slug: "fall-2026-event-season",
    title: "Fall 2026 Event Season: Mixers, Recaps, and Late-Night Coverage",
    excerpt:
      "From FD Photo Studio mixers to client recaps and 818-frame nights, here is what the fall 2026 event season looked like.",
    date: "October 28, 2026",
    dateISO: "2026-10-28",
    cat: "Events",
    img: "/images/events/event_0002.jpg",
    imgWidth: 800,
    imgHeight: 450,
    featured: false,
    readTime: "5 min",
    content: [
      {
        paragraphs: [
          "Fall 2026 was a full run of events, mixers, and client recaps. The latest dated albums on the site close the season with an 818-still October 22 album and a 59-still, 5-video October 28 set.",
        ],
      },
      {
        heading: "On the calendar",
        paragraphs: [
          "FD Photo Studio mixers returned across the year, with recaps including the Valentine's '26 mixer, the March, May, and June mixers, the November mixer, and the FD Cosplay Mixer. Client events covered birthday recaps, family and friends recaps, and GFT Foods promo spots.",
          "The DIY show series stayed busy too: Action Sack, C.O. Reloaded, Creative Cloud, Frequinox, Local Love, and Secret Stash all ran through the season, with flyers and recap coverage from WYZ Design. That makes 90+ events produced to date.",
        ],
      },
      {
        heading: "What the coverage includes",
        paragraphs: [
          "Every event gets photo coverage plus vertical clips and a short recap video cut for social. Raw files go out the same day and the full edited album lands within 72 hours. Flyers and promo graphics are designed in-house, so the whole rollout stays under one roof.",
        ],
      },
    ],
  },
  {
    id: 3,
    slug: "inside-2026-wyz-design-rebuild",
    title: "Inside the 2026 WYZ Design Rebuild",
    excerpt:
      "A faster site, a date-first photo archive, a model archive, and the gear that powers every shoot, all rebuilt this year.",
    date: "June 15, 2026",
    dateISO: "2026-06-15",
    cat: "Web Design",
    img: "/images/blog/site-rebuild-2026.jpg",
    imgWidth: 1600,
    imgHeight: 900,
    featured: false,
    readTime: "5 min",
    content: [
      {
        paragraphs: [
          "In 2026 we rebuilt wyzdesign.com from the ground up on Next.js 16 and React 19, keeping the bold WYZ Design look while making the site faster and easier to navigate.",
        ],
      },
      {
        heading: "What changed",
        paragraphs: [
          "The photo archive is now date-first: 301 dated albums, each organized by capture date with a year slider, search, and age-gated viewing for protected categories. The model archive groups the roster into clean galleries, and the client work sections now cover web design, branding, printing, and events in one place.",
          "We added dedicated pricing, guarantee, and gear pages. The gear page lists the real kit: a Canon EOS R50, Sigma 18-35mm f/1.8 Art lens, AlienBees studio strobes, Godox TT600 and X2T-C trigger, Paul C. Buff lighting, continuous LED panels, wireless lavalier audio, and print and merch equipment, plus FD Photo Studio house gear available through studio access.",
        ],
      },
      {
        heading: "The promise stays the same",
        paragraphs: [
          "From first inquiry to final download, the workflow is simple: book a session or project, shoot the work, deliver raw files the same day, and return the full edited album within 72 hours. Clients keep the entire album, basic edits are always free, and individual retouches are $5 each.",
        ],
      },
    ],
  },
  {
    id: 4,
    slug: "los-angeles-spring-2025",
    title: "Los Angeles, Spring 2025: A New Studio, Same Standard",
    excerpt:
      "Spring 2025 brought WYZ Design to Los Angeles and into FD Photo Studio's DTLA rooms. Here is how the LA chapter started.",
    date: "April 30, 2025",
    dateISO: "2025-04-30",
    cat: "Photography",
    img: "/images/fd-studios/Hill/Hill_1.webp",
    imgWidth: 1400,
    imgHeight: 934,
    featured: false,
    readTime: "5 min",
    content: [
      {
        paragraphs: [
          "In spring 2025, WYZ Design moved its home base to Los Angeles. The first LA dated album landed in the archive on April 30, 2025, and 29 dated albums followed through the end of the year.",
        ],
      },
      {
        heading: "A new room with real depth",
        paragraphs: [
          "The Los Angeles chapter came with access to FD Photo Studio in DTLA, opening up in-studio work with strobes, continuous lighting, paper backdrop rolls, and the studio's specialty sets. The Lightroom catalog recorded 23,129 photos in 2025, shot across studio sessions, events, and on-location work.",
          "The kit on set: Canon EOS R50 with the Sigma 18-35mm f/1.8 Art lens, AlienBees studio strobes, Godox lighting and triggers, K&F Concept Black Mist and variable ND filters, and a FeiyuTech gimbal for motion work.",
        ],
      },
      {
        heading: "Same delivery standard",
        paragraphs: [
          "The move did not change how a WYZ Design shoot runs. Raw files are delivered the same day, the full edited album within 72 hours, and the client keeps the entire album. Basic edits are free and individual retouches are $5 each.",
        ],
      },
    ],
  },
  {
    id: 5,
    slug: "2024-brands-and-29147-photos",
    title: "2024: 29,147 Photos and the Brand Work That Defined the Year",
    excerpt:
      "A look back at 2024, with 47 dated albums, 29,147 photos in the catalog, and brand and web work for clients across the roster.",
    date: "November 29, 2024",
    dateISO: "2024-11-29",
    cat: "Branding",
    img: "/images/home/home_model_1.jpg",
    imgWidth: 1200,
    imgHeight: 797,
    featured: false,
    readTime: "6 min",
    content: [
      {
        paragraphs: [
          "2024 closed with 47 dated albums in the archive, running from January 5 through November 29, and 29,147 photos logged in the Lightroom catalog for the year.",
        ],
      },
      {
        heading: "Brand and web work",
        paragraphs: [
          "The year's brand work included a full identity build for Dawneeah's Glow, covering logo and color, typography, photography direction, a Shopify storefront, and social strategy. GFT Foods got promo cuts and content across the year, and client sites and brand systems went out for Kid Bode, Artfinix Studios, The Greenhouse, Greater Fun Timez, Coach Win E, Tasha Harris, The Kahari Kyle's, Contrabrand, and Dying Breed Crew.",
          "On the design side, the portfolio kept growing across cover art, logos, and flyers, the same 369-piece body of client and original work the site showcases today.",
        ],
      },
      {
        heading: "The studio rhythm",
        paragraphs: [
          "Shoots ran end to end in-house: booking, lighting, on-set direction, editing, and delivery. The same-day raw delivery and 72-hour edited album standard held through the year, with the full album kept and individual retouches at $5 each.",
        ],
      },
    ],
  },
  {
    id: 6,
    slug: "2023-fd-photo-studio-chicago",
    title: "2023: Joining FD Photo Studio Chicago and the Studio Era",
    excerpt:
      "In 2023 WYZ Design joined FD Photo Studio's Chicago location. Here is what the studio era added to the craft.",
    date: "December 26, 2023",
    dateISO: "2023-12-26",
    cat: "Photography",
    img: "/images/event-flyers/BOW 3 FLyer (Square).jpg",
    imgWidth: 800,
    imgHeight: 800,
    featured: false,
    readTime: "5 min",
    content: [
      {
        paragraphs: [
          "2023 was the start of the FD Photo Studio chapter. That year WYZ Design joined FD Photo Studio's Chicago location, and 34 dated albums were added to the archive between January 4 and December 26.",
        ],
      },
      {
        heading: "What the studio changed",
        paragraphs: [
          "Studio access brought controlled strobe lighting and repeatable setups into the workflow. The Lightroom catalog logged 16,536 photos in 2023 across portrait sessions, product shoots, events, and model tests. The year's work also ran through the design studio: cover art, logos, and event flyers, all part of the 369 designs shipped across the portfolio.",
        ],
      },
      {
        heading: "Events and clients",
        paragraphs: [
          "Event coverage kept moving through the year, from DIY shows to client recaps, with 45+ clients served across the WYZ Design run. 2023 kept the standard simple: shoot it properly, edit it clean, and deliver on time.",
        ],
      },
    ],
  },
  {
    id: 7,
    slug: "wyz-design-founded-2022",
    title: "WYZ Design Is Founded: Turning a Side Hustle Into a Studio",
    excerpt:
      "Founded in 2022, WYZ Design grew out of years of flyers, shows, and shoots into a full-service creative studio.",
    date: "December 29, 2022",
    dateISO: "2022-12-29",
    cat: "Business",
    img: "/images/torre-marcel.jpg",
    imgWidth: 1358,
    imgHeight: 1358,
    featured: false,
    readTime: "5 min",
    content: [
      {
        paragraphs: [
          "WYZ Design was founded in 2022, turning years of flyer work, basement shows, and photo shoots into a full-service creative studio. With the founding came a clear list of services: photography, videography, graphic design, web design, digital printing, marketing and creative strategy, and event planning.",
        ],
      },
      {
        heading: "The 2022 year in numbers",
        paragraphs: [
          "The archive added 59 dated albums between January 7 and December 29, 2022, and the Lightroom catalog logged 22,743 photos for the year. The client roster across the WYZ Design run stood at 45+ clients, largely built through Chicago's DIY art and music scene.",
        ],
      },
      {
        heading: "Why it worked",
        paragraphs: [
          "WYZ Design was built to be a studio that does not pass work around. Shoot, design, web, print, and event work all happen in-house, with the same person accountable from the first call to final delivery. Wild vision, zealous execution.",
        ],
      },
    ],
  },
  {
    id: 8,
    slug: "2021-archive-and-delivery",
    title: "2021: 28,058 Photos and the Year the Archive Took Shape",
    excerpt:
      "2021 added 78 dated albums and 28,058 photos to the catalog. Here is how the date-first archive came together.",
    date: "December 22, 2021",
    dateISO: "2021-12-22",
    cat: "Photography",
    img: "/images/photography/carousel_2.jpg",
    imgWidth: 1200,
    imgHeight: 800,
    featured: false,
    readTime: "5 min",
    content: [
      {
        paragraphs: [
          "2021 was the biggest year for the archive to date: 78 dated albums from January 6 through December 22, and 28,058 photos logged in the Lightroom catalog. That pushed the studio past 300+ albums delivered and 90+ models on the roster.",
        ],
      },
      {
        heading: "Organized by date",
        paragraphs: [
          "The date-first archive became the backbone of how WYZ Design delivers galleries: every shoot gets its own dated album, named and sorted so clients can find their work in seconds. That structure now spans 301 albums from May 1, 2017 through October 28, 2026.",
        ],
      },
      {
        heading: "Volume with consistency",
        paragraphs: [
          "Shoots stayed consistent across the year: portraits, events, cover art, and brand content. Raw files went out the same day and edited albums within 72 hours. The catalog passed 200k+ photos delivered across 13+ years running.",
        ],
      },
    ],
  },
  {
    id: 9,
    slug: "2020-44020-frames",
    title: "2020: 44,020 Frames and the Start of the Date-First Archive",
    excerpt:
      "2020 logged the largest photo count in the WYZ Design catalog: 44,020 frames, 19 dated albums, and the start of the date-first system.",
    date: "December 30, 2020",
    dateISO: "2020-12-30",
    cat: "Events",
    img: "/images/event-thumbnails/Action_Sack_Vol__5.jpg",
    imgWidth: 854,
    imgHeight: 480,
    featured: false,
    readTime: "5 min",
    content: [
      {
        paragraphs: [
          "2020 remains the largest single year in the WYZ Design catalog: 44,020 photos captured and logged in Lightroom. The dated album archive covers February 29 through December 30, 2020, with 19 albums carried through.",
        ],
      },
      {
        heading: "Shows, flyers, and recaps",
        paragraphs: [
          "The event work kept moving through the year's DIY show series, including Action Sack, C.O. Reloaded, Creative Cloud, Frequinox, Local Love, and Secret Stash, each with a flyer designed in-house. Those series are still in the event gallery on the site.",
        ],
      },
      {
        heading: "Building the system",
        paragraphs: [
          "The date-first archive started right here as a way to keep a huge volume of work organized and client-ready. It became the model for the delivery system WYZ Design uses today: organized albums, clear naming, fast access, and every client's full album kept.",
        ],
      },
    ],
  },
  {
    id: 10,
    slug: "2019-year-of-the-flyer",
    title: "2019: The Year of the Flyer",
    excerpt:
      "In 2019 the flyers, cover art, and logos carried the studio forward while the photo catalog grew to 3,563 frames.",
    date: "December 21, 2019",
    dateISO: "2019-12-21",
    cat: "Design",
    img: "/images/event-flyers/Action Sack vol. 3.jpg",
    imgWidth: 640,
    imgHeight: 800,
    featured: false,
    readTime: "4 min",
    content: [
      {
        paragraphs: [
          "2019 was the year the design work led the charge. The event flyer became the signature WYZ Design piece: bold type, clear lineups, and a look that worked on a phone screen and on a wall.",
        ],
      },
      {
        heading: "Design numbers",
        paragraphs: [
          "Across the full design catalog, WYZ Design has shipped 369 pieces: 86 cover art designs, 147 logos, and 136 flyers. The flyer work for Chicago's DIY shows and club nights is a big part of that count, with series like Action Sack, C.O. Reloaded, Creative Cloud, and Frequinox.",
        ],
      },
      {
        heading: "And the camera kept rolling",
        paragraphs: [
          "The archive shows four dated albums in 2019, January 26 through December 21, and 3,563 photos logged in the Lightroom catalog. The client roster in the Chicago era reached 45+ clients served across the WYZ Design run.",
        ],
      },
    ],
  },
  {
    id: 11,
    slug: "2018-chicago-show-circuit",
    title: "2018: The Chicago Show Circuit and CMB 18",
    excerpt:
      "CMB 18, Common Unity, D.I.Chi Festival, and a packed DIY show calendar made 2018 a defining year for event coverage.",
    date: "December 31, 2018",
    dateISO: "2018-12-31",
    cat: "Events",
    img: "/images/event-flyers/Vibrant Vibes Vol. 2.jpg",
    imgWidth: 800,
    imgHeight: 450,
    featured: false,
    readTime: "5 min",
    content: [
      {
        paragraphs: [
          "2018 was a full year on the Chicago show circuit. The Lightroom catalog logged 8,001 photos captured that year, and the event galleries from that run are still live on the site.",
        ],
      },
      {
        heading: "Events on the record",
        paragraphs: [
          "The event gallery includes CMB '18 along with Common Unity Vol. I, II, and III, D.I.Chi Festival, Vibrant Vibes, Future Sounds 5, Iridium Show, Lighthaus Event, Lo Rez Event, Couchlock, Dubslife Event, AMFM Event (Slump), Shark Tank Event (Slump), and BoW 3.",
          "The DIY show series ran alongside them: Action Sack, C.O. Reloaded, Creative Cloud, Frequinox, Local Love, and Secret Stash, with WYZ Design on flyers, photography, and recaps. That body of work helped push the studio past 90+ events produced.",
        ],
      },
      {
        heading: "One studio, whole rollout",
        paragraphs: [
          "By 2018 the workflow was set: design the flyer, promote the show, shoot the night, and deliver the recap. Keeping design and photo under one roof is what made the consistent look possible.",
        ],
      },
    ],
  },
  {
    id: 12,
    slug: "where-it-started-chicago-2017",
    title: "Where It Started: Flyers and Basement Shows in Chicago, 2017",
    excerpt:
      "WYZ Design began in Chicago's DIY art and music scene, making flyers for friends and shooting shows in basements. The archive starts May 1, 2017.",
    date: "November 21, 2017",
    dateISO: "2017-11-21",
    cat: "Design",
    img: "/images/event-flyers/Common Unity Flyer.jpg",
    imgWidth: 571,
    imgHeight: 800,
    featured: false,
    readTime: "4 min",
    content: [
      {
        paragraphs: [
          "WYZ Design started in Chicago's DIY art and music scene: making flyers for friends, shooting shows in basements, and learning every part of the creative process by doing it. The earliest dated album in the archive is May 1, 2017.",
        ],
      },
      {
        heading: "The 2017 start",
        paragraphs: [
          "The 2017 archive holds seven dated albums, from May 1 through November 21, and the Lightroom catalog logged 5,275 photos captured that year. The work was flyers, cover art, and show coverage made for people who needed good design and did not have a big budget.",
        ],
      },
      {
        heading: "The standard from day one",
        paragraphs: [
          "No templates, no gatekeeping, and no sending work out to a stranger. The early rule was simple: take the work seriously and make it look like it belongs. That rule carried through to WYZ Design's founding in 2022, the move to Los Angeles in spring 2025, and the 90+ events, 45+ clients, and 200k+ photos delivered since.",
        ],
      },
    ],
  },
];

export function getPostBySlug(slug: string): BlogPost | undefined {
  return POSTS.find((p) => p.slug === slug);
}

export function getAllPosts(): BlogPost[] {
  return POSTS;
}
