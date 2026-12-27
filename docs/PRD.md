# PRD
## Tujuan bisnis
Pelanggan cepat melihat karya asli HWest, lalu memesan lewat WhatsApp. Pemilik mengelola pesanan dengan aman. Website lama terasa generik ("AI slop").

## Pengguna
Pelanggan (mayoritas diasumsikan di HP) dan admin/pemilik.

## Di luar cakupan
Pembayaran online, akun pelanggan, peran driver/produksi terpisah.

## Halaman dan kriteria selesai
1. `/` pembuka, kategori, galeri berjalan, cara pesan, lokasi, jam buka. Selesai: tombol katalog dan WA terlihat tanpa scroll di lebar 375px.
2. `/shop` filter kategori, foto, nama, "mulai Rp…". Selesai: filter jalan, data dari database.
3. `/galeri` (baru) susunan bertingkat dari foto produk; "Pesan yang seperti ini" menuju produk terkait.
4. `/product/[id]` dan `/order` form mengikuti jenis produk; request budget/tema; semua isian tersimpan lalu buka WA dengan kode pesanan.
5. `/track` status dan foto bukti berdasarkan kode pesanan.
6. `/about`, `/contact` peta dan kontak; semua tautan berfungsi.
7. Admin: login, dashboard, papan pesanan (drag and drop jika sudah ada), detail, produk (tambah, ubah, hapus, duplikat), invoice, ekspor CSV, bukti kirim, pengaturan, ganti password, input harga akhir.

Notifikasi email dan webhook n8n tetap jalan. Kegagalannya tidak boleh menggagalkan pesanan.

## Motion yang wajib ada
Zoom hero, fade-in, muncul saat scroll, galeri berjalan, kartu miring + holo (respons sentuh di HP), hover, transisi halaman, progress scroll, tombol ke atas, animasi katalog, blur loading, navigasi bawah di HP. Hormati `prefers-reduced-motion`. Sebelum mengubah, inventaris kode lama untuk motion lain dan pertahankan.

## Konten
Bahasa Indonesia. Testimoni hanya jika asli (jika belum ada, sembunyikan bagiannya). Klaim "1000+ pelanggan", "Top Rated", "Same Day" dan sejenisnya dihapus sampai pemilik mengonfirmasi.

## Menunggu dari pemilik
Foto karya dan harga mulai, serta klaim yang benar. Dari Google Maps (dicek 27 Des 2026): jam 08.00-22.00 setiap hari, WA resmi (dipilih pemilik) +62 821-6951-2800, alamat Pasar STC Blk. E, Jl. Kav. Baru Nato No.10, Sagulung. Instagram: instagram.com/hwest_florist. Tautan Facebook di kode (eriano.bagsshop) perlu dikonfirmasi pemilik.

## Foto sementara (keputusan pemilik)
Pakai foto dari Unsplash, hanya untuk development. Tidak perlu scraping Instagram atau Google Maps.
- Simpan di `public/sementara/` dengan `SUMBER.md` (tautan tiap foto); jika tidak bisa diunduh, pakai tautan Unsplash.
- Beri label "Foto contoh" yang terlihat; jangan disebut karya HWest.
- Buat mudah diganti: satu daftar/seed terpusat.
- Sebelum produksi wajib diganti foto asli.
- Harga contoh di database development ditandai "contoh".
