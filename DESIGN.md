# DESIGN
Dasar: tata letak bergaya Airbnb + galeri bergaya Pinterest (acuan: github.com/VoltAgent/awesome-design-md, folder design-md/airbnb dan design-md/pinterest). Pinjam struktur dan disiplinnya, bukan logo, font khusus, ikon, atau identitasnya. File ini mengalahkan acuan.

## Warna (tema terang)
latar gading hangat #FBF8F5; permukaan #F7F7F7; kartu #FFFFFF; teks #222222; teks sekunder #6A6A6A; garis #DDDDDD; tombol #D81B72 (teks putih); tombol ditekan #B8145F; pink hiasan #FF2E93 hanya untuk aksi (tombol dan highlight), bukan untuk teks atau latar.

## Tipografi
Manrope untuk body dan teks kecil; Playfair Display untuk hero dan judul bagian (h1, h2). Ukuran: 14, 16, 20, 24, 32, 48; judul hero desktop 64-72px, HP 40px. Isi minimal 16px.

## Bentuk
Spasi kelipatan 4. Radius tombol 8px, kartu 14px, chip penuh. Bayangan hanya untuk hover dan elemen melayang. Lebar maksimum 1200px.

## Komponen
Kartu produk: foto 4:5, nama, "mulai Rp…", seluruh kartu bisa diklik. Kategori: chip horizontal. Galeri: 2 kolom di HP, 4 di desktop. Target sentuh minimal 44px.

## Motion
150-300ms untuk interaksi, 500-800ms untuk muncul saat scroll; utamakan transform dan opacity. Daftar wajib ada di PRD. Holo dan tilt tetap ada, disesuaikan agar terlihat di latar terang.

## Hindari
Gradasi teks, glow neon, kaca buram berlapis, foto stok sebagai karya HWest (foto contoh wajib berlabel), campuran bahasa.
