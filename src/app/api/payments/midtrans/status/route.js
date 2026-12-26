import { NextResponse } from "next/server";
import { getMidtransConfig } from "@/lib/midtrans";
import { enforceRateLimit } from "@/lib/rate-limit";
import {
  getAuthenticatedUser,
  syncMidtransPaymentStatus,
} from "@/lib/store-repo";

export async function POST(request) {
  if (!getMidtransConfig().configured) {
    return NextResponse.json(
      { error: "Pembayaran otomatis Midtrans belum diaktifkan." },
      { status: 503 }
    );
  }

  const limited = enforceRateLimit(request, {
    namespace: "midtrans-status",
    limit: 15,
    windowMs: 15 * 60 * 1000,
  });
  if (limited) return limited;

  try {
    const user = await getAuthenticatedUser();
    const body = await request.json();
    const result = await syncMidtransPaymentStatus({
      orderCode: body.orderCode,
      whatsapp: body.whatsapp,
      userId: user?.id || null,
    });
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Gagal memeriksa status pembayaran Midtrans." },
      { status: 400 }
    );
  }
}
