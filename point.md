# Catatan HWest Florist (27 Desember 2026)
## Keputusan
1. Bangun ulang di repo github.com/FalitoNGL/HWest-Florist (commit diperiksa: e1e3107), branch kerja `rebuild`.
2. Alasan: tampilan "AI slop", belum memakai awesome-design-md.
3. Airbnb + galeri Pinterest, tema terang.
4. Motion, interaktivitas, dan esensi lama tidak boleh turun.
5. Dokumen: AGENTS, PRD, TSD (gabung SDD), DESIGN, PLAN. BRD masuk PRD.
6. Agent: Hermes. Mode mandiri penuh (keputusan pemilik, menggantikan "berhenti tiap tahap").
7. Usulan Claude yang dimasukkan: admin input harga akhir; galeri dari foto produk.
8. Database: PostgreSQL dev lokal via Docker (`hwest-dev-pg`, port 55432, db `hwest_dev`, user `hwest`). Bukan produksi.
9. Foto sementara: Unsplash disimpan lokal di `public/sementara/bunga-01..12.jpg` + `SUMBER.md`, berlabel "Foto contoh".
10. Font (Manrope, Playfair Display) di-host lokal di `app/fonts/` memakai `next/font/local` karena build `next/font/google` gagal di jaringan ini.
11. Konstanta pengaturan dipisah ke `lib/settings-keys.ts` agar bisa diimpor komponen client tanpa menarik kode server.

## Temuan awal
Celah login dan bug: lihat docs/TSD.md. Dari membaca kode, belum diuji.

## Status (27 Des 2026, sesi lanjutan)
Selesai & terverifikasi lolos `npx tsc --noEmit`, `npm run lint`, `npm run build`:
- Backend Tahap 1–2 (dari sesi sebelumnya): sesi HMAC, `requireAdmin()`, bcrypt `ADMIN_PASSWORD_HASH`, rate-limit login, validasi Zod, `notifyNewOrder` menelan error, kode `HW-…`, WA default `6282169512800`, UploadThing cek admin.
- UI dibangun ulang total (tema terang): `app/layout.tsx`, `app/template.tsx`, komponen `components/ui/*`, `components/layout/*`, `components/home/*`, halaman `/`, `/shop`, `/galeri`, `/product/[id]`, `/order`, `/track`, `/about`, `/contact`, `/login`.
- Panel admin dibangun ulang: layout guard, sidebar + bottom nav, dasbor, papan pesanan (Kanban + detail dialog: harga akhir, status, bukti kirim, invoice), produk (tabel, form tambah/ubah, duplikat, hapus), pengaturan (info toko + ganti password), invoice cetak.
- Halaman status: `app/error.tsx`, `app/loading.tsx`, `app/not-found.tsx`, `app/sitemap.ts` (robots lama dipertahankan, sudah ada).
- Build produksi Next 16.1.0 (webpack) sukses; 27 rute terdaftar.

Selesai (seed, 27 Des 2026):
- `prisma/seed.ts` ditulis ulang: 12 produk contoh berbahasa Indonesia memakai `public/sementara/bunga-01..12.jpg`, harga diberi catatan "masih contoh"; 7 pengaturan bawaan (STORE_NAME, STORE_ADDRESS, OPERATING_HOURS, WHATSAPP_NUMBER 6282169512800, INSTAGRAM_URL, TIKTOK_URL, BUSINESS_EMAIL) hanya dibuat bila belum ada; tidak mengisi `ADMIN_PASSWORD_HASH`.
- Dijalankan ke DB dev (`npm run db:seed`): 12 produk, 7 pengaturan, 0 pesanan. Dijalankan ulang: 12 "Diperbarui", jumlah tetap (idempoten).
- `public/sementara/SUMBER.md` dirapikan (baris bunga-07 sebelumnya rusak/tautan ganda).
- `.env` dipastikan `RESEND_API_KEY` dan `N8N_WEBHOOK_URL` kosong (sesuai AGENTS.md).

Selesai (anti-spam publik, 27 Des 2026):
- Model `RateLimit` + migrasi `20261227010000_rate_limit` (terpasang di DB dev).
- `lib/rate-limit.ts`: `checkPersistentRateLimit()` memakai tabel RateLimit (count + resetAt, upsert/update); bila DB gagal jatuh ke pembatas memori.
- `lib/orders.ts` `createOrderRecord(input, { ip })`: cek honeypot field `website` (ditolak tanpa disimpan) lalu batas 10 pesanan / 10 menit per IP; dipakai bersama oleh server action `/order` (IP dari `headers()`) dan `POST /api/order`.
- `components/order/order-form.tsx`: input honeypot `website` tersembunyi (aria-hidden, tabIndex -1).
- Uji manual DB dev: max=3 → hasil true,true,true,false; baris DB `count: 3`, lalu baris uji dihapus.
- tsc & lint lolos setelah perubahan.

Belum selesai (langkah berikutnya, berurutan):
1. Tes Vitest (validasi, kode pesanan, rate-limit, honeypot, auth).
2. Uji alur nyata di browser (pesan → admin → lacak) dan perbarui PLAN.md ([x] hanya yang terverifikasi).

## Verifikasi
- `npx tsc --noEmit`: lolos (exit 0), 27 Des 2026.
- `npm run lint`: lolos tanpa error (27 Des 2026, setelah perbaikan `set-state-in-effect` di track-client, unused eslint-disable, dan error `require()` di tailwind.config.ts).
- `npm run build`: sukses (27 Des 2026).
- DB dev: 2 migrasi terpasang; Product/StoreConfig/Order masih 0 sebelum seed.

## Kendala
- `next/font/google` gagal saat build (`Cannot read properties of null`) → diganti font lokal `next/font/local`.
- `lib/settings.ts` berisi kode server (`revalidatePath`, prisma) sehingga tidak boleh diimpor komponen client → konstanta dipindah ke `lib/settings-keys.ts`.
- Beberapa turn sebelumnya terputus karena 429; file terakhir sudah diperiksa lengkap.

## Data dari source code dan Google Maps
Jam 08.00-22.00 setiap hari, WA +62 821-6951-2800 (resmi, menggantikan 6281270121705 yang masih tercatat di TSD sebagai bug 10). Instagram `@hwest_florist` (default di `lib/settings.ts`). Facebook `eriano.bagsshop` perlu konfirmasi pemilik.
