import { redirect } from "next/navigation";

/**
 * Short alias for model-release links: /release/<token> → /sign/<token>.
 * All document types share the same signing page.
 */
export default async function ReleaseRedirect({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  redirect(`/sign/${encodeURIComponent(token)}`);
}
