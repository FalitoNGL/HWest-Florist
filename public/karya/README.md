# Foto karya galeri

Folder ini untuk foto **karya asli HWest Florist**. Selama kosong, halaman `/galeri` memakai foto produk berlabel "Foto contoh" (bukan karya asli, bukan testimoni).

## Cara menambah foto

1. Simpan foto di folder ini, misalnya `papan-01.jpg`.
2. Buka `lib/karya.ts`, lalu tambahkan satu baris di `KARYA_DATA`:

```ts
{ file: "papan-01.jpg", kategori: "Papan Bunga", keterangan: "Papan bunga ucapan selamat, rangka kayu." },
```

3. Kategori yang tersedia: `Papan Bunga`, `Buket`, `Dekorasi`.
4. Foto yang filenya belum ada di folder ini otomatis diabaikan.

## Ukuran yang disarankan

- Sisi terpanjang 1600–2000 px, format JPG/WebP, ukuran file di bawah 500 KB.
- Rasio bebas (potret 3:4 atau 4:5 paling pas dengan tata letak galeri).
- Foto diambil dari jarak cukup supaya papan atau buket terlihat utuh.

## Menyamarkan nama dan nomor pelanggan

- Jangan tulis nama, nomor WhatsApp, atau alamat pelanggan di `keterangan` maupun nama file.
- Jika papan bunga memuat nama pelanggan atau nomor telepon, tutupi dengan blur atau tempelan warna sebelum disimpan.
- Foto yang dikirim pelanggan lewat WhatsApp sebaiknya diminta izin dulu sebelum dipakai di galeri.
