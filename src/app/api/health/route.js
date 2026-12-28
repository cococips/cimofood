import { NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/rate-limit";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabasePublicClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const limited = enforceRateLimit(request, {
    namespace: "health-check",
    limit: 30,
    windowMs: 10 * 60 * 1000,
    message: "Terlalu banyak permintaan pengecekan status server.",
  });
  if (limited) return limited;

  const timestamp = new Date().toISOString();

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { ok: true, database: "preview", timestamp },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const supabase = createSupabasePublicClient();
    const { error } = await supabase
      .from("site_settings")
      .select("id")
      .eq("id", 1)
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { ok: false, database: "error", timestamp },
        { status: 503, headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(
      { ok: true, database: "connected", timestamp },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { ok: false, database: "unreachable", timestamp },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
