"use client";

import { FiCornerDownRight, FiChevronUp, FiChevronDown, FiEye, FiMessageSquare } from "@/components/icons/wyz-icons";
import { themeColor, themeOn, themeText, themeTint } from "@/lib/theme-colors";
import { FLAIRS } from "@/lib/data/community";
import type { Dispatch, SetStateAction } from "react";
import type { Thread, ReplyBox } from "./types";

export default function ThreadList({ visibleThreads, visibleThreadCount, setVisibleThreadCount, openThread, setOpenThread, voteThread, replyBox, setReplyBox, postReply }: {
  visibleThreads: Thread[];
  visibleThreadCount: number;
  setVisibleThreadCount: Dispatch<SetStateAction<number>>;
  openThread: number | null;
  setOpenThread: (v: number | null) => void;
  voteThread: (id: number, dir: "up" | "down") => void;
  replyBox: ReplyBox | null;
  setReplyBox: (v: ReplyBox | null) => void;
  postReply: (id: number) => void;
}) {
  return (
    <>
      {/* Thread list - 3-col grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleThreads.slice(0, visibleThreadCount).map((t) => {
          const isOpen = openThread === t.id;
          const flair = FLAIRS[t.category];
          return (
            <div
              key={t.id}
              className="bg-white dark:bg-[#252528] border border-[#E2E2E2] dark:border-[#333] overflow-hidden flex flex-col text-center"
            >
              {/* Vote bar */}
              <div className="flex items-center justify-center gap-2 px-4 py-3 bg-[#F7F7F7] dark:bg-[#1C1C1E] border-b border-[#E2E2E2] dark:border-[#333]">
                <button
                  onClick={() => voteThread(t.id, "up")}
                  aria-label={t.voted === "up" ? "Remove upvote" : "Upvote thread"}
                  className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded transition-colors ${
                    t.voted === "up"
                      ? "text-[#DF3131] bg-[#DF3131]/10"
                      : "text-[#666] hover:text-[#DF3131]"
                  }`}
                >
                  <FiChevronUp className="w-5 h-5" />
                </button>
                <span
                  className={`text-[14px] font-bold ${
                    t.voted === "up"
                      ? "text-[#DF3131]"
                      : t.voted === "down"
                        ? "text-[#C9A227]"
                        : "text-[#333] dark:text-[#e0e0e0]"
                  }`}
                >
                  {t.likes}
                </span>
                <button
                  onClick={() => voteThread(t.id, "down")}
                  aria-label={t.voted === "down" ? "Remove downvote" : "Downvote thread"}
                  className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded transition-colors ${
                    t.voted === "down"
                      ? "text-[#C9A227] bg-[#C9A227]/10"
                      : "text-[#666] hover:text-[#C9A227]"
                  }`}
                >
                  <FiChevronDown className="w-5 h-5" />
                </button>
                <span className="flex items-center gap-1.5 text-[12px] text-[#666] dark:text-[#b0b0b0]">
                  <FiEye className="w-3.5 h-3.5" /> {t.views}
                </span>
              </div>

              {/* Content */}
              <div className="p-5 flex-1 flex flex-col items-center text-center">
                <div className="flex items-center justify-center gap-2 mb-2 flex-wrap text-center">
                  {flair && (
                    <span
                      className="text-[11px] font-bold tracking-[0.1em] uppercase px-2 py-0.5 rounded mb-2"
                      style={{ backgroundColor: themeTint(flair.color, 10), color: themeText(flair.color) }}
                    >
                      {flair.label}
                    </span>
                  )}
                  <span className="text-[12px] text-[#666] dark:text-[#b0b0b0] text-center">
                    @{t.author} · {t.time}
                  </span>
                </div>
                <button
                  onClick={() => setOpenThread(isOpen ? null : t.id)}
                  className="text-center w-full"
                >
                  <p className="font-heading font-bold text-[15px] tracking-[0.03em] text-[#333] dark:text-[#e0e0e0] hover:text-[#DF3131] transition-colors line-clamp-2 mb-2 text-center">
                    {t.title}
                  </p>
                </button>
                <p className="text-[14px] text-[#666] dark:text-[#b0b0b0] leading-relaxed mt-2 line-clamp-3 text-center">
                  {t.body}
                </p>
                <div className="flex items-center justify-center gap-4 mt-3 text-[13px] text-[#666] dark:text-[#b0b0b0]">
                  <button
                    onClick={() => setOpenThread(isOpen ? null : t.id)}
                    className="flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-2 hover:text-[#DF3131] transition-colors text-center"
                  >
                    <FiMessageSquare className="w-4 h-4" /> {t.replies.length}
                  </button>
                </div>
              </div>

              {/* Expanded thread with replies */}
              {isOpen && (
                <div className="border-t border-[#E2E2E2] dark:border-[#333] bg-[#F7F7F7] dark:bg-[#1C1C1E] p-5 text-center">
                  <div className="space-y-3 mb-4 text-center">
                    {t.replies.length === 0 && (
                      <p className="text-[14px] text-[#666] dark:text-[#b0b0b0] italic text-center">
                        No replies yet, be the first.
                      </p>
                    )}
                    {t.replies.map((r, i) => (
                      <div key={i} className="flex flex-col items-center justify-center gap-2 text-center">
                        <div
                          className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-white text-[12px] font-bold"
                          style={{ backgroundColor: themeColor(r.avatar), color: r.avatar === "#C9A227" ? "#1C1408" : themeOn(r.avatar, "") || undefined }}
                        >
                          {r.author.slice(0, 1).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0 text-center">
                          <p className="text-[13px] text-[#666] dark:text-[#b0b0b0] text-center">
                            @{r.author} · {r.time}
                          </p>
                          <p className="text-[15px] text-[#333] dark:text-[#e0e0e0] leading-relaxed text-center">
                            {r.body}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                  {replyBox && replyBox.id === t.id ? (
                    <div className="flex items-center justify-center gap-2">
                      <input
                        autoFocus
                        value={replyBox.text}
                        onChange={(e) => setReplyBox({ id: t.id, text: e.target.value })}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            postReply(t.id);
                          }
                        }}
                        placeholder="Write a reply..."
                        aria-label="Write a reply"
                        className="flex-1 px-4 py-3 bg-white dark:bg-[#252528] border border-[#E2E2E2] dark:border-[#333] text-[#333] dark:text-[#e0e0e0] text-[15px] text-center outline-none focus:border-[#DF3131]"
                      />
                      <button
                        onClick={() => postReply(t.id)}
                        className="px-6 py-3 bg-[#DF3131] text-white font-heading font-bold tracking-[0.08em] uppercase text-[13px] text-center"
                      >
                        Send
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setReplyBox({ id: t.id, text: "" })}
                      className="flex items-center justify-center gap-1.5 mx-auto text-[14px] text-[#666] dark:text-[#b0b0b0] hover:text-[#DF3131] transition-colors text-center"
                    >
                      <FiCornerDownRight className="w-4 h-4" /> Reply
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
      {visibleThreadCount < visibleThreads.length && (
        <div className="text-center mt-8">
          <button
            onClick={() => setVisibleThreadCount(prev => prev + 3)}
            className="px-6 py-3 bg-[#DF3131] text-white text-[13px] font-bold tracking-[0.08em] uppercase rounded-lg hover:bg-[#B82020] transition-all"
          >
            LOAD MORE
          </button>
        </div>
      )}
    </>
  );
}
