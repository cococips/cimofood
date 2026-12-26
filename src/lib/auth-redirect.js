/**
 * Ensures post-auth redirect paths stay strictly internal to prevent open redirects.
 */
export function sanitizeNextPath(rawNext, fallback = "/") {
  const value = String(rawNext || "").trim();
  if (!value || /[\x00-\x1f\x7f]/.test(value)) {
    return fallback;
  }
  if (!/^\/(?!\/|\\)/.test(value)) {
    return fallback;
  }
  if (value.startsWith("/masuk") || value.startsWith("/daftar")) {
    return fallback;
  }
  return value;
}
