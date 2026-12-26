import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { CartProvider } from "@/components/CartProvider";
import { ThemeSync } from "@/components/ThemeToggle";
import { AppToaster } from "@/components/AppToaster";
import { getSiteUrl } from "@/lib/site-url";

const fraunces = Fraunces({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-fraunces",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jakarta",
});

const siteUrl = getSiteUrl();

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: "CimoFood | Reseller Resmi UMKM Cimoring",
  description:
    "Camilan keripik Cimoring asli berizin PIRT dan Halal sejak 2017. Pesan langsung dari produsen dengan kemasan aman 4 lapis.",
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "CimoFood",
    title: "CimoFood | Keripik Cimoring Asli Sejak 2017",
    description:
      "Pesan keripik Cimoring berizin PIRT dan Halal langsung dari rumah produksi dengan kemasan aman 4 lapis. COD Purwokerto & kirim luar kota via Shopee.",
    images: [
      {
        url: "/images/hero-cimoring.jpg",
        width: 1200,
        height: 896,
        alt: "Keripik Cimoring asli dalam kemasan standing pouch CimoFood",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "CimoFood | Keripik Cimoring Asli Sejak 2017",
    description:
      "Camilan keripik Cimoring asli berizin PIRT & Halal dengan kemasan aman 4 lapis.",
    images: ["/images/hero-cimoring.jpg"],
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${fraunces.variable} ${jakarta.variable} antialiased`}
    >
      <body className="min-h-dvh flex flex-col bg-canvas text-ink font-sans">
        <ThemeSync />
        <a href="#main-content" className="skip-link">
          Langsung ke konten utama
        </a>
        <AuthProvider>
          <CartProvider>{children}</CartProvider>
        </AuthProvider>
        <AppToaster />
      </body>
    </html>
  );
}
