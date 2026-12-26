"use client";

import { useState, useEffect } from "react";
import { useSession, signIn } from "next-auth/react";
import ScrollReveal from "@/components/ScrollReveal";
import { useZeal } from "@/components/ZealProvider";
import { DISCORD_INVITE, NEWS_POSTS, SEED_THREADS } from "@/lib/data/community";
import CommunityStats from "./_components/CommunityStats";
import HighlightsGrid from "./_components/HighlightsGrid";
import NewsFeed from "./_components/NewsFeed";
import ThreadFilterBar from "./_components/ThreadFilterBar";
import ThreadComposer from "./_components/ThreadComposer";
import ThreadList from "./_components/ThreadList";
import UpcomingEvents from "./_components/UpcomingEvents";
import SocialLinks from "./_components/SocialLinks";
import NewsletterCard from "./_components/NewsletterCard";
import DiscordSections from "./_components/DiscordSections";
import AgeGateModal from "./_components/AgeGateModal";
import type { ComposerState, FeedPost, ReplyBox, SortTab, Thread } from "./_components/types";

export default function ForumPage() {
  const { earn } = useZeal();
  const { data: session } = useSession();
  const [activeCat, setActiveCat] = useState<string>("all");
  const [sortTab, setSortTab] = useState<SortTab>("hot");
  const [threads, setThreads] = useState<Thread[]>(
    SEED_THREADS.map((t) => ({ ...t, voted: null }))
  );
  const [openThread, setOpenThread] = useState<number | null>(null);
  const [composer, setComposer] = useState<ComposerState>({ title: "", body: "", category: "general" });
  const [composerError, setComposerError] = useState("");
  const [replyBox, setReplyBox] = useState<ReplyBox | null>(null);
  const [feedPosts, setFeedPosts] = useState<FeedPost[]>(
    NEWS_POSTS.map((p) => ({
      ...p,
      liked: false,
      showComments: false,
      commentText: "",
      commentList: [],
    }))
  );

  const [nsfwVerified, setNsfwVerified] = useState(false);
  const [showAgeGate, setShowAgeGate] = useState(false);
  const [showComposer, setShowComposer] = useState(false);
  const [visibleThreadCount, setVisibleThreadCount] = useState(3);

  useEffect(() => {
    try {
      setNsfwVerified(localStorage.getItem("nsfwAgeVerified") === "1");
    } catch {}
  }, []);

  const handleNsfwClick = () => {
    if (!session) {
      setShowAgeGate(true);
      return;
    }
    if (nsfwVerified) {
      setActiveCat("nsfw");
    } else {
      setShowAgeGate(true);
    }
  };

  const confirmAge = () => {
    if (!session) {
      signIn(undefined, { callbackUrl: "/community" });
      return;
    }
    try { localStorage.setItem("nsfwAgeVerified", "1"); } catch {}
    setNsfwVerified(true);
    setShowAgeGate(false);
    setActiveCat("nsfw");
  };

  const toggleFeedLike = (id: number) => {
    setFeedPosts((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 }
          : p
      )
    );
  };

  const toggleFeedComments = (id: number) => {
    setFeedPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, showComments: !p.showComments } : p))
    );
  };

  const postFeedComment = (id: number) => {
    const target = feedPosts.find((p) => p.id === id);
    if (!target || !target.commentText.trim()) return;
    setFeedPosts((prev) =>
      prev.map((p) => {
        if (p.id !== id || !p.commentText.trim()) return p;
        return {
          ...p,
          commentList: [
            ...p.commentList,
            { author: "you", avatar: "#333333", time: "now", body: p.commentText.trim() },
          ],
          commentText: "",
          comments: p.comments + 1,
        };
      })
    );
    void earn("community-comment");
  };

  const postThread = () => {
    if (!composer.title.trim() || !composer.body.trim()) { setComposerError("Title and body are both required."); return; }
    setComposerError("");
    const newThread: Thread = {
      id: Date.now(),
      category: composer.category,
      title: composer.title.trim(),
      author: "you",
      avatar: "#333333",
      time: "now",
      body: composer.body.trim(),
      likes: 0,
      views: 1,
      replies: [],
      voted: null,
    };
    setThreads([newThread, ...threads]);
    setComposer({ title: "", body: "", category: "general" });
  };

  const postReply = (id: number) => {
    if (!replyBox || !replyBox.text.trim()) return;
    setThreads(
      threads.map((t) =>
        t.id === id
          ? {
              ...t,
              replies: [
                ...(t.replies ?? []),
                { author: "you", avatar: "#333333", time: "now", body: replyBox.text.trim() },
              ],
            }
          : t
      )
    );
    setReplyBox(null);
    void earn("community-comment");
  };

  const voteThread = (id: number, dir: "up" | "down") => {
    setThreads(
      threads.map((t) => {
        if (t.id !== id) return t;
        const wasUp = t.voted === "up" ? true : false;
        const wasDown = t.voted === "down" ? true : false;
        let delta = 0;
        if (dir === "up") {
          delta = wasUp ? -1 : wasDown ? 2 : 1;
        } else {
          delta = wasDown ? -1 : wasUp ? -2 : 1;
        }
        return {
          ...t,
          likes: t.likes + delta,
          voted: t.voted === dir ? null : dir,
        };
      })
    );
  };

  const sortedThreads = [...threads].sort((a, b) => {
    if (sortTab === "top") return b.likes - a.likes;
    if (sortTab === "new") return b.id - a.id;
    const aHot = a.likes * 1.5 + (a.replies?.length ?? 0) * 2;
    const bHot = b.likes * 1.5 + (b.replies?.length ?? 0) * 2;
    return bHot - aHot;
  });

  const visibleThreads =
    activeCat === "all" ? sortedThreads : sortedThreads.filter((t) => t.category === activeCat);

  return (
    <main className="pb-20 bg-white dark:bg-[#1C1C1E] min-h-screen">
      <div className="bg-[#DF3131]/10 border-b-2 border-[#DF3131] px-6 py-3 text-center">
        <p className="text-[13px] font-heading font-bold tracking-[0.1em] uppercase text-[#DF3131]">Community Preview</p>
        <p className="text-[12px] text-[#666] dark:text-[#b0b0b0] mt-0.5">Votes, posts, and threads live on <a href={DISCORD_INVITE} target="_blank" rel="noopener noreferrer" className="text-[#B82020] underline">Discord</a> - this page is a demo with local state only.</p>
      </div>
      <ScrollReveal animation="fadeUp">
        <div className="max-w-6xl mx-auto px-6 pt-32 lg:pt-40">
          <h1 className="wz-stack text-[2.25rem] sm:text-[2rem] md:text-[2.5rem] lg:text-[3rem] font-heading font-black text-[#333] dark:text-[#e0e0e0] tracking-[0.08em] text-center mb-6 sm:mb-8" style={{ lineHeight: 0.9 }}>COMMUNITY</h1>
          <p className="text-[#666] dark:text-[#b0b0b0] text-center mb-8 text-[16px]">Connect with creators, share your work, and grow with the WYZ community.</p>

          <CommunityStats />
          <HighlightsGrid />
          <NewsFeed
            feedPosts={feedPosts}
            toggleFeedLike={toggleFeedLike}
            toggleFeedComments={toggleFeedComments}
            setFeedPosts={setFeedPosts}
            postFeedComment={postFeedComment}
          />

          {/* Forum - Reddit-style discussions */}
          <div className="mb-12">
            <ThreadFilterBar
              sortTab={sortTab}
              setSortTab={setSortTab}
              activeCat={activeCat}
              setActiveCat={setActiveCat}
              nsfwVerified={nsfwVerified}
              handleNsfwClick={handleNsfwClick}
              visibleThreads={visibleThreads}
              showComposer={showComposer}
              setShowComposer={setShowComposer}
            />
            <ThreadComposer
              nsfwVerified={nsfwVerified}
              showComposer={showComposer}
              setShowComposer={setShowComposer}
              composer={composer}
              setComposer={setComposer}
              composerError={composerError}
              postThread={postThread}
            />
            <ThreadList
              visibleThreads={visibleThreads}
              visibleThreadCount={visibleThreadCount}
              setVisibleThreadCount={setVisibleThreadCount}
              openThread={openThread}
              setOpenThread={setOpenThread}
              voteThread={voteThread}
              replyBox={replyBox}
              setReplyBox={setReplyBox}
              postReply={postReply}
            />
          </div>

          <UpcomingEvents />
          <SocialLinks />
          <NewsletterCard />
          <DiscordSections />
        </div>
      </ScrollReveal>

      {showAgeGate && (
        <AgeGateModal session={session} confirmAge={confirmAge} setShowAgeGate={setShowAgeGate} />
      )}
    </main>
  );
}
