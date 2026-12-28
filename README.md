# HWest Florist

Situs toko bunga **HWest Florist** (Pasar STC Blk. E, Jl. Kav. Baru Nato No. 10, Sagulung, Batam). Katalog, form pesanan yang tersimpan di database lalu lanjut ke WhatsApp, lacak pesanan dengan kode, dan panel admin lengkap.

Branch kerja: `rebuild` (pengembangan). Jangan deploy atau menggabungkan ke `main` tanpa instruksi pemilik.

## Teknologi

- Next.js 16 (App Router) + React 19, TypeScript
- Tailwind CSS 3 + `tailwindcss-animate`, komponen bergaya shadcn/ui, `lucide-react`, `framer-motion`
- PostgreSQL 16 + Prisma 7 (`@prisma/adapter-pg`)
- Font di-host sendiri: Manrope + Playfair Display (`app/fonts/`, lisensi SIL OFL)
- Tes: Vitest 4

## Prasyarat

- Node.js 20.9 atau lebih baru (diuji di Node 26.12) dan npm
- Docker (untuk PostgreSQL lokal) atau PostgreSQL 16 yang berjalan lokal
- Port `3100` dipakai pada contoh review; aplikasi default di `3000`

## Cara menjalankan (development)

1. Pasang dependensi:

    ```bash
    npm install
    ```

2. Jalankan PostgreSQL khusus development (contoh dengan Docker; ganti `GANTI_PASSWORD` dengan password lokal Anda):

    ```bash
    docker run --name hwest-dev-pg \
      -e POSTGRES_USER=hwest -e POSTGRES_PASSWORD=GANTI_PASSWORD -e POSTGRES_DB=hwest_dev \
      -p 55432:5432 -d postgres:16-alpine
    ```

    Jangan arahkan `DATABASE_URL` ke database produksi.

3. Salin `.env.example` menjadi `.env` lalu isi. Lihat daftar nama variabel di bawah.

4. Terapkan migrasi dan isi data contoh:

    ```bash
    npx prisma migrate deploy   # atau: npx prisma migrate dev
    npm run db:seed
    ```

    Seed membuat 12 produk contoh berbahasa Indonesia (`public/sementara/bunga-01..12.jpg`), 7 pengaturan bawaan, dan tidak mengisi password admin. Seed idempoten (aman dijalankan ulang).

5. Jalankan:

    ```bash
    npm run dev
    ```

   Buka `http://localhost:3000`. Login admin di `/login` memakai nilai `ADMIN_PASSWORD`.

### Build dan menjalankan versi produksi secara lokal

```bash
npm run build
npm run start            # tambahkan -p 3100 bila port 3000 terpakai
```

## Variabel lingkungan (nama saja, tanpa nilai)

| Nama | Wajib | Keterangan |
| --- | --- | --- |
| `DATABASE_URL` | ya | Koneksi PostgreSQL dev, mis. `postgresql://hwest:GANTI_PASSWORD@localhost:55432/hwest_dev?schema=public` |
| `DIRECT_URL` | ya | Koneksi langsung (sama dengan `DATABASE_URL` untuk PostgreSQL lokal) |
| `SESSION_SECRET` | ya | Kunci penandatanganan cookie sesi admin (minimal 32 karakter acak) |
| `ADMIN_PASSWORD` | ya | Password awal login admin; setelah ganti password, hash bcrypt di tabel `StoreConfig` yang dipakai |
| `NEXT_PUBLIC_WA_PHONE` | tidak | Nomor WA cadangan; nomor resmi `6282169512800` juga tersimpan di pengaturan toko |
| `ADMIN_EMAIL` | tidak | Penerima email notifikasi pesanan baru |
| `RESEND_API_KEY` | tidak | Kosongkan saat development agar tidak ada email terkirim |
| `RESEND_FROM` | tidak | Pengirim email (default `HWest Florist <onboarding@resend.dev>`); belum dicantumkan di `.env.example` |
| `N8N_WEBHOOK_URL` | tidak | Kosongkan saat development agar tidak ada webhook terkirim |
| `UPLOADTHING_TOKEN` | tidak | Token UploadThing untuk endpoint `/api/uploadthing` |

