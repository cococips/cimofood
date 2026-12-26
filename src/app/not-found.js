import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";

export const metadata = {
  title: "Halaman Tidak Ditemukan | CimoFood",
};

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main
        id="main-content"
        className="flex flex-1 items-center justify-center px-4 py-16 sm:px-6"
      >
        <div className="w-full max-w-lg rounded-2xl border border-subtle bg-surface p-8 text-center space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-forest">
            404 · Halaman Tidak Ditemukan
          </p>
          <h1 className="font-display text-3xl font-bold text-ink">
            Tautan yang kamu cari tidak tersedia.
          </h1>
          <p className="text-sm leading-relaxed text-muted">
            Halaman mungkin sudah dipindahkan atau alamat tautan keliru. Kamu
            bisa kembali ke beranda atau langsung pilih varian Cimoring di
            katalog.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/katalog"
              className="min-h-11 inline-flex items-center justify-center rounded-full bg-chili px-6 text-sm font-semibold text-white hover:bg-chili-hover transition-colors"
            >
              Buka Katalog Cimoring
            </Link>
            <Link
              href="/"
              className="min-h-11 inline-flex items-center justify-center rounded-full border border-control bg-canvas px-5 text-sm font-semibold text-ink hover:bg-sand transition-colors"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
