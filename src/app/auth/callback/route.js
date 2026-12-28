import { NextResponse } from "next/server";
import { sanitizeNextPath } from "@/lib/auth-redirect";
import { getSiteUrl } from "@/lib/site-url";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const nextPath = sanitizeNextPath(searchParams.get("next"), "/akun");
  const baseUrl =
    process.env.NODE_ENV === "production" ? getSiteUrl() : origin;

  if (!code || !isSupabaseConfigured()) {
    return NextResponse.redirect(`${baseUrl}/reset-sandi?error=invalid`);
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      return NextResponse.redirect(`${baseUrl}/reset-sandi?error=expired`);
    }
    return NextResponse.redirect(`${baseUrl}${nextPath}`);
  } catch {
    return NextResponse.redirect(`${baseUrl}/reset-sandi?error=expired`);
  }
}
