# Tambahan (disetujui pemilik). Berlaku bersama PRD, TSD, PLAN.
1. Satu jalur pesanan: gabungkan `createOrder` dan `/api/order` ke satu fungsi layanan dengan satu skema validasi. Kerjakan di Tahap 2.
2. Tes otomatis (Vitest; Playwright hanya jika ringan dipasang): cookie palsu dan aksi admin tanpa login ditolak; pesanan tersimpan lengkap; tautan WA memakai 6282169512800; lacak pesanan tidak membocorkan telepon/alamat. Tulis bersama tugasnya (Tahap 1, 2, 5); `npm test` harus lulus sebelum lanjut.
3. Anti-spam form publik: batasi frekuensi per IP (penyimpanan yang bertahan di serverless, bukan hanya memori) dan tambah honeypot. Tahap 2.
4. Performa halaman publik: `next/image`, cache/revalidate katalog, muat animasi berat secara lazy tanpa menghilangkannya. Tahap 4, ukur di Tahap 7.
