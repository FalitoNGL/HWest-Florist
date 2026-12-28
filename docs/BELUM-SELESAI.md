# Yang belum selesai dan butuh data pemilik

Daftar semua yang masih **contoh** atau **butuh keputusan/data HWest Florist** sebelum situs dipakai di produksi. Ditulis 29 Desember 2026 (branch `rebuild`).

## 1. Foto

| Yang masih contoh | Tempat | Yang dibutuhkan |
| --- | --- | --- |
| 12 foto produk (Unsplash, berlabel "Foto contoh") | `public/sementara/bunga-01..12.jpg`, tautan di `SUMBER.md` | Foto asli papan bunga, buket, dekorasi milik HWest. Ukuran sisi terpanjang 1600–2000 px, JPG/WebP < 500 KB. |
| Foto yang kurang cocok dan belum ada pengganti di repo | `bunga-04` (mawar pelangi) untuk Papan Bunga Rustik, `bunga-05` (kue) untuk Papan Bunga Akrilik, `bunga-10` (sepeda) untuk Bunga Meja, `bunga-11` (florist merangkai) untuk Standing Flower | Foto contoh lain yang lebih cocok, atau tunggu foto asli. |
| Galeri karya masih kosong | `public/karya/` (hanya ada README) | Foto karya asli + daftar di `lib/karya.ts` (file, kategori, keterangan). Cara menambah: `public/karya/README.md`. |
| Foto bukti kirim / unggah foto | butuh `UPLOADTHING_TOKEN` | Token UploadThing agar admin bisa mengunggah foto produk dan bukti kirim. Tanpa token, admin memakai URL manual. |

## 2. Harga dan pilihan

- **Harga produk** di `prisma/seed.ts` (450.000–1.500.000) masih contoh, tertulis "Harga dan foto masih contoh" di deskripsi.
- **Tambahan harga jenis/ukuran** di `lib/price-options.ts` masih contoh (contoh: Rangkaian premium +200.000, 1,5 × 2 m +150.000). Semua angka di satu file ini; ganti di sana agar halaman produk, form, dan server tetap konsisten.
- **Daftar jenis/ukuran per produk** (mis. "Rangkaian standar/premium/mewah", "1 × 1,5 m") adalah contoh; pemilik perlu menentukan daftar dan tambahannya.
- **Templat kartu ucapan** di `lib/card-templates.ts` masih contoh buatan sendiri.

## 3. Aturan waktu dan pesanan

- `ORDER_MIN_LEAD_MINUTES` di `lib/schedule.ts` = 0. Isi bila toko butuh jeda minimal (mis. 60 menit atau H-1).
- Jam buka/tutup 08.00–22.00 WIB dan tanggal lampau sudah divalidasi di client dan server; pemilik cukup mengonfirmasi apakah aturan ini sudah benar.
- Harga akhir tiap pesanan masih diketik admin di panel; belum ada hitungan pembayaran otomatis.

## 4. Data toko

- Nama, alamat, jam buka, nomor WhatsApp (`6282169512800`), Instagram, TikTok ada di `prisma/seed.ts` (`defaultSettings`) dan bisa diubah dari `/admin/settings`.
- `BUSINESS_EMAIL` masih kosong.
- Password admin: `ADMIN_PASSWORD` di `.env` hanya password awal; ganti lewat `/admin/settings`.

## 5. Layanan dan hosting

- **Notifikasi**: `RESEND_API_KEY` dan `N8N_WEBHOOK_URL` kosong (memang disengaja saat development). Isi bila notifikasi email/webhook diinginkan.
- **Hosting**: belum ditentukan. Situs memakai Next.js 16 + PostgreSQL; perlu database produksi terpisah dari DB dev lokal (`localhost:55432/hwest_dev`).
- **Domain dan HTTPS**: belum diatur.
- **Migrasi database**: belum ada migrasi baru untuk redesign (tidak diperlukan; data pilihan disimpan di kolom yang sudah ada).

## 6. Temuan yang belum diperbaiki

- `GET /api/admin/pending-count` belum memeriksa sesi admin (temuan review lama, lihat `point.md`). Perbaiki sebelum produksi.
- Galeri memakai foto produk berlabel "Foto contoh" selama `public/karya/` kosong — bukan testimoni, tapi tetap bukan karya asli.
