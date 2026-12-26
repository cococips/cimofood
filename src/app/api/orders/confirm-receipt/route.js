import { NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/rate-limit";
import { confirmOrderReceipt, getAuthenticatedUser } from "@/lib/store-repo";

export async function POST(request) {
  const limited = enforceRateLimit(request, {
    namespace: "order-confirm",
    limit: 10,
    windowMs: 15 * 60 * 1000,
    message: "Terlalu banyak percobaan konfirmasi penerimaan. Coba lagi nanti.",
  });
  if (limited) return limited;

  try {
    const user = await getAuthenticatedUser();
    const body = await request.json();
    const { order } = await confirmOrderReceipt({
      orderCode: body.orderCode,
      whatsapp: body.whatsapp,
      userId: user?.id || null,
    });
    return NextResponse.json({ order });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Gagal mengonfirmasi penerimaan pesanan." },
      { status: 400 }
    );
  }
}
