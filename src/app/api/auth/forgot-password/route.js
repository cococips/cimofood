import { NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/rate-limit";
import { requestCustomerPasswordReset } from "@/lib/store-repo";

export async function POST(request) {
  const limited = enforceRateLimit(request, {
    namespace: "customer-forgot-password",
    limit: 4,
    windowMs: 15 * 60 * 1000,
    message:
      "Terlalu banyak permintaan reset kata sandi. Tunggu beberapa menit lalu coba lagi.",
  });
  if (limited) return limited;

  try {
    const body = await request.json();
    await requestCustomerPasswordReset(body?.email);
    return NextResponse.json({
      ok: true,
      message:
        "Jika alamat email terdaftar, tautan reset kata sandi sudah dikirim. Periksa kotak masuk atau folder spam.",
    });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Gagal mengirim tautan reset kata sandi." },
      { status: 400 }
    );
  }
}