Jangan commit `.env` atau menulis nilai rahasia di log/dokumen.

## Tempat mengganti data

Semua yang masih contoh atau perlu diubah pemilik, dengan lokasinya:

| Data | File / tempat |
| --- | --- |
| **Harga produk** | `/admin/products` (atau `prisma/seed.ts` untuk seed ulang) |
| **Tambahan harga jenis/ukuran** | `lib/price-options.ts` — satu file, angka ditandai contoh |
| **Templat kartu ucapan** | `lib/card-templates.ts` |
| **Foto produk** | `/admin/products` (unggah via UploadThing atau tempel URL) — foto contoh di `public/sementara/` |
| **Foto galeri karya** | taruh di `public/karya/`, daftarkan di `lib/karya.ts` (lihat `public/karya/README.md`) |
| **Nomor WhatsApp, jam buka, alamat, media sosial** | `/admin/settings` (nilai bawaan di `prisma/seed.ts`) |
| **Aturan waktu kirim** | `lib/schedule.ts` (`OPEN_TIME`, `CLOSE_TIME`, `ORDER_MIN_LEAD_MINUTES`) |
| **Password admin** | `/admin/settings` (awal dari `ADMIN_PASSWORD` di `.env`) |

Daftar lengkap yang masih butuh data pemilik: `docs/BELUM-SELESAI.md`.

## Halaman

Publik:

| Rute | Isi |
| --- | --- |
| `/` | Hero (zoom lambat), kategori, galeri berjalan, cara pesan, lokasi & jam buka |
| `/shop` | Katalog dari database, chip filter kategori (juga `?kategori=`), kartu foto 4:5, "mulai Rp…" |
| `/galeri` | Susunan bertingkat ala Pinterest (2 kolom HP, 4 desktop), "Pesan yang seperti ini" |
| `/product/[id]` | Detail produk + CTA pesan |
| `/order` | Form pesanan mengikuti jenis produk (bisa `?produk=` atau `?kategori=`), ringkasan estimasi |
| `/track` | Lacak status lewat kode pesanan (`?kode=HW-…`) dan foto bukti kirim |
| `/about`, `/contact` | Profil toko, peta & kontak resmi |
| `/login` | Login admin |

Status & metadata: `loading.tsx` (skeleton), `error.tsx`, `not-found.tsx` (404), `/sitemap.xml`, `/robots.txt`.

Admin (semua butuh sesi; tanpa sesi dialihkan ke `/login`):

| Rute | Isi |
| --- | --- |
| `/admin` → `/admin/dashboard` | Omzet bulan ini, jumlah pesanan, produk terlaris, perlu ditangani |
| `/admin/orders` | Papan pesanan per tahap, drag & drop, ubah status, cari, ekspor CSV |
| `/admin/products`, `/admin/products/new`, `/admin/products/[id]` | Tambah, ubah, duplikat, hapus produk |
| `/admin/settings` | Pengaturan toko (nama, alamat, jam, WA, Instagram, TikTok, email) dan ganti password |
| `/admin/invoice/[id]` | Invoice siap cetak / simpan PDF |

API: `POST /api/order` (jalur publik yang sama dengan server action), `GET /api/admin/pending-count`, `POST /api/admin/change-password`, `/api/uploadthing`.

## Fitur

