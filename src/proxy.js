import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import {
  cleanEnvValue,
  isSupabaseConfigured,
  normalizeSupabaseUrl,
} from "@/lib/supabase/config";

export async function proxy(request) {
  let response = NextResponse.next({ request });

  if (!isSupabaseConfigured()) {
    return response;
  }

  // Hanya jalankan refresh token jika browser memang membawa cookie sesi Supabase.
  const hasSupabaseCookie = request.cookies
    .getAll()
    .some((cookie) => cookie.name.startsWith("sb-"));
  if (!hasSupabaseCookie) {
    return response;
  }

  const supabaseUrl = normalizeSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const anonKey = cleanEnvValue(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  if (!supabaseUrl || !anonKey) {
    return response;
  }

  try {
    const supabase = createServerClient(supabaseUrl, anonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    });

    await supabase.auth.getUser();
  } catch {
    // Biarkan request tetap berjalan bila layanan auth sedang tidak terjangkau
  }

  return response;
}

export const config = {
  matcher: [
    "/checkout/:path*",
    "/cek-pesanan/:path*",
    "/akun/:path*",
    "/masuk/:path*",
    "/daftar/:path*",
    "/reset-sandi/:path*",
    "/admin/:path*",
    "/reseller/:path*",
  ],
};
