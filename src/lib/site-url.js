import { cleanEnvValue, isRealEnvValue } from "./supabase/config";

const PLACEHOLDER_HOSTS = new Set(["cimofood.example.com", "example.com"]);

/**
 * Resolves the canonical public origin for metadataBase, OpenGraph, robots, and sitemap.
 */
export function getSiteUrl() {
  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.URL,
    process.env.DEPLOY_PRIME_URL,
  ];

  for (const raw of candidates) {
    const cleaned = cleanEnvValue(raw);
    if (!isRealEnvValue(cleaned)) continue;
    try {
      const parsed = new URL(cleaned);
      if (
        (parsed.protocol === "https:" || parsed.protocol === "http:") &&
        !PLACEHOLDER_HOSTS.has(parsed.hostname.toLowerCase())
      ) {
        return parsed.origin;
      }
    } catch {
      // Lewati URL yang tidak valid
    }
  }

  return "http://localhost:3000";
}
