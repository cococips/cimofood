export const MAX_UPLOAD_IMAGE_BYTES = 2 * 1024 * 1024;

const MIME_TO_EXT = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function detectImageTypeFromMagicBytes(buf) {
  if (!buf || buf.byteLength < 12) return null;

  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { mimeType: "image/jpeg", ext: "jpg" };
  }

  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return { mimeType: "image/png", ext: "png" };
  }

  if (
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
  ) {
    return { mimeType: "image/webp", ext: "webp" };
  }

  return null;
}

/**
 * Validates an uploaded image buffer by MIME header, binary magic bytes, and 2 MB size cap.
 */
export function validateImageUpload({ fileBuffer, mimeType }) {
  const declaredMime = String(mimeType || "").toLowerCase();
  const declaredExt = MIME_TO_EXT[declaredMime];
  if (!declaredExt) {
    throw new Error("Format gambar harus JPG, PNG, atau WebP.");
  }
  if (!fileBuffer || fileBuffer.byteLength === 0) {
    throw new Error("File gambar kosong atau tidak terbaca.");
  }
  if (fileBuffer.byteLength > MAX_UPLOAD_IMAGE_BYTES) {
    throw new Error("Ukuran gambar maksimal 2 MB.");
  }
  const detected = detectImageTypeFromMagicBytes(fileBuffer);
  if (!detected) {
    throw new Error(
      "Isi file tidak cocok dengan format gambar JPG, PNG, atau WebP yang valid."
    );
  }
  return {
    ext: detected.ext,
    mimeType: detected.mimeType,
    toDataUrl() {
      return `data:${detected.mimeType};base64,${fileBuffer.toString("base64")}`;
    },
  };
}

/**
 * Extracts and validates the first non-empty image file from multipart FormData.
 */
export async function readImageFromFormData(
  formData,
  fieldNames,
  missingMessage = "Pilih file gambar terlebih dahulu."
) {
  let file = null;
  for (const field of fieldNames) {
    const candidate = formData.get(field);
    if (candidate && typeof candidate !== "string") {
      file = candidate;
      break;
    }
  }

  if (!file) {
    throw new Error(missingMessage);
  }

  const arrayBuffer = await file.arrayBuffer();
  return {
    fileBuffer: Buffer.from(arrayBuffer),
    fileName: file.name || "upload.jpg",
    mimeType: file.type,
  };
}

/**
 * Extracts the bucket object key from either a raw key or a Supabase public storage URL.
 */
export function extractStorageObjectPath(bucket, value) {
  if (!value || typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.startsWith("data:") || trimmed.startsWith("/")) {
    return null;
  }
  if (/^https?:\/\//i.test(trimmed)) {
    const marker = `/storage/v1/object/public/${bucket}/`;
    const idx = trimmed.indexOf(marker);
    if (idx === -1) return null;
    const rawPath = trimmed.slice(idx + marker.length).split("?")[0];
    return rawPath ? decodeURIComponent(rawPath) : null;
  }
  return trimmed;
}

/**
 * Removes an obsolete Supabase Storage object without failing the primary workflow.
 */
export async function removeStorageObjectQuietly(admin, bucket, value) {
  const objectPath = extractStorageObjectPath(bucket, value);
  if (!objectPath) return;
  try {
    await admin.storage.from(bucket).remove([objectPath]);
  } catch {
    // Abaikan kegagalan hapus berkas lama agar alur utama tidak terganggu
  }
}

/**
 * Uploads an image buffer to Supabase Storage and optionally returns its public URL.
 */
export async function uploadImageToBucket(
  admin,
  { bucket, objectPath, fileBuffer, mimeType, isPublic = false }
) {
  const { error: uploadErr } = await admin.storage
    .from(bucket)
    .upload(objectPath, fileBuffer, {
      contentType: mimeType,
      upsert: true,
    });

  if (uploadErr) {
    throw new Error(uploadErr.message);
  }

  if (!isPublic) {
    return { objectPath, publicUrl: null };
  }

  const { data } = admin.storage.from(bucket).getPublicUrl(objectPath);
  return { objectPath, publicUrl: data?.publicUrl || null };
}

/**
 * Generates short-lived signed URLs for private payment and packing proof media for one order.
 */
export async function resolveOrderMediaUrls(admin, order, expiresInSeconds = 3600) {
  if (!order) {
    return { payment_proof_signed_url: null, packing_proof_signed_url: null };
  }

  if (!admin) {
    return {
      payment_proof_signed_url: order.payment_proof_url || null,
      packing_proof_signed_url: order.packing_proof_url || null,
    };
  }

  const [resolved] = await resolveOrdersMediaUrlsBatch(
    admin,
    [order],
    expiresInSeconds
  );
  return (
    resolved || {
      payment_proof_signed_url: null,
      packing_proof_signed_url: null,
    }
  );
}

/**
 * Generates signed URLs for many orders in a single Supabase Storage batch call to avoid N+1 requests.
 */
export async function resolveOrdersMediaUrlsBatch(
  admin,
  orders = [],
  expiresInSeconds = 3600
) {
  if (!Array.isArray(orders) || orders.length === 0) return [];

  if (!admin) {
    return orders.map((order) => ({
      payment_proof_signed_url: order?.payment_proof_url || null,
      packing_proof_signed_url: order?.packing_proof_url || null,
    }));
  }

  const uniquePaths = new Set();
  const parsedPairs = orders.map((order) => {
    const payPath = extractStorageObjectPath(
      "payment-proofs",
      order?.payment_proof_url
    );
    const packPath = extractStorageObjectPath(
      "payment-proofs",
      order?.packing_proof_url
    );
    if (payPath) uniquePaths.add(payPath);
    if (packPath) uniquePaths.add(packPath);
    return { order, payPath, packPath };
  });

  const signedMap = new Map();
  const pathList = Array.from(uniquePaths);
  if (pathList.length > 0) {
    const { data, error } = await admin.storage
      .from("payment-proofs")
      .createSignedUrls(pathList, expiresInSeconds);

    if (!error && Array.isArray(data)) {
      for (const entry of data) {
        if (entry?.path && entry?.signedUrl) {
          signedMap.set(entry.path, entry.signedUrl);
        }
      }
    }
  }

  return parsedPairs.map(({ order, payPath, packPath }) => ({
    payment_proof_signed_url: payPath
      ? signedMap.get(payPath) || null
      : order?.payment_proof_url || null,
    packing_proof_signed_url: packPath
      ? signedMap.get(packPath) || null
      : order?.packing_proof_url || null,
  }));
}
