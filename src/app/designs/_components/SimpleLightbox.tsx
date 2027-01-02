"use client";
import { useCallback, useEffect } from "react";
import Image from "next/image";
import { CloseIcon } from "@/components/icons";
import { useModalA11y } from "@/hooks/useModalA11y";

export default function SimpleLightbox({ src, alt, onClose }: { src: string; alt?: string; onClose: () => void }) {
 useModalA11y(onClose);
 const hk = useCallback((e: KeyboardEvent) => { if (e.key === "Escape") onClose(); }, [onClose]);
 useEffect(() => {
 document.addEventListener("keydown", hk);
 document.body.style.overflow = "hidden";
 return () => { document.removeEventListener("keydown", hk); document.body.style.overflow = ""; };
 }, [hk]);
  return (
  <div className="fixed inset-0 z-[200] bg-black flex items-center justify-center cursor-pointer" onClick={onClose} style={{ animation: "wzFadeIn 0.2s ease-out both" }} role="dialog" aria-modal="true" aria-label="Design preview">
  <button type="button" onClick={(e) => { e.stopPropagation(); onClose(); }} aria-label="Close preview" className="absolute top-4 right-4 sm:top-6 sm:right-6 z-[220] text-white/45 hover:text-white transition-colors w-11 h-11 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-white/10"><CloseIcon className="w-4 h-4" /></button>
   <Image src={src} alt={alt || "Design preview"} width={1200} height={800} className="max-w-[92vw] max-h-[92vh] object-contain" onClick={(e) => e.stopPropagation()} loading="lazy" style={{ animation: "wzScaleIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) both" }} />
  </div>
 );
}
