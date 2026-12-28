# DESIGN
Dasar: tata letak bergaya Airbnb + galeri bergaya Pinterest (acuan: github.com/VoltAgent/awesome-design-md, folder design-md/airbnb dan design-md/pinterest). Pinjam struktur dan disiplinnya, bukan logo, font khusus, ikon, atau identitasnya. File ini mengalahkan acuan.

## Warna (tema terang)
latar gading hangat #FBF8F5; permukaan #F7F7F7; kartu #FFFFFF; teks #222222; teks sekunder #6A6A6A; garis #DDDDDD; tombol merah anggur #A8344C (teks putih); tombol ditekan #8B2A3B; pink hiasan #FF2E93 dihilangkan — aksen tombol adalah merah anggur (kontras teks putih di atasnya sekitar 6.5:1).

## Tipografi
Manrope untuk body dan teks kecil; Bodoni Moda (dipasang lokal via next/font/local) untuk hero dan judul bagian (h1, h2). Ukuran: 14, 16, 20, 24, 32, 48; judul hero desktop 64-72px, HP 40px. Isi minimal 16px.

## Bentuk
Spasi kelipatan 4; jarak antarbagian lebih lega (py-16 di HP, py-24 di desktop). Radius tombol 8px, kartu 14px, chip penuh. Bayangan hanya untuk hover dan elemen melayang. Lebar maksimum 1200px.

## Komponen
Kartu produk: foto 4:5, nama, "mulai Rp…", seluruh kartu bisa diklik. Kategori di beranda: kartu bergambar besar, geser snap di HP, grid 4 kolom di desktop. Galeri: 2 kolom di HP, 4 di desktop; foto terbuka dengan clip-path. Hero: tinggi hampir satu layar, foto dominan, judul Playfair 40px (HP) / 64-72px (desktop). Target sentuh minimal 44px.

## Motion
Hanya transform, opacity, dan clip-path; kurva ease-out `cubic-bezier(0.23, 1, 0.32, 1)` (`--ease-out`). Interaksi 150-250ms (tombol mengecil 0,97 saat ditekan, footer/header 200ms); muncul saat scroll 450-700ms sekali saja; hero masuk lewat CSS tanpa menunggu JavaScript, total maksimal 1,2 detik (foto clip-path + zoom turun, judul naik per baris, teks, tombol). Kartu produk muncul berurutan dengan jeda 50ms. Hover pembesaran foto hanya di perangkat `(hover: hover) and (pointer: fine)`. Header mengecil halus setelah scroll; transisi halaman 200ms. Semua mati bila `prefers-reduced-motion: reduce`. Halaman admin tanpa animasi dekoratif. Daftar wajib ada di PRD; holo dan tilt tetap ada, disesuaikan agar terlihat di latar terang.

## Hindari
Gradasi teks, glow neon, kaca buram berlapis, foto stok sebagai karya HWest (foto contoh wajib berlabel), campuran bahasa.
