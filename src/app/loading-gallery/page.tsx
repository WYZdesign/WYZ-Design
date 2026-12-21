import type { Metadata } from "next";
import LoaderGallery, { LOADER_COUNT } from "@/components/splash/LoadingScreens";

export const metadata: Metadata = {
  title: "Loading Screen Preview",
  description: `${LOADER_COUNT} loading screen designs used on the homepage - WYZ Design`,
};

export default function Page() {
  return <LoaderGallery />;
}
