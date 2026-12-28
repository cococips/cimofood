import { NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/rate-limit";
import { completeCustomerPasswordReset } from "@/lib/store-repo";

export async function POST(request) {
  const limited = enforceRateLimit(request, {
    namespace: "customer-reset-password",
    limit: 6,
    windowMs: 15 * 60 * 1000,
    message: "Terlalu banyak percobaan reset kata sandi. Coba lagi nanti.",
  });
  if (limited) return limited;

  try {
    const body = await request.json();
    await completeCustomerPasswordReset({ newPassword: body?.newPassword });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Gagal memperbarui kata sandi." },
      { status: 400 }
    );
  }
}
