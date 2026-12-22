import { NextRequest, NextResponse } from "next/server";
import { getServiceClient } from "@/lib/supabase";
import { logger } from "@/lib/logger";
import { isValidVaultToken } from "@/lib/vault";

export const dynamic = "force-dynamic";

/**
 * Public: resolve a confirmed vault access token to its off-domain delivery
 * link. Unknown/invalid tokens and pending/declined requests never reveal a
 * link.
 */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!isValidVaultToken(token)) {
    return NextResponse.json({ error: "Access link not found." }, { status: 404 });
  }
  try {
    const supabase = getServiceClient();
    const { data: reqRow, error } = await supabase
      .from("vault_requests")
      .select("status,drop_id")
      .eq("access_token", token)
      .single();
    if (error || !reqRow) return NextResponse.json({ error: "Access link not found." }, { status: 404 });
    if (reqRow.status === "pending") {
      return NextResponse.json({ error: "Payment has not been confirmed yet. We'll email you when it is." }, { status: 403 });
    }
    if (reqRow.status !== "confirmed" && reqRow.status !== "fulfilled") {
      return NextResponse.json({ error: "This access link is not active." }, { status: 403 });
    }
    const { data: drop, error: dropErr } = await supabase
      .from("vault_drops")
      .select("title,description,price_cents,delivery_url,status")
      .eq("id", reqRow.drop_id)
      .single();
    if (dropErr || !drop || drop.status === "draft" || !drop.delivery_url) {
      return NextResponse.json({ error: "This drop is not available right now. Contact us and we'll sort it." }, { status: 404 });
    }
    return NextResponse.json({
      drop: {
        title: drop.title,
        description: drop.description,
        price_cents: drop.price_cents,
        delivery_url: drop.delivery_url,
      },
      status: reqRow.status,
    });
  } catch (e) {
    logger.error("vault:access", e);
    return NextResponse.json({ error: "Could not open this access link." }, { status: 500 });
  }
}
