"use client";

import { FiEye } from "@/components/icons/wyz-icons";
import type { Session } from "next-auth";

export default function AgeGateModal({ session, confirmAge, setShowAgeGate }: {
  session: Session | null;
  confirmAge: () => void;
  setShowAgeGate: (v: boolean) => void;
}) {
  return (
    <>
      <div className="fixed inset-0 z-[300] bg-black/80 flex items-center justify-center p-6" role="dialog" aria-modal="true" aria-label="Age verification">
        <div className="bg-white dark:bg-[#252528] border border-[#E2E2E2] dark:border-[#333] max-w-md w-full p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-[#9B59B6]/10 flex items-center justify-center mx-auto mb-6">
            <FiEye className="w-8 h-8 text-[#9B59B6]" />
          </div>
          <h2 className="font-heading font-black text-[1.5rem] text-[#333] dark:text-[#e0e0e0] tracking-[0.05em] mb-3">
            {session ? "AGE VERIFICATION" : "SIGN IN REQUIRED"}
          </h2>
          <p className="text-[15px] text-[#666] dark:text-[#b0b0b0] leading-relaxed mb-8">
            {session
              ? "The NSFW category contains adult-industry creative content. You must be 18 years or older to access this section."
              : "You need to sign in to access the NSFW category. Sign in with your account, then confirm you are 18 or older."}
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={confirmAge}
              className="flex-1 px-6 py-3 bg-[#9B59B6] text-white font-heading font-bold tracking-[0.1em] uppercase text-[13px] hover:bg-[#8E44AD] transition-colors"
            >
              {session ? "I am 18 or older" : "Sign in to continue"}
            </button>
            <button
              onClick={() => setShowAgeGate(false)}
              className="flex-1 px-6 py-3 bg-[#F7F7F7] dark:bg-[#1C1C1E] border border-[#E2E2E2] dark:border-[#333] text-[#666] dark:text-[#b0b0b0] font-heading font-bold tracking-[0.1em] uppercase text-[13px] hover:border-[#DF3131] transition-colors"
            >
              Go back
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
