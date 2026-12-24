import { NextResponse } from "next/server";
import { getServiceClient } from "@/lib/supabase";
import { logger } from "@/lib/logger";

export const dynamic = "force-dynamic";

/**
 * Public: active vault drops for /vault (after age verification in the UI).
 * Never returns delivery_url; the delivery link is only revealed through a
 * confirmed request token on /vault/access/<token>.
 */
export async function GET() {
  try {
    const supabase = getServiceClient();
    const { data, error } = await supabase
      .from("vault_drops")
      .select("id,title,description,price_cents,payment_note,status,created_at")
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) {
      const hint = error.code === "PGRST205" || /Could not find the table/i.test(error.message || "")
        ? "Vault tables are not set up yet. Run supabase/migrations/0006_vault_gate.sql."
        : error.message;
      return NextResponse.json({ drops: [], error: hint }, { status: 500 });
    }
    return NextResponse.json({ drops: data || [] }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } });
  } catch (e) {
    logger.error("vault:drops", e);
    return NextResponse.json({ drops: [] }, { status: 500 });
  }
}
