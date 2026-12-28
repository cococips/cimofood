import { NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/rate-limit";
import { getAuthenticatedUser, updateCustomerProfile } from "@/lib/store-repo";

export async function PATCH(request) {
  const limited = enforceRateLimit(request, {
    namespace: "customer-profile",
    limit: 15,
    windowMs: 15 * 60 * 1000,
    message: "Terlalu banyak pembaruan profil dalam waktu singkat. Coba lagi nanti.",
  });
  if (limited) return limited;

  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { error: "Silakan masuk terlebih dahulu untuk mengubah profil." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const result = await updateCustomerProfile(user.id, {
      fullName: body.fullName,
      whatsapp: body.whatsapp,
      defaultAddress: body.defaultAddress,
    });
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err.message || "Gagal memperbarui profil." },
      { status: 400 }
    );
  }
}