- **Satu jalur pesanan**: form `/order` dan `POST /api/order` memakai `createOrderRecord()` dengan skema Zod yang sama. Pesanan tersimpan lengkap (item, ucapan, pengirim, jadwal, data pemesan & penerima), mendapat kode unik `HW-XXXXXX`, lalu membuka WhatsApp resmi `6282169512800` dengan ringkasan pesanan.
- **Anti-spam & pembatas login**: field honeypot `website` (ditolak tanpa disimpan); pembatas 10 pesanan / 10 menit per IP dan pembatas login (5 kali gagal per 15 menit per IP, kunci 15 menit) disimpan di tabel `RateLimit` (fallback ke memori bila database bermasalah).
- **Sesi admin**: cookie `admin_session` (HMAC-SHA256, httpOnly, 12 jam) mengikat sidik versi password. Mengganti password membuat semua sesi lama tidak berlaku; admin yang mengganti langsung mendapat sesi baru. Proxy (edge) hanya memeriksa tanda tangan & masa berlaku tanpa database; pemeriksaan versi password dilakukan di server.
- **Lacak pesanan**: hanya menampilkan kode, status, jadwal, item, dan foto bukti; tidak pernah mengembalikan telepon, alamat, atau nama pemesan/penerima.
- **Panel admin**: papan pesanan Kanban (drag & drop di desktop, pilihan status di kartu), detail pesanan, input harga akhir per item, simpan bukti kirim (unggah foto via UploadThing bila `UPLOADTHING_TOKEN` diisi, atau tempel URL + nama penerima; menandai pesanan selesai), invoice cetak, ekspor CSV, CRUD & duplikat produk (foto produk bisa diunggah via UploadThing atau URL manual), pengaturan toko, ganti password.
- **Notifikasi opsional**: email (Resend) dan webhook n8n dari `lib/notify.tsx`; bila variabel kosong tidak ada yang dikirim dan kegagalannya tidak menggagalkan pesanan.
- **Galeri karya**: `/galeri` membaca daftar di `lib/karya.ts` dan file di `public/karya/` (filter kategori, tampilan foto besar dengan Esc/tombol/geser, fokus keyboard kembali ke foto asal). Selama `public/karya/` kosong, galeri memakai foto produk berlabel "Foto contoh". Cara menambah foto ada di `public/karya/README.md`.
- **Foto & harga contoh**: semua foto produk masih foto contoh Unsplash berlabel "Foto contoh" (`public/sementara/SUMBER.md`), harga ditandai masih contoh. Wajib diganti data asli sebelum produksi.
- **Motion** (sesuai `docs/PRD.md`): zoom hero, fade-in, muncul saat scroll, galeri berjalan (berhenti saat hover), kartu miring + holo (mouse & sentuh), hover kartu, transisi halaman, progress scroll, tombol kembali ke atas, animasi katalog saat filter, blur loading gambar (`BlurImage`), skeleton loading, navigasi bawah di HP. Semua menghormati `prefers-reduced-motion`.

## Struktur

```
app/
  actions/          server action: admin, auth, order, track
  api/              route handler: order, admin/*, uploadthing
  admin/            halaman panel admin
  product/[id]/     detail produk
  order/ track/ shop/ galeri/ about/ contact/ login/
  fonts/            Manrope & Playfair Display lokal (woff2) + SUMBER.md
  layout.tsx template.tsx loading.tsx error.tsx not-found.tsx sitemap.ts robots.ts
components/
  admin/            sidebar, papan pesanan, dialog detail, form produk, pengaturan
  home/             hero, galeri berjalan, tilt highlight
  layout/           header, footer, bottom nav HP, tombol WA melayang
  order/ track/ shop/
  ui/               tombol, input, dialog, blur-image, tilt-card, reveal, scroll-progress, back-to-top, sonner
  emails/           template email notifikasi
lib/
  orders.ts         validasi + penyimpanan pesanan + kode + lacak + serialisasi
  rate-limit.ts     pembatas login & persisten, disimpan di tabel RateLimit
  request-ip.ts     ambil IP klien dari header
  session.ts / session-token.ts   sesi admin (cookie HMAC-SHA256, Web Crypto)
  auth.ts           verifikasi & ganti password admin (bcrypt)
  settings.ts / settings-keys.ts  pengaturan toko (server) & konstanta aman-client
  products.ts admin-data.ts notify.tsx validation.ts constants.ts format.ts types.ts prisma.ts
proxy.ts            penjaga rute /admin dan /login (lapisan tambahan)
prisma/             schema, 3 migrasi (init, order code + custom fields, rate limit), seed.ts
tests/              Vitest: session, orders, admin-routes, login-limit, password-session
docs/               PRD, TSD, TAMBAHAN, OVERVIEW, review-shots/ (bukti review)
public/sementara/   12 foto contoh + SUMBER.md
```

