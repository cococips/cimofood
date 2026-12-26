import { NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/rate-limit";
import { signInCustomer } from "@/lib/store-repo";

export async function POST(request) {
  const limited = enforceRateLimit(request, {
    namespace: "customer-login",
    limit: 12,
    windowMs: 15 * 60 * 1000,
    message: "Terlalu banyak percobaan masuk. Tunggu beberapa menit lalu coba lagi.",
  });
  if (limited) return limited;

  try {
    const body = await request.json();
    const result = await signInCustomer({
      email: body.email,
      password: body.password,
    });
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Email atau kata sandi salah." },
      { status: 401 }
    );
  }
}
