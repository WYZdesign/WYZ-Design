import { FiAward, FiCalendar, FiZap } from "@/components/icons/wyz-icons";

export const COMMUNITY_HIGHLIGHTS = [
  {
    name: "Weekly Creative Challenge",
    short: "Theme drops every Monday. Best work featured across all WYZ platforms.",
    details: [
      "Every Monday we drop a creative theme, could be a color palette, a concept word, a photo technique, or a design constraint.",
      "You have until Sunday to create something. Post it in Discord with the challenge tag.",
      "Top 3 works get featured on WYZ Instagram (2K+ followers), the website gallery, and our newsletter.",
      "Judged by community vote. No gatekeeping, just raw creativity from anyone who wants to participate.",
    ],
    icon: <FiZap className="w-5 h-5" />,
    color: "#DF3131",
  },
  {
    name: "Portfolio Reviews",
    short: "Post your work in Discord. Get honest critique from working creatives.",
    details: [
      "Drop your portfolio link or work-in-progress in the #portfolio-review channel.",
      "Get detailed feedback from photographers, designers, and brand strategists who do this for a living.",
      "Reviews happen live in voice chat every Thursday at 7PM CT. Listen in or join the mic.",
      "Not a roast session, constructive critique focused on making your work stronger and more hireable.",
    ],
    icon: <FiAward className="w-5 h-5" />,
    color: "#C9A227",
  },
  {
    name: "Event Meetups",
    short: "Monthly IRL and virtual hangouts. Network with photographers, designers, and musicians.",
    details: [
      "First Friday of every month: virtual hangout on Discord voice. Second Saturday: IRL meetup at rotating locations in Los Angeles; virtual hangouts worldwide",
      "Past meetups: gallery walks, rooftop shoots, studio takeovers, DIY show collaborations.",
      "Not just networking, these are where real friendships and collabs form. Many WYZ event partnerships started at meetups.",
      "Zero cost to attend. Just show up. Virtual sessions are recorded for members who can't make it live.",
    ],
    icon: <FiCalendar className="w-5 h-5" />,
    color: "#333333",
  },
];