## Keamanan

- **Sesi admin** memakai cookie `admin_session` bertanda tangan HMAC-SHA256 (Web Crypto), berlaku 12 jam, `httpOnly`, `sameSite=lax`, `secure` di produksi.
- **`requireAdmin()`** dipanggil di setiap server action admin (`app/actions/admin.ts`, `app/actions/auth.ts`); halaman admin memeriksa `isAdmin()` di layout. `proxy.ts` hanya lapisan tambahan. `POST /api/admin/change-password` memeriksa cookie sesi sendiri (401 bila tidak valid) dan tetap mewajibkan password saat ini yang benar.
- **UploadThing** (`/api/uploadthing`) memeriksa sesi admin sebelum unggahan diterima (`app/api/uploadthing/core.ts`).
- **Password admin**: `ADMIN_PASSWORD` dari env hanya password awal (dibandingkan timing-safe); setelah diganti, hash bcrypt disimpan di `StoreConfig` dan diutamakan.
- **Pembatasan login**: 5 percobaan gagal / 15 menit per IP (in-memory, cukup untuk satu server Node).
- **Data publik**: validasi Zod di semua input publik; honeypot + rate limit persisten di `lib/orders.ts`; data sensitif tidak pernah dikirim ke `/track`.
- **Temuan review yang belum diperbaiki**: `GET /api/admin/pending-count` belum memeriksa sesi admin dan daftar statusnya berbeda dari dasbor (lihat `point.md`). Perbaiki sebelum produksi.

## Tes

```bash
npm test
```

Menjalankan Vitest (5 file, 23 tes, 27 Des 2026 lulus): `session.test.ts` (token & guard), `orders.test.ts` (pembuatan pesanan, kode, lacak, pembatas), `admin-routes.test.ts` (pending-count 401/200), `login-limit.test.ts` (batas login di tabel `RateLimit`), `password-session.test.ts` (ganti password menggugurkan sesi lama). Tes memakai database dari `DATABASE_URL` di `.env` (siapkan DB dev + migrasi dulu), membuat data ujinya sendiri lalu menghapusnya; `password-session` mengembalikan hash password admin ke kondisi semula.

Cakupan:

- Token sesi: valid diterima; kosong, acak, diubah, atau bertanda tangan palsu ditolak.
- Aksi admin dengan cookie kosong/palsu ditolak (`UnauthorizedError`).
- Pesanan: tersimpan lengkap; isian tidak valid ditolak tanpa menyimpan; honeypot ditolak tanpa memakai kuota IP; batas per IP; tautan WA memakai `6282169512800`.
- Pembatas frekuensi persisten: tersimpan di DB dan memblokir setelah batas.
- Lacak pesanan: kode salah → gagal; hasil tidak memuat telepon, alamat, nama pemesan/penerima.

Verifikasi manual lain: `npx tsc --noEmit`, `npm run lint`, `npm run build`. Hasil uji browser (Playwright, 375px & 1280px) tersimpan di `docs/review-shots/`.

## Dokumen terkait

- `AGENTS.md` — aturan kerja agent
- `docs/PRD.md` — ruang lingkup & kriteria selesai
- `docs/TSD.md` — catatan teknis & daftar bug awal
- `docs/TAMBAHAN.md` — tambahan yang disetujui pemilik (satu jalur pesanan, tes, anti-spam, performa)
- `DESIGN.md` — token warna, huruf, bentuk, motion
- `PLAN.md`, `point.md` — rencana tahap & catatan kemajuan
- `docs/review-shots/` — screenshot & hasil audit review mandiri (sumber `docs/REVIEW.pdf`)
- `docs/BELUM-SELESAI.md` — semua yang masih contoh atau butuh data pemilik
