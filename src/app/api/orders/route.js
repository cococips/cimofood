import { NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/rate-limit";
import { createOrder, getAuthenticatedUser } from "@/lib/store-repo";

export async function POST(request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { error: "Silakan masuk atau daftar akun terlebih dahulu sebelum membuat pesanan." },
        { status: 401 }
      );
    }

    const limited = enforceRateLimit(request, {
      namespace: "order-create",
      suffix: user.id,
      limit: 6,
      windowMs: 15 * 60 * 1000,
      message: "Terlalu banyak percobaan pembuatan pesanan dalam waktu singkat. Coba lagi beberapa menit lagi.",
    });
    if (limited) return limited;

    const body = await request.json();
    const { order, settings } = await createOrder(body, { userId: user.id });
    return NextResponse.json(
      {
        order,
        paymentInfo: {
          bank_info: settings.bank_info,
          qris_image_url: settings.qris_image_url,
          admin_whatsapp: settings.admin_whatsapp,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Gagal membuat pesanan." },
      { status: 400 }
    );
  }
}
