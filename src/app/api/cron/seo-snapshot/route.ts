import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// Lazy init: preview builds (e.g. Dependabot) don't have production env vars,
// and a module-level createClient() throws during "collect page data".
function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

async function runSEOCheck(url: string, siteUrl: string) {
  try {
    const response = await fetch(`${siteUrl}/api/analytics`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "seo_check", url }),
    });
    return response.json();
  } catch (error) {
    return { error: String(error) };
  }
}

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabase();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.wyzdesign.com";

  try {
    // Get all public pages from sitemap or known routes
    const pages = [
      "/",
      "/about",
      "/services",
      "/photography",
      "/designs",
      "/booking",
      "/contact",
      "/blog",
      "/loyalty",
      "/merch",
      "/tray",
      "/tray/book",
      "/tray/press",
      "/tray/resume",
      "/tray/card",
      "/legal/privacy",
      "/legal/terms",
      "/legal/refund",
      "/legal/shipping",
      "/legal/copyright",
    ];

    const results = [];
    for (const page of pages) {
      const url = `${siteUrl}${page}`;
      const result = await runSEOCheck(url, siteUrl);
      results.push({ page, url, ...result });
      // Small delay to avoid rate limiting
      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    // Store summary in Supabase
    const { data, error } = await supabase
      .from("seo_snapshots")
      .insert({
        checked_at: new Date().toISOString(),
        pages_checked: pages.length,
        results,
        summary: {
          passed: results.filter((r) => r.passed).length,
          failed: results.filter((r) => !r.passed && !r.error).length,
          errors: results.filter((r) => r.error).length,
        },
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, snapshotId: data.id, results });
  } catch (error) {
    console.error("SEO snapshot cron failed:", error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}