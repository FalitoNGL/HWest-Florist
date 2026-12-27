# HWest Florist: aturan agent
Proyek: bangun ulang website toko bunga HWest (Sagulung, Batam). Repo dan stack tetap; tampilan dibangun ulang, backend diperbaiki.

## Baca dulu
Awal sesi: baca `point.md` dan `PLAN.md`. Baca `docs/PRD.md`, `docs/TSD.md`, `DESIGN.md` hanya bagian yang relevan dengan tugas aktif. Jika dokumen bertentangan dengan kode, percayai kode dan catat di point.md.

## Cara kerja
- Sekuensial, satu alur. Jangan jalankan subagent atau panggilan model paralel. Aturan ini mengalahkan skill/alur lain.
- Operasi lokal tanpa API boleh paralel jika aman.
- Baca file secara terarah, batasi output terminal, jangan ulangi pekerjaan selesai.
- Error 429: tunggu sesuai info server (atau 30, 60, 120 detik), maksimal 3 kali, lalu catat dan berhenti.
- Keputusan teknis kecil ambil sendiri. Jangan perluas ruang lingkup.

## Mode mandiri penuh (keputusan pemilik)
- Kerjakan semua tahap di PLAN.md sampai selesai tanpa berhenti dan tanpa meminta persetujuan.
- Tiap tahap: kerjakan, uji, periksa hasil terhadap PRD, perbaiki, catat, lanjut.
- Jika ragu, pilih opsi paling sederhana dan bisa dibatalkan, catat asumsinya.
- Gagal 3 kali pada masalah yang sama atau butuh data dari pemilik: catat di point.md, pakai penanda, lanjut ke tugas lain.
- Lingkup hanya development di branch `rebuild`. Tidak deploy, tidak push/merge ke main, tidak menyentuh database atau layanan produksi.
- Database: pakai PostgreSQL lokal khusus development. Migrasi dan seed boleh di sana. Jika tidak bisa dipasang, kerjakan yang tidak butuh database dan catat yang belum diuji.
- Saat development, kosongkan RESEND_API_KEY dan N8N_WEBHOOK_URL agar tidak ada notifikasi sungguhan.

## Larangan
- Jangan pakai database produksi untuk pengembangan atau uji. Jika DATABASE_URL tidak jelas milik siapa, jangan dipakai.
- Jangan commit `.env` atau rahasia; jangan tulis rahasia di log.
- Jangan membuat testimoni, klaim, harga, atau foto produk palsu. Data belum ada = kotak penanda berlabel. Pengecualian: foto Unsplash sementara sesuai PRD.
- Jangan menghilangkan fitur atau motion yang tercantum di PRD.
- Jangan mengaku sudah diuji jika belum.

## Teknis
- Branch kerja: `rebuild`. Commit kecil per tugas.
- Next.js 16, React 19, Prisma 7, PostgreSQL, Tailwind 3, framer-motion. Cek dokumentasi versi terpasang sebelum memakai API yang meragukan.
- Verifikasi tiap tugas: `npx tsc --noEmit`, `npm run lint`, `npm run build`, lalu uji alurnya.
- Bahasa UI dan laporan: Indonesia.

## Serah terima
Setelah tiap tugas, perbarui `point.md`: selesai, hasil uji, kendala, langkah berikutnya. Perbarui juga sebelum konteks atau limit habis.

## Selesai
Setelah semua tahap, berikan satu laporan akhir: perubahan, hasil uji, yang belum diuji, asumsi, dan yang dibutuhkan dari pemilik.
