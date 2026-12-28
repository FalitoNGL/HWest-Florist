# DESIGN
Dasar: tata letak bergaya Airbnb + galeri bergaya Pinterest (acuan: github.com/VoltAgent/awesome-design-md, folder design-md/airbnb dan design-md/pinterest). Pinjam struktur dan disiplinnya, bukan logo, font khusus, ikon, atau identitasnya. File ini mengalahkan acuan.

## Warna (tema terang)
latar gading hangat #FBF8F5; permukaan #F7F7F7; kartu #FFFFFF; teks #222222; teks sekunder #6A6A6A; garis #DDDDDD; tombol merah anggur #A8344C (teks putih); tombol ditekan #8B2A3B; pink hiasan #FF2E93 dihilangkan — aksen tombol adalah merah anggur (kontras teks putih di atasnya sekitar 6.5:1). Holo kartu miring memakai rona merah anggur dan putih tipis, bukan pink.

## Tipografi
Manrope untuk body dan teks kecil; Bodoni Moda (dipasang lokal via next/font/local, berkas woff2 400-900 dari paket npm @fontsource/bodoni-moda di app/fonts/bodonomoda) untuk hero, judul bagian, dan kata acara di beranda (h1, h2). Ukuran: 14, 16, 20, 24, 32, 48; judul hero desktop 64-72px, HP 40px; kata acara 32-56px. Isi minimal 16px.

## Bentuk
Spasi kelipatan 4; jarak antarbagian lebih lega (py-16 di HP, py-24 di desktop). Radius tombol 8px, kartu 14px, chip penuh. Bayangan hanya untuk hover dan elemen melayang. Lebar maksimum 1200px.

## Komponen
Urutan beranda: hero, "Untuk acara apa?", tiga panel kategori, produk pilihan, cara pesan, lokasi dan jam buka.

Hero: tinggi hampir satu layar (min-h 100svh), foto tenang (bunga-12, bukan mawar pelangi) mengisi kolom kiri 58% di desktop, panel teks gading di kanan; di HP foto 40svh di atas, teks di bawah. Judul "Papan bunga dan buket di Sagulung" dalam Bodoni, maksimal 2 baris di desktop, tanpa label kecil di atas judul. Tombol "Lihat Katalog" dan "Pesan via WhatsApp" terlihat tanpa scroll di 375x760.

"Untuk acara apa?": empat acara (Pernikahan, Wisuda, Peresmian, Duka cita) ditulis dengan serif besar, satu per baris. Di-hover, difokus, atau dipilih mengganti foto di sebelahnya dengan crossfade halus (300ms) dan menampilkan satu baris keterangan serta tautan kategori terkait. Di HP foto tampil di atas daftar acara.

Panel kategori: tiga panel foto tinggi (Papan Bunga, Buket, Dekorasi) menggantikan kartu kategori lama. Di desktop panel melebar saat dipilih atau difokus (flex-grow 1 ke 2,4, 500ms); di HP bertumpuk tanpa melebar. Tiap panel memuat judul serif putih, tautan subkategori (Papan Bunga Rustik, Papan Bunga Akrilik, Buket Uang, Buket Snack, Bunga Meja, Standing Flower), dan tautan "Lihat semua". Panel bisa dioperasikan dengan klik, sentuh, dan keyboard (tombol dengan aria-pressed).

Produk pilihan: maksimal 4 kartu, kartu pertama lebih besar (2 kolom, rasio 16:11 di desktop, 4:3 di HP) dan tiga kartu lain rasio 4:5. Foto produk yang sudah dipakai hero, acara, atau panel tidak diulang di produk pilihan; satu foto tidak tampil dua kali di beranda.

Cara pesan: tiga langkah singkat bernomor serif (Pilih produk, Isi form pesanan, Konfirmasi lewat WhatsApp) menemani kartu tilt pesan custom. Kartu tilt tanpa foto: bidang tinta dengan lapisan holo merah anggur, judul serif putih, tombol "Pesan custom" dan "Tanya dulu".

Lokasi: alamat, jam buka 08.00-22.00, nomor WhatsApp +62 821-6951-2800 (tautan wa.me), tautan Google Maps, dan peta. Label kecil (eyebrow) di atas judul bagian beranda dihapus; judul berdiri sendiri.

Galeri berjalan (marquee) pindah dari beranda ke /galeri; tetap berhenti saat hover dan mati saat prefers-reduced-motion.

Galeri produk: 2 kolom di HP, 4 di desktop; foto terbuka dengan clip-path. Kartu produk: foto 4:5, nama, "mulai Rp…", seluruh kartu bisa diklik, foto katalog membesar mulus ke foto detail. Target sentuh minimal 44px.

## Motion
Hanya transform, opacity, dan clip-path (melebar panel kategori memakai flex-grow 500ms karena tata letak); kurva ease-out `cubic-bezier(0.23, 1, 0.32, 1)` (`--ease-out`). Interaksi 150-250ms (tombol mengecil 0,97 saat ditekan, footer/header 200ms); muncul saat scroll 450-700ms sekali saja; hero masuk lewat CSS tanpa menunggu JavaScript, total maksimal 1,2 detik (foto clip-path + zoom turun, judul naik per baris, teks, tombol). Foto acara berganti dengan crossfade 300ms. Kartu produk muncul berurutan dengan jeda 50ms. Hover pembesaran foto hanya di perangkat `(hover: hover) and (pointer: fine)`. Header mengecil halus setelah scroll; transisi halaman 200ms. Semua mati bila `prefers-reduced-motion: reduce`. Halaman admin tanpa animasi dekoratif. Daftar wajib ada di PRD; holo dan tilt tetap ada, disesuaikan agar terlihat di latar terang.

## Hindari
Gradasi teks, glow neon, kaca buram berlapis, foto stok sebagai karya HWest (foto contoh wajib berlabel), campuran bahasa, label kecil di atas judul, foto yang sama tampil dua kali di beranda.
