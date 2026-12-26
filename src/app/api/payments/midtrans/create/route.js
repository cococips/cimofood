import { NextResponse } from "next/server";
import { getMidtransConfig } from "@/lib/midtrans";
import { enforceRateLimit } from "@/lib/rate-limit";
import { cleanEnvValue } from "@/lib/supabase/config";
import {
  createMidtransPaymentSession,
  getAuthenticatedUser,
} from "@/lib/store-repo";

export async function POST(request) {
  if (!getMidtransConfig().configured) {
    return NextResponse.json(
      { error: "Pembayaran otomatis Midtrans belum diaktifkan. Gunakan QRIS resmi CimoFood." },
      { status: 503 }
    );
  }

  const limited = enforceRateLimit(request, {
    namespace: "midtrans-create",
    limit: 10,
    windowMs: 15 * 60 * 1000,
  });
  if (limited) return limited;

  try {
    const user = await getAuthenticatedUser();
    const body = await request.json();
    const configuredSiteUrl = cleanEnvValue(process.env.NEXT_PUBLIC_SITE_URL);
    const requestOrigin = configuredSiteUrl || new URL(request.url).origin;
    const session = await createMidtransPaymentSession({
      orderCode: body.orderCode,
      whatsapp: body.whatsapp,
      userId: user?.id || null,
      forceNew: Boolean(body.forceNew),
      originUrl: requestOrigin,
    });
    return NextResponse.json(session);
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Gagal membuat sesi pembayaran Midtrans." },
      { status: 400 }
    );
  }
}
