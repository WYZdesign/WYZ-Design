import type { Metadata } from "next";
import VaultGate from "@/components/VaultGate";

export const metadata: Metadata = {
  title: "The Vault | WYZ Design",
  description: "Private 18+ collections.",
  robots: { index: false, follow: false },
};

export default function VaultPage() {
  return <VaultGate />;
}
