# Panduan Penyiapan Database Supabase & Deployment CimoFood

Ikuti langkah berurutan ini saat menyiapkan proyek Supabase baru dan mempublikasikan CimoFood ke Netlify.

## 1. Buat Proyek Supabase
1. Buka dashboard [Supabase](https://supabase.com/dashboard) dan klik **New Project**.
2. Isi nama proyek (misalnya `cimofood-prod`), buat Database Password yang kuat, lalu pilih region **Southeast Asia (Singapore)**.
3. Tunggu 1 sampai 2 menit sampai proyek siap.

## 2. Jalankan Skema SQL, Izin Kolom, & Storage
1. Buka **SQL Editor -> New query**.
2. Salin seluruh isi file `supabase/schema.sql`, tempelkan ke editor, lalu klik **Run**.
3. Skema ini (aman dijalankan berulang / idempoten) membuat:
   - **7 tabel**: `products`, `product_variants`, `orders`, `order_items`, `payment_events`, `site_settings`, dan `profiles`
   - **RLS & penguncian kolom**: mengizinkan pembacaan katalog publik sambil memblokir akses publik ke kolom harga modal (`base_price`, `subtotal_base`, `unit_base_price`) serta hak akses eksplisit `GRANT` untuk proyek Supabase baru
   - **Fungsi RPC atomik**: `cimofood_create_order_atomic` untuk memotong stok dan membuat pesanan dalam satu transaksi database
   - **2 bucket Storage**: `product-images` (publik) dan `payment-proofs` (privat dengan Signed URL)
   - Data awal varian Cimoring & pengaturan toko.

## 3. Buat Akun Admin Pengelola
1. Buka **Authentication -> Users**, klik **Add user -> Create new user**.
2. Masukkan email dan kata sandi admin pengelola, lalu centang **Auto Confirm User**.
3. Catatan: opsi **Allow new users to sign up** pada pengaturan Auth publik boleh dimatikan untuk mencegah pendaftaran langsung lewat endpoint publik, karena halaman `/daftar` pembeli diproses aman dari server dengan pembatasan rate limit dan blokir terhadap email di `ADMIN_EMAILS`.

## 4. Isi Variabel Environment (`.env` Lokal & Netlify)
Buka **Project Settings -> Data API** (untuk URL) dan **Project Settings -> API Keys** (untuk Publishable & Secret key), lalu isi variabel berikut di `.env` (lokal) serta **Site configuration -> Environment variables** (Netlify):

- `NEXT_PUBLIC_SITE_URL`: domain publik toko (contoh `https://cimofood.com`) untuk OpenGraph WhatsApp, `robots.txt`, dan `sitemap.xml`
- `NEXT_PUBLIC_SUPABASE_URL`: Project URL bersih **tanpa** akhiran `/rest/v1/` (contoh `https://kodeproyek.supabase.co`)
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Publishable / anon key
- `SUPABASE_SERVICE_ROLE_KEY`: Secret / service_role key (rahasia server, jangan pernah diberi awalan `NEXT_PUBLIC_` atau dikirim ke GitHub)
- `ADMIN_EMAILS`: email admin yang didaftarkan pada langkah 3 (pisahkan dengan koma bila lebih dari satu)
- `MIDTRANS_ENABLED`: biarkan `false` selama pembayaran memakai QRIS statis + COD

## 5. Verifikasi di `/admin` & Lengkapi Data Mitra
1. Buka `/admin/login` dan masuk memakai akun admin yang telah dibuat.
2. Di tab **Rekap & Pengaturan**, periksa kartu **Status Integrasi Backend**:
   - Koneksi Supabase Env: `Tersambung`
   - Tabel Database: `Siap`
   - Storage Buckets: `Aktif (2 Bucket)`
   - Whitelist `ADMIN_EMAILS`: `Aktif`
3. Lengkapi data toko asli sebelum publikasi: **Nomor WhatsApp Admin**, info rekening/QRIS resmi, **Nomor PIRT**, **Nomor Sertifikat Halal**, dan **Harga Shopee pembanding** pada tiap varian di tab **Produk & Stok**.

## Catatan Free Tier Supabase
Proyek Free Tier akan *auto-pause* jika tidak ada aktivitas selama 7 hari berturut-turut. Selama praktik usaha hingga UAS, kunjungi halaman toko atau `/admin` secara berkala dan gunakan tombol **Export Laporan CSV** sebagai cadangan data penjualan.
