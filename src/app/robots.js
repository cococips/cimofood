import { getSiteUrl } from "@/lib/site-url";

export default function robots() {
  const siteUrl = getSiteUrl();
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/katalog"],
        disallow: [
          "/admin",
          "/admin/",
          "/akun",
          "/checkout",
          "/cek-pesanan",
          "/masuk",
          "/daftar",
          "/reset-sandi",
          "/auth/",
          "/api/",
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
