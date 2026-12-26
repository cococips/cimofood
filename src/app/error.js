"use client";

import Link from "next/link";

export default function GlobalError({ reset }) {
  return (
    <main
      id="main-content"
      className="flex flex-1 items-center justify-center bg-canvas px-4 py-16 sm:px-6"
    >
      <div className="w-full max-w-lg rounded-2xl border border-subtle bg-surface p-8 text-center space-y-4">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-chili-hover">
          Gangguan Sementara
        </p>
        <h1 className="font-display text-3xl font-bold text-ink">
          Maaf, halaman gagal dimuat.
        </h1>
        <p className="text-sm leading-relaxed text-muted">
          Terjadi kendala saat mengambil data dari server toko. Coba muat ulang
          halaman beberapa saat lagi atau kembali ke beranda CimoFood.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="min-h-11 inline-flex items-center justify-center rounded-full bg-chili px-6 text-sm font-semibold text-white hover:bg-chili-hover transition-colors"
          >
            Coba Muat Ulang
          </button>
          <Link
            href="/"
            className="min-h-11 inline-flex items-center justify-center rounded-full border border-control bg-canvas px-5 text-sm font-semibold text-ink hover:bg-sand transition-colors"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </main>
  );
}
