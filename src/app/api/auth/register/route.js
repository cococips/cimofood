import { NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/rate-limit";
import { registerCustomer } from "@/lib/store-repo";

export async function POST(request) {
  const limited = enforceRateLimit(request, {
    namespace: "customer-register",
    limit: 5,
    windowMs: 30 * 60 * 1000,
    message: "Terlalu banyak percobaan pendaftaran dari perangkat ini. Coba lagi nanti.",
  });
  if (limited) return limited;

  try {
    const body = await request.json();
    const result = await registerCustomer({
      fullName: body.fullName,
      email: body.email,
      whatsapp: body.whatsapp,
      password: body.password,
      defaultAddress: body.defaultAddress,
    });
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Gagal mendaftarkan akun baru." },
      { status: 400 }
    );
  }
}
