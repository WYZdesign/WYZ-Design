"use client";

import { FiPlus, FiX } from "@/components/icons/wyz-icons";
import { motion, AnimatePresence } from "framer-motion";
import { CATEGORIES } from "@/lib/data/community";
import type { ComposerState } from "./types";

export default function ThreadComposer({ nsfwVerified, showComposer, setShowComposer, composer, setComposer, composerError, postThread }: {
  nsfwVerified: boolean;
  showComposer: boolean;
  setShowComposer: (v: boolean) => void;
  composer: ComposerState;
  setComposer: (v: ComposerState) => void;
  composerError: string;
  postThread: () => void;
}) {
  return (
    <>
      {/* Dynamic Composer - Slide Down */}
      <AnimatePresence>
        {showComposer && (
          <motion.div
            initial={{ opacity: 0, height: 0, y: -10 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={{ opacity: 0, height: 0, y: -10 }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            className="bg-white dark:bg-[#252528] border border-[#E2E2E2] dark:border-[#333] p-5 mb-6"
          >
            <div className="relative flex items-center justify-center gap-2 mb-3 text-center">
              <div className="flex items-center justify-center gap-2">
                <FiPlus className="w-4 h-4 text-[#DF3131]" />
                <p className="font-heading font-bold text-[14px] tracking-[0.06em] text-[#333] dark:text-[#e0e0e0] mb-2 text-center">START A THREAD</p>
              </div>
              <button
                onClick={() => setShowComposer(false)}
                className="absolute right-0 top-1/2 -translate-y-1/2 p-1 text-[#666] dark:text-[#b0b0b0] hover:text-[#DF3131] transition-colors"
                aria-label="Close composer"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>
            <select
              aria-label="Post category"
              value={composer.category}
              onChange={(e) => setComposer({ ...composer, category: e.target.value })}
              className="w-full mb-3 px-4 py-3 bg-[#F7F7F7] dark:bg-[#1C1C1E] border border-[#E2E2E2] dark:border-[#333] text-[#333] dark:text-[#e0e0e0] text-[15px] text-center outline-none focus:border-[#DF3131]"
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id} disabled={c.id === "nsfw" && !nsfwVerified}>
                  {c.label}{c.id === "nsfw" && !nsfwVerified ? " (verify age first)" : ""}
                </option>
              ))}
            </select>
            <input
              value={composer.title}
              onChange={(e) => setComposer({ ...composer, title: e.target.value })}
              placeholder="Thread title..."
              aria-label="Post title"
              className="w-full mb-3 px-4 py-3 bg-[#F7F7F7] dark:bg-[#1C1C1E] border border-[#E2E2E2] dark:border-[#333] text-[#333] dark:text-[#e0e0e0] text-[15px] text-center outline-none focus:border-[#DF3131] placeholder:text-[#757575]"
            />
            <textarea
              value={composer.body}
              onChange={(e) => setComposer({ ...composer, body: e.target.value })}
              placeholder="What's on your mind?"
              aria-label="Post content"
              rows={3}
              className="w-full mb-3 px-4 py-3 bg-[#F7F7F7] dark:bg-[#1C1C1E] border border-[#E2E2E2] dark:border-[#333] text-[#333] dark:text-[#e0e0e0] text-[15px] text-center outline-none focus:border-[#DF3131] resize-none placeholder:text-[#757575]"
            />
            <button
              onClick={postThread}
              className="w-full px-8 py-4 bg-[#333] dark:bg-[#e0e0e0] text-white dark:text-[#1C1C1E] font-heading font-bold tracking-[0.12em] uppercase text-[14px] hover:bg-[#DF3131] dark:hover:bg-[#DF3131] dark:hover:text-white transition-colors"
            >
              Post Thread
            </button>
            {composerError && <p className="text-[#DF3131] text-[13px] mt-2 text-center">{composerError}</p>}
          </motion.div>
        )}
      </AnimatePresence>

    </>
  );
}
