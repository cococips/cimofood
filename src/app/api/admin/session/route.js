import { NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/rate-limit";
import { signInAdmin, signOutAdmin } from "@/lib/store-repo";

export async function POST(request) {
  const limited = enforceRateLimit(request, {
    namespace: "admin-login",
    limit: 8,
    windowMs: 15 * 60 * 1000,
    message: "Terlalu banyak percobaan login admin. Tunggu beberapa menit lalu coba lagi.",
  });
  if (limited) return limited;

  try {
    const body = await request.json();
    const session = await signInAdmin(body);
    return NextResponse.json({ session });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Gagal masuk ke dasbor admin." },
      { status: 401 }
    );
  }
}

export async function DELETE() {
  await signOutAdmin();
  return NextResponse.json({ ok: true });
}
