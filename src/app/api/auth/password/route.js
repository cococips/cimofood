import { NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/rate-limit";
import { changeCustomerPassword } from "@/lib/store-repo";

export async function POST(request) {
  const limited = enforceRateLimit(request, {
    namespace: "customer-password",
    limit: 6,
    windowMs: 15 * 60 * 1000,
    message: "Terlalu banyak percobaan ubah kata sandi. Coba lagi nanti.",
  });
  if (limited) return limited;

  try {
    const body = await request.json();
    const result = await changeCustomerPassword({
      currentPassword: body.currentPassword,
      newPassword: body.newPassword,
    });
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Gagal memperbarui kata sandi." },
      { status: 400 }
    );
  }
}
