import type { Metadata } from "next";
import { metadata as conceptsMetadata } from "./metadata";

export const metadata: Metadata = conceptsMetadata;

export default function MerchConceptsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
