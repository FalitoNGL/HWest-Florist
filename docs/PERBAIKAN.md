# Perbaikan hasil review — branch rebuild

Daftar tugas dari pemilik. Dikerjakan berurutan, satu per satu: kerjakan, uji, centang, catat di `point.md`, commit.
Jangan push, deploy, menyentuh `main`, atau database non-lokal. Jangan menulis rahasia di file atau laporan.

- [x] 1. BUG UTAMA: foto produk lokal tampil di beranda, `/shop`, `/galeri`, detail produk — pembungkus `components/ui/blur-image.tsx` menjadi `absolute inset-0` saat `fill`, selain itu `relative`; animasi blur tetap. — **SELESAI** (uji: 8/8 foto produk beranda, 12/12 /shop, 12/12 /galeri, 1/1 detail · 375 & 1280; semua lebar/tinggi > 0 & termuat).
- [x] 2. `GET /api/admin/pending-count`: tanpa sesi admin → 401; hitung semua pesanan selain `COMPLETED` dan `CANCELLED`; tambah tes. — **SELESAI** (curl tanpa sesi 401 di dev; tes `tests/admin-routes.test.ts` 3 tes; dasbor memakai filter yang sama).
- [x] 3. Unggah foto lewat endpoint lokal `/api/uploads` di form produk dan dialog bukti kirim; input URL tetap ada; bila `UPLOAD_DIR` tidak ada tampilkan pesan jelas. — **SELESAI** (uji `tests/uploads.test.ts` 5 tes; build/lint; upload ke VPS asli belum diuji).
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

- Unggah foto ke VPS asli (`UPLOAD_DIR` dan backup upload belum diuji di server produksi).

## 8. docs/TAMPILAN.pdf untuk penilaian visual (27 Des 2026, diperbarui 30 Des 2026)

- [x] 8. Buat `docs/TAMPILAN.pdf`: screenshot 375 & 1280, potong per tinggi layar, tata letak A4 landscape, dicek terisi penuh.
    - Hasil akhir: **36 halaman** A4 landscape (841,92×594,96 pt) = 35 halaman gambar + 1 halaman "Catatan pembuat". Desktop 1280: 1 gambar per halaman (22 halaman). HP 375: maksimal 3 potongan berdampingan (13 halaman, 33 potongan). Judul tiap halaman: nama + lebar + nomor potongan + nomor halaman.
    - Screenshot diambil ulang dari build produksi lokal (HEAD `a5dc654`): 14 file full-page, tanpa overflow horizontal, 0 gambar rusak — di `docs/review-shots/tampilan/` + `full.json`.
    - Uji: `pdfinfo` 36 halaman A4 landscape; `pdftotext` judul ada di tiap halaman; `pdfimages -list` 56 gambar (3/1/2 sesuai susunan); `pdftoppm` 36 halaman ter-render, ink 0,41%–12%, **tidak ada halaman kosong** (5 halaman berink rendah karena tampilannya memang polos: Form/Login; dicek di sumber gambar).
    - **Kendala:** tree working belum bisa `npm run build` (`order-form.tsx` memasang `PRICE_OPTIONS_DISCLAIMER` yang tidak lagi diekspor oleh refactor `lib/price-options.ts`; TS error `jenis` di `order-form`/`orders`/test). Jadi PDF memakai build commit `a5dc654`; refactor harga belum ikut gambar. API vision tidak tersedia (kredit habis), sehingga tata letak diperiksa lewat metadata PDF, teks per halaman, dan piksel hasil render — bukan penilaian visual mata.
    - **Belum diuji:** penilaian visual manusiawi PDF; ulang buat PDF setelah refactor harga selesai agar `/order` dan harga ikut tampil.
    - Server matikan setelah verifikasi.
