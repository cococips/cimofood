import { NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/rate-limit";
import { cancelOrderByBuyer, getAuthenticatedUser } from "@/lib/store-repo";

export async function POST(request) {
  const limited = enforceRateLimit(request, {
    namespace: "order-cancel",
    limit: 10,
    windowMs: 15 * 60 * 1000,
    message: "Terlalu banyak permintaan pembatalan. Coba lagi nanti.",
  });
  if (limited) return limited;

  try {
    const user = await getAuthenticatedUser();
    const body = await request.json();
    const { order } = await cancelOrderByBuyer({
      orderCode: body.orderCode,
      whatsapp: body.whatsapp,
      userId: user?.id || null,
    });
    return NextResponse.json({ order });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Gagal membatalkan pesanan." },
      { status: 400 }
    );
  }
}
