import { NextResponse } from "next/server";
import { getMidtransConfig } from "@/lib/midtrans";
import { processMidtransWebhook } from "@/lib/store-repo";

export async function POST(request) {
  if (!getMidtransConfig().configured) {
    return NextResponse.json(
      { error: "Webhook Midtrans dinonaktifkan." },
      { status: 503 }
    );
  }

  try {
    const payload = await request.json();
    const result = await processMidtransWebhook(payload);
    return NextResponse.json(result);
  } catch (err) {
    const status = err?.statusCode === 403 ? 403 : 400;
    return NextResponse.json(
      { error: err.message || "Gagal memproses notifikasi Midtrans." },
      { status }
    );
  }
}
