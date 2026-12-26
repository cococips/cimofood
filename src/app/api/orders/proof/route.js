import { NextResponse } from "next/server";
import { readImageFromFormData } from "@/lib/media-storage";
import { enforceRateLimit } from "@/lib/rate-limit";
import { attachPaymentProof, getAuthenticatedUser } from "@/lib/store-repo";

export async function POST(request) {
  const limited = enforceRateLimit(request, {
    namespace: "order-proof",
    limit: 10,
    windowMs: 15 * 60 * 1000,
    message: "Terlalu banyak percobaan unggah bukti pembayaran. Coba lagi beberapa menit lagi.",
  });
  if (limited) return limited;

  try {
    const user = await getAuthenticatedUser();
    const formData = await request.formData();
    const orderCode = formData.get("orderCode");
    const whatsapp = formData.get("whatsapp");
    const { fileBuffer, mimeType } = await readImageFromFormData(
      formData,
      ["proof", "file"],
      "Pilih file gambar bukti pembayaran terlebih dahulu."
    );

    const { order } = await attachPaymentProof({
      orderCode,
      whatsapp,
      userId: user?.id || null,
      fileBuffer,
      mimeType,
    });

    return NextResponse.json({ order });
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Gagal mengunggah bukti pembayaran." },
      { status: 400 }
    );
  }
}
