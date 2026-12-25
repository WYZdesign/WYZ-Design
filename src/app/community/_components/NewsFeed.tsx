"use client";

import { FiMessageCircle, FiThumbsUp, FiImage, FiShare2, FiSend } from "@/components/icons/wyz-icons";
import { themeColor, themeOn } from "@/lib/theme-colors";
import type { Dispatch, SetStateAction } from "react";
import type { FeedPost } from "./types";

export default function NewsFeed({ feedPosts, toggleFeedLike, toggleFeedComments, setFeedPosts, postFeedComment }: {
  feedPosts: FeedPost[];
  toggleFeedLike: (id: number) => void;
  toggleFeedComments: (id: number) => void;
  setFeedPosts: Dispatch<SetStateAction<FeedPost[]>>;
  postFeedComment: (id: number) => void;
}) {
  return (
    <>
      {/* News Feed - 3-col grid */}
      <div className="mb-12">
        <h2 className="font-heading font-bold text-[18px] tracking-[0.08em] text-[#333] dark:text-[#e0e0e0] text-center mb-4">NEWS FEED</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {feedPosts.map((post) => (
            <div
              key={post.id}
              className="bg-white dark:bg-[#252528] border border-[#E2E2E2] dark:border-[#333] hover:border-[#DF3131] transition-all flex flex-col text-center"
            >
              {/* Post header */}
              <div className="p-5 pb-0 text-center">
                <div className="flex flex-col items-center justify-center gap-2 mb-3 text-center">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white text-[14px] font-heading font-bold shrink-0"
                    style={{ backgroundColor: themeColor(post.avatar), color: post.avatar === "#C9A227" ? "#1C1408" : themeOn(post.avatar, "") || undefined }}
                  >
                    {post.author.slice(0, 1).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0 text-center">
                    <div className="flex items-center justify-center gap-2 flex-wrap text-center">
                      <p className="font-heading font-bold text-[14px] tracking-[0.03em] text-[#333] dark:text-[#e0e0e0] truncate mb-2 text-center">
                        {post.author}
                      </p>
                      {post.type === "announcement" && (
                        <span className="text-[11px] font-bold tracking-[0.1em] uppercase px-1.5 py-0.5 bg-[#DF3131]/10 text-[#B82020] shrink-0 mb-2">
                          Official
                        </span>
                      )}
                    </div>
                    <p className="text-[12px] text-[#666] dark:text-[#b0b0b0] text-center">
                      {post.handle} · {post.time}
                    </p>
                  </div>
                </div>
              </div>

              {/* Post body */}
              <div className="px-5 pb-4 flex-1 text-center">
                <p className="text-[15px] text-[#333] dark:text-[#e0e0e0] leading-relaxed line-clamp-4 text-center">{post.body}</p>
              </div>

              {/* Image attachment placeholder */}
              {post.hasImage && (
                <div className="mx-5 mb-4 bg-[#F7F7F7] dark:bg-[#1C1C1E] border border-dashed border-[#CCCCCC] dark:border-[#444] rounded-lg p-6 flex flex-col items-center justify-center gap-2">
                  <FiImage className="w-8 h-8 text-[#666] dark:text-[#666]" />
                  <p className="text-[13px] text-[#666] dark:text-[#666] font-medium">Photo attached</p>
                </div>
              )}

              {/* Action bar */}
              <div className="px-5 py-3 border-t border-[#E2E2E2] dark:border-[#333] flex items-center justify-center gap-1">
                <button
                  onClick={() => toggleFeedLike(post.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded text-[13px] font-medium transition-colors ${
                    post.liked
                      ? "text-[#DF3131] bg-[#DF3131]/10"
                      : "text-[#666] dark:text-[#b0b0b0] hover:text-[#DF3131] hover:bg-[#DF3131]/5"
                  }`}
                >
                  <FiThumbsUp className="w-4 h-4" /> {post.likes}
                </button>
                <button
                  onClick={() => toggleFeedComments(post.id)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded text-[13px] font-medium text-[#666] dark:text-[#b0b0b0] hover:text-[#DF3131] hover:bg-[#DF3131]/5 transition-colors"
                >
                  <FiMessageCircle className="w-4 h-4" /> {post.comments}
                </button>
                <button className="flex items-center gap-1.5 px-3 py-2 rounded text-[13px] font-medium text-[#666] dark:text-[#b0b0b0] hover:text-[#DF3131] hover:bg-[#DF3131]/5 transition-colors">
                  <FiShare2 className="w-4 h-4" /> {post.shares}
                </button>
              </div>

              {/* Comment section */}
              {post.showComments && (
                <div className="border-t border-[#E2E2E2] dark:border-[#333] bg-[#F7F7F7] dark:bg-[#1C1C1E] p-5">
                  {post.commentList.length > 0 && (
                    <div className="space-y-3 mb-4 text-center">
                      {post.commentList.map((c, i) => (
                        <div key={i} className="flex flex-col items-center justify-center gap-2 text-center">
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-white text-[12px] font-bold"
                            style={{ backgroundColor: themeColor(c.avatar), color: c.avatar === "#C9A227" ? "#1C1408" : themeOn(c.avatar, "") || undefined }}
                          >
                            {c.author.slice(0, 1).toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0 text-center">
                            <p className="text-[13px] text-[#666] dark:text-[#b0b0b0] text-center">
                              @{c.author} · {c.time}
                            </p>
                            <p className="text-[15px] text-[#333] dark:text-[#e0e0e0] leading-relaxed text-center">
                              {c.body}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-[#333] flex items-center justify-center shrink-0 text-white text-[12px] font-bold">
                      Y
                    </div>
                    <input
                      value={post.commentText}
                      onChange={(e) =>
                        setFeedPosts((prev) =>
                          prev.map((p) =>
                            p.id === post.id ? { ...p, commentText: e.target.value } : p
                          )
                        )
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          postFeedComment(post.id);
                        }
                      }}
                      placeholder="Write a comment..."
                      aria-label="Write a comment"
                      className="flex-1 px-4 py-2.5 bg-white dark:bg-[#252528] border border-[#E2E2E2] dark:border-[#333] text-[#333] dark:text-[#e0e0e0] text-[14px] text-center outline-none focus:border-[#DF3131] rounded-full"
                    />
                    <button
                      onClick={() => postFeedComment(post.id)}
                      className="p-2.5 bg-[#DF3131] text-white rounded-full hover:bg-[#B82020] transition-colors"
                    >
                      <FiSend className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
