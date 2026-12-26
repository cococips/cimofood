# CimoFood

Website etalase dan pemesanan digital resmi untuk produk keripik **UMKM Cimoring** (produksi mandiri sejak 2017, berizin PIRT dan bersertifikat Halal). Dikembangkan oleh Kelompok 2 Teknik Informatika, Universitas Muhammadiyah Purwokerto (2026).

## Fitur Utama
- **Beranda (`/`)**: Kisah UMKM Cimoring, etalase varian rasa dengan sisa stok real-time, visualisasi SOP kemasan aman 4 lapis, dan panduan alur pemesanan.
- **Katalog (`/katalog`)**: Filter kategori (varian rasa & hampers), pencarian cepat, pilihan ukuran kemasan (`200 g`, `250 g`, `500 g`, `Bal 2 kg`, bundling hampers), dan keranjang belanja.
- **Akun & Checkout (`/masuk`, `/daftar`, `/akun`, `/checkout`)**: Pengisian otomatis data penerima & alamat, penguncian stok atomik, COD Purwokerto (Tunai atau QRIS) serta Luar Kota via Shopee (konfirmasi ongkir admin lalu QRIS 24 jam).
- **Cek Pesanan (`/cek-pesanan`)**: Pelacakan progres 5 tahap, unggah bukti bayar QRIS, foto dokumentasi packing 4 lapis, nomor resi, dan konfirmasi penerimaan.
- **Dasbor Pengelola (`/admin`)**: Antrean pesanan per tahap (termasuk Input Ongkir, Cek Bukti Bayar, Perlu Dikemas dengan syarat wajib foto packing), manajemen produk/ukuran/stok, rekap omzet/setoran/ujrah, Export CSV, dan pengaturan toko.

## Tech Stack
- **Framework**: Next.js 16 (App Router, JavaScript, `src/proxy.js`)
- **Styling & Motion**: Tailwind CSS v4, `motion`, `@formkit/auto-animate`, `sonner`
- **Backend & Storage**: Supabase (PostgreSQL + RLS, Auth, Storage)
- **Hosting**: Netlify (`@netlify/plugin-nextjs`, Node.js 22)

## Menjalankan Secara Lokal
1. Salin `.env.example` menjadi `.env` dan isi kredensial Supabase serta `ADMIN_EMAILS`.
2. Ikuti panduan penyiapan database di [SUPABASE_SETUP.md](./SUPABASE_SETUP.md).
3. Jalankan perintah berikut:

```bash
npm install
npm run dev
```

Buka `http://localhost:3000` di browser.

## Perintah Validasi
```bash
npm run lint
npm run build
```
