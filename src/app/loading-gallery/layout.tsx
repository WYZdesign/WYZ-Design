import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Loading Screen Preview",
  robots: { index: false, follow: false },
};

export default function LoadingGalleryLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
