# Perbaikan hasil review — branch rebuild

Daftar tugas dari pemilik. Dikerjakan berurutan, satu per satu: kerjakan, uji, centang, catat di `point.md`, commit.
Jangan push, deploy, menyentuh `main`, atau database non-lokal. Jangan menulis rahasia di file atau laporan.

- [x] 1. BUG UTAMA: foto produk lokal tampil di beranda, `/shop`, `/galeri`, detail produk — pembungkus `components/ui/blur-image.tsx` menjadi `absolute inset-0` saat `fill`, selain itu `relative`; animasi blur tetap. — **SELESAI** (uji: 8/8 foto produk beranda, 12/12 /shop, 12/12 /galeri, 1/1 detail · 375 & 1280; semua lebar/tinggi > 0 & termuat).
- [x] 2. `GET /api/admin/pending-count`: tanpa sesi admin → 401; hitung semua pesanan selain `COMPLETED` dan `CANCELLED`; tambah tes. — **SELESAI** (curl tanpa sesi 401 di dev; tes `tests/admin-routes.test.ts` 3 tes; dasbor memakai filter yang sama).
- [x] 3. Kembalikan unggah foto lewat UploadThing di form produk dan dialog bukti kirim (acuan `components/file-upload.tsx` di `main`); input URL tetap ada; bila token UploadThing tidak tersedia tampilkan pesan jelas dan tandai "belum diuji".
- [ ] 4. Pembatasan percobaan login disimpan di database (tabel `RateLimit`), bukan hanya memori.
- [ ] 5. Ganti password membuat semua sesi lama tidak berlaku; admin yang mengganti mendapat sesi baru; verifikasi di server; `proxy.ts` tidak bergantung pada database; tambah tes.
- [ ] 6. Judul dan teks hero beranda mudah dibaca di atas foto (overlay cukup) di 375px dan 1280px; zoom tetap ada.
- [ ] 7. Perbaiki nomor bagian form pesanan yang bisa loncat dari 2 ke 4; label 12px jadi 14px; tautan WA di footer minimal 44px.

## Verifikasi akhir

- [ ] `npx tsc --noEmit`, `npm run lint`, `npm test`, `npm run build`, `npm run start`
- [ ] Playwright: setiap `<img>` produk yang terlihat punya lebar & tinggi > 0 dan `complete` (scroll sampai bawah)
- [ ] Screenshot baru beranda, `/shop`, `/galeri`, detail produk (375 & 1280) di `docs/review-shots/sesudah/`
- [ ] Server dimatikan setelah verifikasi

## Belum diuji

- Unggah foto ke UploadThing (token `UPLOADTHING_TOKEN` kosong di lingkungan dev).
