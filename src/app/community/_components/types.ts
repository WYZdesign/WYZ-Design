import type { NEWS_POSTS, SEED_THREADS } from "@/lib/data/community";

type NewsPost = (typeof NEWS_POSTS)[number];

export type FeedPost = NewsPost & {
  liked: boolean;
  showComments: boolean;
  commentText: string;
  commentList: { author: string; avatar: string; time: string; body: string }[];
};

export type Thread = (typeof SEED_THREADS)[number] & { voted: "up" | "down" | null };

export type SortTab = "hot" | "new" | "top";

export type ComposerState = { title: string; body: string; category: string };

export type ReplyBox = { id: number; text: string };
