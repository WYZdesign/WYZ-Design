import type { Metadata } from "next";
import VaultAccess from "@/components/VaultAccess";

export const metadata: Metadata = {
  title: "Private Access | WYZ Design",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function VaultAccessPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <VaultAccess token={token} />;
}
