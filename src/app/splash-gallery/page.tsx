import type { Metadata } from "next";
import SplashGallery, { VARIANT_COUNT } from "@/components/SplashVariants";
import SplashCursorDot from "@/components/splash/SplashCursorDot";

export const metadata: Metadata = {
  title: "Splash Gallery",
  description: `${VARIANT_COUNT} animated splash screen designs and motion graphics - WYZ Design`,
};

export default function Page() {
  return (
    <>
      <SplashCursorDot />
      <SplashGallery />
    </>
  );
}
