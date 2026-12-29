# Catatan HWest Florist (27 Desember 2026)
## Keputusan
1. Bangun ulang di repo github.com/FalitoNGL/HWest-Florist (commit diperiksa: e1e3107), branch kerja `rebuild`.
2. Alasan: tampilan "AI slop", belum memakai awesome-design-md.
3. Airbnb + galeri Pinterest, tema terang.
4. Motion, interaktivitas, dan esensi lama tidak boleh turun.
5. Dokumen: AGENTS, PRD, TSD (gabung SDD), DESIGN, PLAN. BRD masuk PRD.
6. Agent: Hermes. Mode mandiri penuh (keputusan pemilik, menggantikan "berhenti tiap tahap").
7. Usulan Claude yang dimasukkan: admin input harga akhir; galeri dari foto produk.
8. Database: PostgreSQL dev lokal via Docker (`hwest-dev-pg`, port 55432, db `hwest_dev`, user `hwest`). Bukan produksi.
9. Foto sementara: Unsplash disimpan lokal di `public/sementara/bunga-01..12.jpg` + `SUMBER.md`, berlabel "Foto contoh".
10. Font (Manrope, Playfair Display) di-host lokal di `app/fonts/` memakai `next/font/local` karena build `next/font/google` gagal di jaringan ini.
11. Konstanta pengaturan dipisah ke `lib/settings-keys.ts` agar bisa diimpor komponen client tanpa menarik kode server.

## Temuan awal
Celah login dan bug: lihat docs/TSD.md. Dari membaca kode, belum diuji.

## Status (27 Des 2026, sesi lanjutan)
Selesai & terverifikasi lolos `npx tsc --noEmit`, `npm run lint`, `npm run build`:
- Backend Tahap 1–2 (dari sesi sebelumnya): sesi HMAC, `requireAdmin()`, bcrypt `ADMIN_PASSWORD_HASH`, rate-limit login, validasi Zod, `notifyNewOrder` menelan error, kode `HW-…`, WA default `6282169512800`, UploadThing cek admin.
- UI dibangun ulang total (tema terang): `app/layout.tsx`, `app/template.tsx`, komponen `components/ui/*`, `components/layout/*`, `components/home/*`, halaman `/`, `/shop`, `/galeri`, `/product/[id]`, `/order`, `/track`, `/about`, `/contact`, `/login`.
- Panel admin dibangun ulang: layout guard, sidebar + bottom nav, dasbor, papan pesanan (Kanban + detail dialog: harga akhir, status, bukti kirim, invoice), produk (tabel, form tambah/ubah, duplikat, hapus), pengaturan (info toko + ganti password), invoice cetak.
- Halaman status: `app/error.tsx`, `app/loading.tsx`, `app/not-found.tsx`, `app/sitemap.ts` (robots lama dipertahankan, sudah ada).
- Build produksi Next 16.1.0 (webpack) sukses; 27 rute terdaftar.

Selesai (seed, 27 Des 2026):
- `prisma/seed.ts` ditulis ulang: 12 produk contoh berbahasa Indonesia memakai `public/sementara/bunga-01..12.jpg`, harga diberi catatan "masih contoh"; 7 pengaturan bawaan (STORE_NAME, STORE_ADDRESS, OPERATING_HOURS, WHATSAPP_NUMBER 6282169512800, INSTAGRAM_URL, TIKTOK_URL, BUSINESS_EMAIL) hanya dibuat bila belum ada; tidak mengisi `ADMIN_PASSWORD_HASH`.
- Dijalankan ke DB dev (`npm run db:seed`): 12 produk, 7 pengaturan, 0 pesanan. Dijalankan ulang: 12 "Diperbarui", jumlah tetap (idempoten).
- `public/sementara/SUMBER.md` dirapikan (baris bunga-07 sebelumnya rusak/tautan ganda).
- `.env` dipastikan `RESEND_API_KEY` dan `N8N_WEBHOOK_URL` kosong (sesuai AGENTS.md).

Selesai (anti-spam publik, 27 Des 2026):
- Model `RateLimit` + migrasi `20261227010000_rate_limit` (terpasang di DB dev).
- `lib/rate-limit.ts`: `checkPersistentRateLimit()` memakai tabel RateLimit (count + resetAt, upsert/update); bila DB gagal jatuh ke pembatas memori.
- `lib/orders.ts` `createOrderRecord(input, { ip })`: cek honeypot field `website` (ditolak tanpa disimpan) lalu batas 10 pesanan / 10 menit per IP; dipakai bersama oleh server action `/order` (IP dari `headers()`) dan `POST /api/order`.
- `components/order/order-form.tsx`: input honeypot `website` tersembunyi (aria-hidden, tabIndex -1).
- Uji manual DB dev: max=3 → hasil true,true,true,false; baris DB `count: 3`, lalu baris uji dihapus.
- tsc & lint lolos setelah perubahan.

Belum selesai:
- (tidak ada; seluruh permintaan review mandiri dan dokumentasi sudah dikerjakan)

Selesai (docs/REVIEW.pdf, 27 Des 2026):
- `docs/REVIEW.pdf` (30 halaman, ±4 MB) dibuat dari sumber `docs/REVIEW.html` via Playwright (Edge headless) `page.pdf`, A4, 45 gambar termuat (22 publik + 16 admin + 7 alur), 0 gambar rusak.
- Isi: ringkasan & metode; tabel fitur 42 baris dengan status Jalan / Rusak / Belum diuji + bukti; semua screenshot publik, admin, dan alur; perbandingan dengan `main` (37 A / 32 D / 50 M); tabel motion terukur; 4 temuan (B1 pending-count tanpa sesi, B2 UI unggah UploadThing hilang vs main, B3 label 12px di luar daftar ukuran, B4 judul admin 28px & dimensi px non-kelipatan 4) plus catatan B5 keseragaman auth/uji; penilaian jujur DESIGN.md (warna, radius, lebar, komponen, larangan sesuai; tipografi 12px & target sentuh footer 36px menyimpang); daftar belum diuji & kebutuhan pemilik; saran perbaikan; cara mereproduksi.
- Koreksi saat menulis REVIEW: kartu produk ternyata memakai `rounded-card` (14px) sesuai DESIGN; kartu "kontrol" di probe salah memilih elemen `<a>` sehingga radius 0px di `design-probe.json` tidak dipakai sebagai temuan.
- Tidak ada nilai rahasia di HTML/PDF.

Selesai (README.md ditulis ulang, 27 Des 2026):
- `README.md` diganti total (bahasa Indonesia, tanpa nilai rahasia): teknologi, prasyarat, cara menjalankan dengan PostgreSQL lokal via Docker (port 55432), migrasi + seed, build/start, tabel nama env, tabel halaman publik & admin, fitur, struktur folder, keamanan, tes, dokumen terkait.
- Fakta dicek ulang terhadap kode: cookie sesi `httpOnly`/`sameSite=lax`/`secure` di produksi; `POST /api/admin/change-password` memeriksa cookie sesi sendiri (401) walau tidak lewat `requireAdmin()`; `/api/uploadthing` memverifikasi sesi admin; `RESEND_FROM` dipakai kode tetapi belum ada di `.env.example` (dicatat di README); folder `components/features` dan `components/mobile` kosong (tidak dilacak git); `components/emails/order-email.tsx` dipakai `lib/notify.tsx`.

Selesai (tes Vitest, 27 Des 2026):
- `vitest.config.ts` + `tests/session.test.ts` + `tests/orders.test.ts`; script `npm test`; devDependency `vitest@^4.1.12`, `@types/node@^22`.
- `npm test`: 2 file, 15 tes lulus (token sesi & cookie palsu ditolak; aksi admin tanpa login ditolak; pesanan tersimpan lengkap + tautan WA 6282169512800; honeypot ditolak; batas per IP; rate limit persisten di DB; lacak tidak membocorkan telepon/alamat).
- Commit `5c49b8a`, `f231528`, `2d8c057`.

Selesai (bukti review mandiri, 27 Des 2026) — belum di-commit sebelumnya, kini disimpan di `docs/review-shots/`:
- Screenshot Playwright (Edge headless, `next start -p 3100`) 375px & 1280px: 22 file publik (11 halaman x 2) + 16 file admin (8 tampilan x 2, termasuk dialog pesanan) + 7 screenshot alur (`flow/`). Total 42 entri di `shots-log.json`.
- `audit.json`: semua halaman publik & admin status 200 (kecuali `/halaman-yang-tidak-ada-xyz` 404 sesuai harapan); tidak ada overflow horizontal, gambar rusak, atau error konsol (selain 404 yang disengaja); semua gambar `next/image` (srcset, lazy); semua tautan internal 200; tautan WA memakai `6282169512800`.
- Motion terukur: hero `slow-zoom` 18s; marquee `marquee` 38s dan `paused` saat hover; reveal 18 elemen opacity 0 → 0 tersisa setelah scroll; progress scroll 1,4% → 62% → 100%; back-to-top opacity 0 → 1; tilt berubah saat pointer bergerak; hover kartu `translateY(-4px)` + shadow; `prefers-reduced-motion`: zoom/marquee `none`, reveal langsung tampil; transisi halaman (template `opacity` sempat 0). `BlurImage` (blur loading) dan skeleton `loading.tsx` diverifikasi dari kode, belum teramati langsung di browser.
- Alur teruji (`flows*.json`): form `/order` → kode `HW-…` → popup `api.whatsapp.com/send?phone=6282169512800`; `/track?kode=` benar (kode, status, item, foto bukti) dan kode salah → pesan tidak ditemukan; tanpa login `/admin/*` → `/login`; password salah ditolak; login benar → dasbor; papan pesanan: ubah status, simpan harga akhir (total Rp 300.000 di DB), bukti kirim → status `COMPLETED`, lacak menampilkan foto bukti; ekspor CSV (ada kode pesanan); invoice + tombol Cetak memanggil `window.print()`; pengaturan tersimpan; ganti password dengan password saat ini salah ditolak (ganti password sungguhan tidak diuji, sengaja); produk: tambah → tampil di `/shop`, ubah harga, duplikat (`(Salinan)`), hapus; drag & drop papan memindahkan `HW-AJJTSG` dari Selesai ke Siap / diantar (`ON_DELIVERY` di DB).
- `design-probe.json`: Manrope/Playfair, body 16px `#222222`, latar `#FFFFFF`, tombol `#D81B72` radius 8px, kontainer 1200px, chip filter 44px, galeri 2 kolom (HP) / 4 (desktop).
- Database dev saat review: 2 pesanan uji (`HW-5K5QW2` PENDING_PAYMENT, `HW-AJJTSG` ON_DELIVERY); produk uji sudah dihapus; baris RateLimit uji sudah bersih.

Bug/temuan dari review (belum diperbaiki, dicatat untuk REVIEW.pdf):
1. `GET /api/admin/pending-count` tidak memeriksa sesi admin: tanpa login mengembalikan `200 {"count":0}`. Daftar statusnya juga beda dengan `getDashboardAnalytics()` (3 status vs 7 status) sehingga badge sidebar bisa beda dari kartu dasbor.
2. UI unggah UploadThing hilang dibanding `main`: form produk dan bukti kirim hanya menerima URL manual. Backend `/api/uploadthing` masih ada dan terlindungi cek sesi admin.
3. Teks 12px (`text-xs`) dipakai di badge/label (19 elemen di beranda) padahal DESIGN.md menyebut ukuran 14, 16, 20, 24, 32, 48 dan isi minimal 16px.
4. `error.tsx` belum terpicu; `loading.tsx` dan blur loading belum teramati langsung; ganti password sungguhan, notifikasi email/webhook, dan upload file belum diuji.

Selesai (perbaikan review #1 — foto produk lokal, 27 Des 2026):
- `components/ui/blur-image.tsx`: pembungkus kini `absolute inset-0` saat `fill` (selain itu `relative`), `fill` diteruskan ke `next/image`; animasi blur/grayscale tetap. Penyebab foto tidak tampil: pembungkus `relative` tanpa tinggi membuat anak `absolute` berukuran 0.
- Uji `next dev --webpack -p 3101` + Playwright: semua gambar produk di beranda (8), `/shop` (12), `/galeri` (12), detail (1) berukuran > 0 dan `complete` di 375 & 1280. Gambar dekoratif marquee di beranda masih ada yang belum selesai dimuat saat diukur (bukan gambar produk; lazy + animasi).
- `npx tsc --noEmit` exit 0, `npm run lint` bersih.

Selesai (perbaikan review #2 — pending-count, 27 Des 2026):
- `app/api/admin/pending-count/route.ts`: memeriksa `isAdmin()`, tanpa sesi → 401 `{"error":"Tidak terautentikasi"}`; menghitung `status: { notIn: ["COMPLETED","CANCELLED"] }`; error DB → 500 (bukan 200 count 0).
- `lib/admin-data.ts`: hitungan "perlu ditangani" dasbor disamakan memakai filter `notIn` yang sama, jadi badge sidebar dan kartu dasbor cocok.
- Tes baru `tests/admin-routes.test.ts`: tanpa cookie 401, cookie palsu 401, dengan sesi menghitung semua kecuali COMPLETED/CANCELLED (bandingkan dengan hitungan manual Prisma). `npm test`: 3 file, 18 tes lulus.
- Uji dev: `curl /api/admin/pending-count` tanpa cookie → 401.

Selesai sebagian (perbaikan review #3 — unggah UploadThing, 27 Des 2026) — **unggahan BELUM DIUJI**:
- Komponen baru `components/upload/file-upload.tsx`: `UploadDropzone` endpoint `imageUploader` + pratinjau/hapus foto; bila `uploadEnabled` false menampilkan kotak pesan "Unggah foto belum aktif…" (`data-upload-status="disabled"`).
- `components/admin/product-form.tsx` (setelah nama/harga, sebelum kolom URL) dan `components/admin/order-detail-dialog.tsx` bagian "Bukti kirim" memakai komponen itu; input URL manual tetap ada. `uploadEnabled` dihitung di server (`app/admin/products/new/page.tsx`, `app/admin/products/[id]/page.tsx`, `app/admin/orders/page.tsx`) dari `process.env.UPLOADTHING_TOKEN`, diteruskan lewat `OrdersView`.
- Uji dev (Playwright, login admin): `/admin/products/new` menampilkan status `disabled` + kolom `image` ada; dialog detail pesanan berstatus `disabled`. `tsc` 0, lint bersih, `npm test` 18 lulus.
- Belum diuji: unggahan nyata ke UploadThing (token kosong di `.env` dev per aturan). Pratinjau ganda di dialog bukti dihapus (thumbnail FileUpload menggantikan SmartImage).

Selesai (perbaikan review #4 — batas percobaan login di database, 27 Des 2026):
- `lib/rate-limit.ts`: `checkLoginLimit`, `recordLoginFailure`, `clearLoginFailures` kini async dan memakai tabel `RateLimit` (kunci `login:<ip>`, 5 gagal / 15 menit, kunci 15 menit); bila database error jatuh ke peta memori. Ini juga memperbaiki label "login (memori)" di README.
- `app/actions/auth.ts`: ketiga pemanggilan di-await.
- Tes baru `tests/login-limit.test.ts` (4 tes): kunci di kegagalan ke-5 + baris DB count 5; tetap terkunci setelah peta memori dikosongkan; `clearLoginFailures` menghapus baris; jendela kedaluwarsa tidak memblokir. `npm test`: 4 file, 22 tes lulus.
- README diperbarui (anti-spam & batas login di tabel RateLimit).

Selesai (perbaikan review #5 — sesi gugur saat ganti password, 27 Des 2026):
- `lib/session-token.ts`: payload token memuat `pv` (sidik versi password); `createSessionToken(pv)`; `verifySessionToken` tetap murni tanda tangan+exp; baru `readSessionPayload()` mengembalikan payload atau null.
- `lib/auth.ts`: `getPasswordVersion()` = SHA-256 16 hex dari hash bcrypt di `StoreConfig` (atau `env:ADMIN_PASSWORD` bila belum ada) — berubah otomatis saat password diganti.
- `lib/session.ts`: `verifyAdminToken(token)` = tanda tangan+exp lalu `pv` harus sama dengan `getPasswordVersion()`; `isAdmin()` memakainya; `startAdminSession()` membuat token dengan `pv` terkini. Proxy (`proxy.ts`) tetap hanya memakai `verifySessionToken` tanpa database.
- `app/actions/auth.ts` & `app/api/admin/change-password/route.ts`: setelah password berhasil diganti memanggil `startAdminSession()` (sesi baru); route memakai `verifyAdminToken`; `app/api/uploadthing/core.ts` memakai `verifyAdminToken`.
- Tes baru `tests/password-session.test.ts`: ganti password via action → token lama ditolak, cookie sesi baru diset dan valid, `pv` berubah, token tanpa `pv` ditolak; DB dev dikembalikan ke kondisi semula di `afterAll`. `npm test`: 5 file, 23 tes lulus. Login admin di dev (Playwright) masih jalan; README bagian keamanan ditambah.

Selesai (perbaikan review #6 — keterbacaan hero, 27 Des 2026):
- `components/home/home-hero.tsx`: overlay vertikal diperkuat (`from-black/80 via-black/65 to-black/80`) dan ditambah overlay horizontal (`from-black/55 via-black/30 to-transparent`) agar area teks di kiri cukup gelap; paragraf jadi `text-white`, label lokasi `text-white/95`; `animate-slow-zoom` dan `text-shadow-hero` tetap.
- Uji terukur (Playwright, foto latar + gradien dikomposit per piksel lalu kontras dihitung terhadap warna teks): min kontras h1 10,04:1 (375) / 11,78:1 (1280); label 8,1 / 10,65; paragraf 11,82 / 15,13 — semua di atas ambang 3:1 (judul besar) dan 4,5:1 (teks). Animasi `slow-zoom` terdeteksi aktif.

Selesai (perbaikan review #7 — nomor bagian, label 12px, footer 44px, 27 Des 2026):
- `components/order/order-form.tsx`: h2 bagian 4 selalu "4. Data pemesan & penerima"; bagian 3 "3. Ucapan & permintaan" hanya digambar bila ada isinya (`showBagianUcapan`), jadi tidak ada lagi loncat 2 → 4.
- `text-xs` 12px dihapus dari tampilan publik: label produk & badge "Foto contoh" (12→14px) di `product-card.tsx`, badge ukuran status, galeri, tombol bottom nav, `text-xs` di `ui/badge.tsx`, `.sample-badge` di `globals.css`; hasil ukur: 0 elemen teks <14px di beranda (375 & 1280).
- Footer: 5 tautan sosial/cabang & tautan "Punya kode pesanan? Lacak…" dari `min-h-[36px]` → `min-h-[44px]`; diukur 44px pada 375 & 1280 (hanya konten non-tautan berukuran 20px).
- Uji: `/order` kondisi awal tanpa produk terpilih (tanpa bagian ucapan) → 1, 2, 3 Data pemesan; produk meja/buket (dengan bagian ucapan) → 1, 2, 3, 4; `/shop` label 14px; `tsc`/`lint` bersih. Produk uji sementara di DB dev sudah dihapus lagi.

Selesai (verifikasi akhir perbaikan review, 27 Des 2026):
- `npx tsc --noEmit` exit 0; `npm run lint` bersih; `npm test` 5 file / 23 tes lulus; `npm run build` sukses; `npx next start -p 3100` melayani 200.
- Playwright `imgcheck.mjs` (produksi, scroll sampai bawah): gambar produk berukuran > 0 dan `complete` semua — beranda 8, `/shop` 12, `/galeri` 12, detail 1, di 375 dan 1280 (`IMG_CHECK_OK`). Catatan: gambar dekoratif marquee di beranda (bukan gambar produk) sebagian belum selesai dimuat saat diukur (lazy + animasi).
- Screenshot baru 8 file di `docs/review-shots/sesudah/` (home, shop, galeri, product × 375 & 1280).
- Server produksi dimatikan setelah uji (dicek port 3100 kosong).
- Checkbox `docs/PERBAIKAN.md`: 7/7 tercentang (tugas 3 unggah UploadThing belum diuji karena token kosong).
|- README diperbarui: bagian tes (5 file, 23 tes), fitur unggah UploadThing, sesi admin.

Selesai (perbaikan tampilan akhir, 28 Des 2026, branch `rebuild`):
- Hero beranda tanpa lapisan gelap: desktop dua kolom (foto kiri, panel teks terang kanan; HP foto penuh atas teks bawah) dengan `bg-surface`/`text-ink`; badge `absolute left-3 top-3`; `animate-slow-zoom` tetap, dimatikan saat prefers-reduced-motion.
- Galeri HP: foto bersih tanpa lapisan gelap, nama di bawah foto, tombol diganti tautan kecil "Pesan seperti ini" (desktop tetap menampilkan overlay + tombol penuh).
- Kartu produk HP: label kategori hanya ditampilkan jika berbeda (case-insensitive), "Mulai Rp…" satu baris dengan `truncate`, panah `shrink-0`.
- Tombol WhatsApp dan back-to-top di HP diperkecil dan ditempatkan pada satu pembungkus fixed bawah (`pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))]`, `pointer-events-none` + `pointer-events-auto`); `BottomNav` tetap mount; footer `pr-20 sm:pr-0` dengan semua tautan `min-h-[44px]`.
- Verifikasi: `npx tsc --noEmit` exit 0, `npm run lint` bersih, `npm run build` sukses, `npm test` 5 file / 23 tes lulus; halaman `/`, `/shop`, `/galeri` 200.
- Dibuat commit `62f14ba` pada cabang `rebuild` hanya pada 8 file perbaikan tampilan; `docs/TAMPILAN*`, PDF, `tmp-*.mjs`, dan screenshot tidak disertakan.

## Verifikasi
- `npx tsc --noEmit`: lolos (exit 0), 27 Des 2026.
- `npm run lint`: lolos tanpa error (27 Des 2026, setelah perbaikan `set-state-in-effect` di track-client, unused eslint-disable, dan error `require()` di tailwind.config.ts).
- `npm run build`: sukses (27 Des 2026).
- DB dev: 2 migrasi terpasang; Product/StoreConfig/Order masih 0 sebelum seed.

## Kendala
- `next/font/google` gagal saat build (`Cannot read properties of null`) → diganti font lokal `next/font/local`.
- `lib/settings.ts` berisi kode server (`revalidatePath`, prisma) sehingga tidak boleh diimpor komponen client → konstanta dipindah ke `lib/settings-keys.ts`.
- Beberapa turn sebelumnya terputus karena 429; file terakhir sudah diperiksa lengkap.

## Data dari source code dan Google Maps
Jam 08.00-22.00 setiap hari, WA +62 821-6951-2800 (resmi, menggantikan 6281270121705 yang masih tercatat di TSD sebagai bug 10). Instagram `@hwest_florist` (default di `lib/settings.ts`). Facebook `eriano.bagsshop` perlu konfirmasi pemilik.

Selesai (kesan pertama mewah dan elegan, 28 Des 2026, branch `rebuild`):
- Tahap 1 tema (commit `8cae4ea`): latar krem hangat #FBF8F5; aksen tombol berpindah dari pink (#D81B72/#FF2E93) ke merah anggur #A8344C, teks putih di atasnya ~6.5:1; h1/judul bagian serif Bodoni Moda dipasang lokal lewat `next/font/local` (`app/fonts/bodonomoda` — 700 & 900 diunduh dari Google Fonts CSS), Manrope tetap sebagai body; `tailwind.config.ts` `display: ["var(--font-bodoni)"]` dan `brand` token diperbarui; `DESIGN.md` warna & tipografi ditulis ulang; kontras tombol verifikasi ~6.5:1.
- Tahap 2 hero (`0f207a5`, `eca05a9`): `min-h-[100svh]`, foto 58% lebar desktop / 44svh HP (hero diperkirakan ±830px di layar 812px), judul Playfair 40px HP / 64-72px desktop per baris. Masuk lewat CSS tanpa menunggu JS: foto clip-path + zoom turun 0-800ms, judul per baris 150-710ms, teks 520-880ms, tombol 700-1020ms (<=1,2 detik), tombol tetap bisa diklik. Parallax 0-64px hanya desktop (matchMedia), mati saat reduced motion.
- Tahap 3 kategori (`40f0dd9`): chip diganti kartu bergambar besar `aspect-[4/5]`, geser snap di HP (w-72vw), grid 4 kolom desktop, badge "Foto contoh".
- Tahap 4 scroll (`357d48a`, `c1ddcc3`): kartu produk muncul berurutan jeda 50ms sekali; foto galeri terbuka clip-path (Reveal `clip` — pengamat di pembungkus luar karena elemen ber-clip penuh dianggap tidak terlihat oleh IntersectionObserver; perbaikan ini belum diukur ulang di browser); hover zoom foto + angkat kartu hanya `(hover:hover) and (pointer:fine)`; `.rounded-btn:active` skala 0,97. Marquee, tilt, holo, progress scroll tetap.
- Tahap 5 header (`72d2799`): header mengecil h-16 -> h-14 dengan latar `bg-ivory/90` setelah scroll; transisi halaman 200ms, `/admin` dan `/login` tanpa animasi. DESIGN.md Bentuk/Komponen/Motion diperbarui.
- Verifikasi tiap tahap: `npx tsc --noEmit` exit 0, `npm run lint` bersih, `npm test` 5 file / 23 tes lulus, `npm run build` sukses. Pengukuran headless Edge (dijalankan sebelum dua perbaikan kecil terakhir): lebar 375 & 1280 tanpa overflow horizontal, harga tidak terpotong, tombol hero tidak tertutup, header 64 -> 56 saat scroll, parallax desktop aktif (translateY 29,9px di scroll 420), hero 800px di 1280; di 375 hero terukur 927px lalu foto dikecilkan ke 44svh + py-10 (perkiraan ±830px, belum diukur ulang).
- Belum diuji: pemeriksaan visual manual 375px/1280px oleh mata (tidak ada baca gambar di sesi ini) dan rasa animasi di perangkat nyata; amati hero masuk, clip-path galeri, stagger kartu, dan hover zoom.

Selesai (Tahap 1 beranda redesign, 28 Des 2026, branch `rebuild`):
- `DESIGN.md` diperbarui lebih dulu (commit `a1ad0c6`): urutan beranda (hero, "Untuk acara apa?", panel kategori, produk pilihan, cara pesan, lokasi), hero foto tenang `bunga-12`, judul 2 baris tanpa label kecil, empat acara serif, tiga panel kategori, produk pilihan 4 kartu satu lebih besar, label eyebrow dihapus, marquee pindah ke `/galeri`, holo merah anggur.
- Font Bodoni Moda kini dari paket `@fontsource/bodoni-moda` (6 berkas woff2 400-900 di `app/fonts/bodonomoda`, tetap lewat `next/font/local`); berkas ttf lama dihapus (commit `5921018`).
- Hero (commit `2693331`): foto `bunga-12` (bukan mawar pelangi) 32svh HP / 54% lebar desktop, judul `Papan bunga dan buket / di Sagulung` 30px HP (2 baris) dan `clamp(30px,4vw,52px)` desktop dengan `md:whitespace-nowrap`; label "Sagulung, Batam" dihapus; hero `min-h-[calc(100svh-4rem)]` + `pb-20` di HP supaya tombol tidak tertutup bottom nav/tombol WA mengambang.
- "Untuk acara apa?" (commit `0eb5616`): Pernikahan, Wisuda, Peresmian, Duka cita ditulis serif 34px HP / 52px desktop; hover, fokus, atau klik mengganti foto (crossfade 300ms, `AnimatePresence`) dan keterangan + tautan kategori; di HP foto di atas daftar. Data di `lib/home-content.ts` (modul biasa, bukan file `"use client"` — kalau diimpor dari file client, server component dapat referensi proxy dan crash).
- Tiga panel kategori (commit `346e896`): `Papan Bunga`, `Buket`, `Dekorasi Bunga`, tinggi 300px HP / 520px desktop, `md:basis-0` + `md:grow` / `md:grow-[2.4]` saat dipilih (lebar terukur 321/544/255 di 1280). Tombol transparan `aria-pressed` menutupi panel untuk klik/sentuh/keyboard; tautan subkategori (Rustik, Akrilik, Buket Uang, Buket Snack, Bunga Meja, Standing Flower) dan "Lihat semua" di lapisan atas.
- Produk pilihan, cara pesan, lokasi (commit `7b3a9d1`): 4 kartu (pertama `md:flex-[1.7]`, rasio 16:11 HP, tinggi baris 380px desktop; kartu lain 4:5), foto yang sudah dipakai hero/acara/panel disaring agar tidak tampil dua kali; cara pesan 3 langkah bernomor serif + kartu tilt (tanpa foto, gradien tinta-merah anggur, holo `TiltCard` diubah ke rona merah anggur); lokasi + jam + WhatsApp `+62 821-6951-2800` (wa.me) + peta; eyebrow dihapus dari semua judul beranda. `MarqueeGallery` dipindah dari beranda ke `/galeri` (judul serif, tetap berhenti saat hover).
- Uji: `npx tsc --noEmit` exit 0, `npm run lint` bersih, `npm test` 5 file/23 tes lulus, `npm run build` sukses. `next start -p 3105`: `/`, `/shop`, `/galeri`, `/order` 200.
- Ukur headless Edge di produksi: lebar 375/768/1280 tanpa overflow horizontal; tidak ada gambar tinggi 0 atau gagal muat; harga tidak terpotong; judul hero 2 baris (32px per baris di 375); kedua tombol hero di 375x760: `Lihat Katalog` 550-598, `Pesan via WhatsApp` 608-656 (bottom nav mulai 704); lebar panel 1280: 610/255/255 default, 321/544/255 setelah panel kedua difokus keyboard; hover "Peresmian"/"Duka cita" mengganti foto acara ke `bunga-05`/`bunga-09`; foto beranda tanpa duplikat.
- Penilaian visual: hanya hero 375x760 yang sempat dinilai lewat vision (judul 2 baris rapi, tombol utuh, tidak tertutup tombol WA; jarak atas judul agak lega). Screenshot bagian lain belum dinilai mata karena layanan vision 504 (kode 504), hanya diukur DOM.
- Belum dikerjakan: tahap 3-7 (harga ikut pilihan, form pesanan, kartu ucapan buket, galeri karya, pemeriksaan akhir).

Selesai (perbaikan A + Tahap 3 harga ikut pilihan, 28 Des 2026, branch `rebuild`):
- A1 (commit `56e6782`): `BottomNav` dipasang lagi di `app/layout.tsx` (diimpor tapi tidak dirender sejak `62f14ba`). Di HP bottom nav setinggi 56px + safe-area; pembungkus tombol WhatsApp dan ke-atas dinaikkan ke `bottom-[calc(56px+safe+0.75rem)]`, `BackToTop` dipindah ke posisi `fixed` sendiri (kiri bawah, di atas nav; desktop `md:bottom-6`), footer `pb-[calc(4.5rem+safe)]`. Ukur 375x760: nav 703-760, WhatsApp 648-692, ke-atas 648-692, tautan footer terakhir berakhir 668 (di atas nav), tidak ada tumpang tindih.
- A2 (commit `2053fbb`): judul hero tidak terpotong — kolom teks 50% di 768-1280 (54% di xl), ukuran huruf per breakpoint 28/38/44/46px, `nowrap` per baris tetap. Diukur posisi teks (bukan hanya overflow): jarak kanan 19px (375), 25px (768), 47px (1024), 61px (1280), 96px (1440), 74px (1536); 2 baris di semua lebar; `scrollWidth` = lebar layar.
- Bug ikutan yang ditemukan & diperbaiki (bagian dari `d289615`): `app/product/[id]/page.tsx` memakai `motion.div` di server component sejak `41698a2` sehingga halaman detail gagal dirender ("createMotionComponent is on the client"). Blok foto dipisah ke `components/shop/product-photo.tsx` (client).
- Tahap 3, daftar harga (commit `d289615`): `lib/price-options.ts` — satu file berisi pilihan `jenis` dan `ukuran` per jenis produk dengan tambahan harga, semua angka CONTOH; teks penanda `PRICE_OPTIONS_DISCLAIMER` ("Harga contoh, belum harga pasti. Harga akhir dikonfirmasi toko lewat WhatsApp."). `computeUnitPrice` = harga dasar produk + tambahan jenis + tambahan ukuran; `resolveSelection` menolak id tak dikenal dan pilihan milik jenis produk lain. Halaman produk kini punya `ProductOptions` (chip jenis dan ukuran, harga berubah langsung, label harga dasar + penanda contoh, tautan "Pesan Sekarang" membawa `?produk=&jenis=&ukuran=`).
- Form pesanan (commit `819c0d6`): `app/order/page.tsx` meneruskan `jenis`/`ukuran`; `order-form.tsx` menampilkan pilihan yang sama (chip `aria-pressed`), ringkasan "Pilihan" dan estimasi `unitPrice × jumlah`. Server (`lib/orders.ts`): `optionJenis`/`optionUkuran` divalidasi lewat `orderInputSchema`, dihitung ulang dengan `computeUnitPrice` (bukan dari klien), pilihan disimpan di `OrderItem.notes` ("Jenis: …; Ukuran: …") tanpa kolom baru (tanpa migrasi), ikut di pesan WhatsApp ("Pilihan: …"). `/api/order` menerima dua field yang sama.
- Admin (commit `c4115e1`): dialog detail pesanan dan invoice menampilkan "Pilihan: …" di bawah nama item.
- Uji: `npx tsc --noEmit` exit 0, `npm run lint` bersih, `npm test` 6 file/34 tes lulus (9 tes baru di `tests/price-options.test.ts`, 2 tes baru di `tests/orders.test.ts`: harga dihitung ulang di server = 123.000+75.000+200.000 dan pilihan tak dikenal ditolak), `npm run build` sukses.
- Uji alur di browser (produksi `next start -p 3105`, data dev lokal): produk BOARD_FLOWER 450.000 → pilih "Rangkaian premium" jadi Rp 650.000 → pilih "2 × 2,5 m" jadi Rp 1.000.000; tautan membawa `jenis=premium&ukuran=200x250`; form menampilkan chip terpilih, ringkasan "Rangkaian premium, 2 × 2,5 m", estimasi Rp 1.000.000; kirim pesanan qty 2 tersimpan: `OrderItem.price` 1.000.000, `totalAmount` 2.000.000, `notes` "Jenis: Rangkaian premium; Ukuran: 2 × 2,5 m"; admin `/admin/orders` menampilkan "Pilihan: …" dan total Rp 2.000.000; pesan WhatsApp memuat "Pilihan: …". Pesanan uji (HW-QUM7FX, HW-QDZ9EV, HW-JUNJCW, HW-BAUX5F) dan rate-limit `order:tes-*` sudah dihapus lagi.
- Belum diuji: tampilan 375px halaman produk (diukur: tanpa overflow horizontal, harga "Rp 450.000" tampil) dan penilaian visual layar lain Tahap 3; tombol chip pilihan di halaman produk/ form belum diukur tinggi minimal 44px lewat skrip (dipakai `min-h-[44px]` / `.chip`).
- Asumsi: harga tambahan dikarang sebagai CONTOH sesuai instruksi (bukan harga toko); pilihan disimpan di `OrderItem.notes` karena tanpa migrasi DB; produk `CUSTOM` tidak punya pilihan jenis/ukuran (memakai budget).
- Berikutnya: Tahap 4 form pesanan (contoh ucapan, validasi tanggal/jam), Tahap 5 kartu ucapan buket, Tahap 6 galeri karya, Tahap 7 pemeriksaan.

Selesai (perbaikan audit A1-A5 + Tahap 4 form pesanan, 28-29 Des 2026, branch `rebuild`):
- A1 isian form terhapus (commit `1f77072`): React 19 mereset field native setelah `<form action>`. Semua kolom teks di `components/order/order-form.tsx` jadi controlled (`values` state + `setValue`), `quantity`/`productId`/`jenis`/`ukuran` sudah state. `<select>` produk dipulihkan lewat `useRef` + `useEffect` karena prop `value` tidak berubah. Uji browser 1280: isi lengkap (tanggal 2020-01-01, jam 10:30, greeting, target, sender, tema, catatan, data pemesan/penerima, alamat), kirim → ditolak server, semua nilai + pilihan jenis/ukuran + jumlah 3 tetap.
- A2 header 768-900 (commit `5cd4b05`, sudah diverifikasi sebelumnya): nama toko dan tautan tidak patah dua baris.
- A3+A4 tombol pilihan & keterangan harga (commit `bf234aa`): komponen baru `components/shop/option-buttons.tsx` (satu komponen, `.chip-active` sekarang `border-brand bg-brand text-white` = wine #A8344C). Dipakai di `product-options.tsx` dan `order-form.tsx`; baris "Pilihan: ..." dihapus dari halaman produk; `PRICE_CONFIRMED_NOTE` ditambahkan di `lib/price-options.ts` supaya "harga contoh" tidak ditulis dua kali bila deskripsi seed sudah memuatnya. Uji DOM: tombol aktif `rgb(168, 52, 76)`, tinggi 44px, tidak ada baris "Pilihan:", teks "harga contoh" hanya dari deskripsi.
- A5 foto contoh (commit `8300086`): `bunga-06.jpg` (ladang poppy kuning) keluar dari katalog dan beranda. Seed: Buket Bunga Segar → `bunga-12` (buket blush), Buket Uang → `bunga-07` (buket hati), Dekorasi Bunga → `bunga-08` (aula resepsi). Beranda (`lib/home-content.ts`): Pernikahan → `bunga-08`, Wisuda → `bunga-09`, Peresmian → `bunga-03`, Duka cita → `bunga-02`, panel Buket → `bunga-07`, panel Dekorasi → `bunga-11`. Semua foto beranda unik. Foto lain yang kurang cocok (mis. `bunga-04` mawar pelangi untuk Papan Bunga Rustik, `bunga-05` kue untuk Papan Bunga Akrilik, `bunga-10` sepeda untuk Bunga Meja, `bunga-11` florist untuk Standing Flower) DIBIARKAN dan dilaporkan: tidak ada foto pengganti yang lebih cocok di repo.
- Tahap 4 validasi jadwal (commit `7a0dcff`): `lib/schedule.ts` — `ORDER_MIN_LEAD_MINUTES = 0`, `OPEN_TIME 08:00`, `CLOSE_TIME 22:00`, `validateDeliverySchedule(date, time, now, minLeadMinutes)` (tanggal lampau, jam di luar 08.00-22.00, jam lewat hari ini, format). Dipakai di client (`onSubmit` form, pesan di bawah kolom, fokus ke kolom salah) dan server (`lib/orders.ts` memanggil fungsi yang sama; `startOfTodayJakarta` dihapus). `tests/schedule.test.ts`: 11 tes (07.59, 08.00, 22.00, 22.01, jam lewat hari ini, tanggal lampau, format, jeda 60 menit).
- Tahap 4 contoh ucapan (commit `5bdf4b1`): `GREETING_BY_EVENT` di form — chip per acara (Pernikahan, Duka cita, Peresmian, Wisuda, Lainnya), klik mengisi `greetingType`, tetap bisa diedit (input + datalist tetap ada).
- Uji akhir: `npx tsc --noEmit` exit 0, `npm run lint` bersih, `npm test` 7 file/45 tes lulus, `npm run build` sukses. Browser 375 & 1280: `/order` dan halaman produk tanpa overflow horizontal; chip aktif wine; tombol 44px.
- Belum diuji: pesanan sukses end-to-end setelah perubahan Tahap 4 (tidak dikirim karena akan menulis DB dev); tampilan halaman produk/ form di 768px; penilaian visual halaman lain (hanya 375 & 1280 produk/form).
- Asumsi: jam 10.30 tepat = masih boleh saat jeda 0 (batas `>= now`); `ORDER_MIN_LEAD_MINUTES` belum dipakai di UI selain teks bantuan.
- Berikutnya: Tahap 5 kartu ucapan buket, Tahap 6 galeri karya, Tahap 7 pemeriksaan akhir.

Selesai (perbaikan audit lanjutan + Tahap 5-7, 29 Des 2026, branch `rebuild`):
- A1 header 768-1023 (commit `fb3dbcc`): tombol pesan kembali di 768-1023 berlabel "Pesan", "Pesan Sekarang" mulai lg. Diukur 768/800/900/1023/1024: header 65px, nama toko satu baris, 5 tautan satu baris (line-height 20px), tombol tampil.
- A3 produk 768-1023 (commit `f2e75b3`): grid dua kolom mulai md (`md:grid-cols-2`), tombol CTA turun baris di bawah lg (sebelumnya `whitespace-nowrap` meluber ke kanan → overflow horizontal 841px di 768). Diukur 768/800/900/1023/1024: tanpa overflow, harga terlihat (top 305-353), foto 431-588px.
- A2 contoh ucapan (commit `f0c583a`): acara dipilih dulu, contoh hanya untuk acara itu (hemat tinggi di HP), tetap bisa diedit.
- Tahap 5 kartu ucapan (commit `c6709e1`): `lib/card-templates.ts` — templat Wisuda, Ulang tahun, Pernikahan, Terima kasih (contoh, bisa diedit, maks 500 karakter); mode "Pakai templat / Tulis sendiri / Tanpa kartu". Konfirmasi "Ganti / Batal" bila pelanggan sudah mengetik; "Tanpa kartu" mengirim input hidden kosong (sisa teks tidak terkirim); pratinjau kartu di bawah kolom; isian bertahan setelah server menolak (diuji 375px: kartu, pengirim, nama pemesan, mode tetap).
- Label kartu (commit `f4e1173`): "Kartu ucapan: …" di pesan WhatsApp, dialog admin, dan invoice.
- Tahap 6 galeri (commit `160ece7`): `lib/karya.ts` (satu daftar: file, kategori, keterangan; file dicek ada di `public/karya/`), `components/galeri/galeri-client.tsx` (filter kategori, grid masonry, lightbox dengan Esc/tombol/panah, fokus trap + fokus kembali ke pemicu, `role=dialog aria-modal`), `app/galeri/page.tsx`, `public/karya/README.md` (cara menambah, ukuran disarankan, menyamarkan nama/nomor pelanggan). Selama kosong: foto produk berlabel "Foto contoh" + kotak peringatan. Diuji: 12 foto, 10 filter, lightbox buka/geser/Esc/tombol tutup, fokus kembali ke "Perbesar foto: …".
- Tahap 7 periksa: `npx tsc --noEmit` exit 0, `npm run lint` bersih, `npm test` 7 file/45 tes lulus, `npm run build` sukses. Audit 8 halaman x 5 lebar (375/768/1024/1280/1440): tanpa overflow horizontal, gambar tidak bertinggi 0, gambar gagal 0 (setelah lazy termuat), alt kosong hanya 3 gambar dekoratif panel (`aria-hidden`, disengaja). Detail produk & /order 5 lebar: harga tidak terpotong, tombol mengambang tidak menutupi teks/tombol. Alur penuh: pilih produk → pilihan premium + 1,5×2 m (Rp 800.000) → form terisi → simpan (HW-TBE2QC) → tautan WA → lacak (tanpa nama/telepon/alamat) → admin orders (kartu + dialog menampilkan "Rangkaian premium") → invoice (ID asli). Pesanan buket dengan kartu templat Wisuda (HW-KY496L): kartu tersimpan, tampil di WA/admin/invoice. Data uji 2 pesanan + rate-limit sudah dihapus.
- Screenshot baru di `docs/review-shots/redesign/` (Beranda, Katalog, Galeri, Form pesanan, Detail produk @375 & 1280). Penilaian visual: Beranda 375 dan Galeri 1280 lewat vision — rapi, tidak ada gambar rusak, tombol mengambang tidak menutupi teks.
- `docs/BELUM-SELESAI.md` ditulis; README ditambah bagian "Tempat mengganti data" dan galeri.
- Belum diuji: visual halaman lain (katalog, form, detail produk 375/1280) hanya diukur DOM; /track, /contact, /about, /login diukur DOM saja; admin pada 375px tidak diukur lebar; pesanan sukses end-to-end setelah perubahan Tahap 5 hanya diuji sekali di 1280.
- Asumsi: templat kartu contoh buatan sendiri (bukan klaim toko); galeri memakai foto produk selama `public/karya/` kosong; `ORDER_MIN_LEAD_MINUTES` tetap 0.
- Berikutnya: tidak ada tahap tersisa; menunggu data pemilik (lihat docs/BELUM-SELESAI.md).

Selesai (9 item lanjutan, 29 Des 2026, branch `rebuild`):
1. `4cfc850` dasbor: `PAID_STATUSES` di `lib/constants.ts` (PAID, DESIGN_DRAFT, WAITING_APPROVAL, IN_PRODUCTION, READY_TO_SHIP, ON_DELIVERY, COMPLETED; tanpa CANCELLED). `getDashboardAnalytics(now?)` menghitung omzet + best seller hanya dari status dibayar; `unpaidEstimate`/`unpaidOrdersCount` dari PENDING_PAYMENT terpisah. Kartu "Perkiraan belum dibayar" ditambah. Tes baru `tests/dashboard.test.ts` (2 tes) — delta omzet 400.000, pesanan 2, belum dibayar 400.000/1, best seller qty 50 (CANCELLED 9 dan PENDING 5 tidak ikut). `npm test` 8 file/47 tes lulus.
2. `81b9621` foto detail produk dibatasi `max-h-[44vh]` (HP) / `52vh` (sm) / tanpa batas mulai md. Ukur 375x760: photo 332px, h1 top 515, harga top 639 terlihat; 768: 428px; 1280: 688px.
3. `a593531` hapus `<p class="eyebrow">` di 11 halaman + label kategori di detail produk, hapus `.eyebrow` dari globals.css, `mt-1` pada h1 dirapikan. Diukur: 0 `p.eyebrow` di /shop /order /contact /about /track /product /galeri.
4. `5bfccc9` galeri: kotak kuning `bg-amber-50` diganti `p.text-sm.text-subtle` satu baris ("Berlabel Foto contoh — bukan karya HWest Florist."), tinggi 20px di 375 & 1280; 13 badge "Foto contoh" di foto tetap.
5. `ecf1ea7` hapus `seed_error.log`, `seed_error_2.log`, `seed_error_3.log`; `.gitignore` tambah `seed_error*.log`; hapus butir pending-count di `docs/BELUM-SELESAI.md` (route sudah memeriksa `isAdmin()`).
6. `7f6f2bf` logo baru dari `public/brand/`: navbar `logo-mawar-navbar.png` (h-10 = 40px HP, md:h-12 = 48px desktop, w-auto, next/image, alt "HWest Florist"), footer `logo-mawar-lengkap.png` (w-44), `app/icon.png` + `app/apple-icon.png` dari `ikon-mawar-512.png`, metadata icons `/icon.png` & `/apple-icon.png`. Ukur: logo navbar 40x143 (375) / 48x171 (1280), natural 855x240, tanpa overflow.
7. `78c0b28` token warna di `tailwind.config.ts` + `app/globals.css`: brand `#8E2F52` (dark `#74233F`), ivory `#FBF1EF`, ink `#1B1A1A`, gold `#B8893F`, surface `#F7EAE7`, line `#E6D3CE`; `--primary`/`--ring` 339 51% 37%; manifest & themeColor disesuaikan; aksen emas lewat `.rule-gold` + garis atas footer. Kontras terukur: teks di latar 15.65:1, tombol 7.84:1, tautan 7.07:1. Teks emas kecil: 0.
8. `0d280ff` hapus ikon hiasan (Flower2 login/404, ikon kartu dasbor, jam/perisai detail produk, centang form, ikon layanan tentang); ikon fungsional tetap.
9. `32cc16b` + `a239cc8` WhatsApp/TikTok/Facebook/Instagram pakai SVG inline (`components/icons/social.tsx`, path Simple Icons); TikTok tidak lagi pakai ikon telepon. FAB WhatsApp 48px, tautan WhatsApp di beranda min-h 44px; semua tautan sosial 44px.
- Verifikasi akhir: `npx tsc --noEmit` exit 0, `npm run lint` bersih, `npm test` 8 file/47 tes, `npm run build` "Compiled successfully".
- Screenshot baru `docs/review-shots/redesign/` (Beranda/Katalog/Form/Detail/Galeri @375 & 1280). Penilaian visual lewat vision: Beranda 375 rapi (logo, kontras, FAB tidak menutupi), Detail produk 375 — foto, nama, harga terlihat tanpa scroll, foto tidak gepeng, tanpa eyebrow. FAB dicek via DOM: 48px, tidak menabrak tombol/link.
- Belum sempat diperiksa: visual 1280 setelah warna baru (Baru diukur DOM: bodyBg #FBF1EF, tombol #8E2F52, kontras); halaman /contact, /about, /login, /track, admin, /galeri setelah ikon dihapus belum dilihat mata; kontras `text-subtle` #6A6A6A di atas surface #F7EAE7 dihitung 4.60:1 (di atas ivory 4.88:1), belum diukur di browser; 375 untuk /shop dan /order visual belum dicek ulang setelah perubahan ikon.
- Catatan: `themeColor` dan `manifest` sempat ditunda saat commit logo lalu dikembalikan di commit warna; dokumen `docs/PERBAIKAN.md` dan `docs/review-shots/sesudah/*.jpg` masih dirty dari pekerjaan lain (tidak disentuh).

Selesai (logo baru pemilik + ikon tab, 29 Des 2026, branch `rebuild`):
- `28e10c1`: `app/icon.png` (512x512, bulat burgundy monogram HW putih) dan `public/brand/logo-mawar-navbar.png` (997x308) dari pemilik ikut di-commit; gambar tidak diubah.
- Navbar: `width={997} height={308}` di `components/layout/site-header.tsx`; tinggi tampil tetap 40px HP (h-10) dan 48px desktop (md:h-12), `w-auto object-contain`. Diukur setelah cache `.next/cache/images` dihapus: 375 -> 40x129, 768/1280 -> 48x155, natural 997x308, header 65px, tanpa overflow.
- Halaman login: logo `public/brand/logo-mawar-lengkap.png` (w-40, 160x106) di atas judul "Masuk admin", teks "HWest Florist" duplikat dihapus.
- Sidebar admin: logo `logo-mawar-navbar.png` (h-9, 117x36) menggantikan ikon tas `ShoppingBag` di kepala sidebar; teks "Panel admin" tetap di kanan. Ikon `ShoppingBag` di nav "Produk" tetap (fungsional).
- Ikon tab: metadata `icons` di `app/layout.tsx` dihapus (Next.js memakai file konvensi `app/icon.png`, apple tetap `app/apple-icon.png`); manifest `icons` kini hanya `/icon.png` 512x512; `public/icon-192.png`, `public/icon-512.png`, `public/logo-icon.ico`, `public/logo-icon.jpg` dihapus karena tidak dirujuk lagi. Hasil `curl /`: `<link rel="icon" href="/icon.png?...">` dan `<link rel="apple-touch-icon" href="/apple-icon.png?...">`.
- Verifikasi: `npx tsc --noEmit` exit 0, `npm run lint` bersih, `npm test` 8 file/47 tes lulus, `npm run build` "Compiled successfully". Penilaian visual lewat vision: login 375 (logo rapi, proporsional, tidak gepeng), sidebar admin 1280 (logo menggantikan ikon tas, "Panel admin" utuh), header beranda 375 (logo proporsional, tidak menabrak tombol menu).
- Belum sempat diperiksa: halaman admin versi HP (`AdminBottomNav` tidak memakai logo jadi tidak diubah), tampilan login 1280 lewat mata (hanya diukur DOM 160x106), cache gambar harus dihapus manual (`rm -rf .next/cache/images`) agar next/image memakai file logo baru — sudah dilakukan di sini, catat untuk deploy.
- Catatan: `docs/PERBAIKAN.md`, `docs/review-shots/sesudah/*.jpg`, `docs/TAMPILAN*`, `docs/PROMPT-REDESIGN.md`, `docs/review-shots/tampilan/` masih dirty/untracked dari pekerjaan lain (tidak disentuh).

Selesai (lambda + teks logo, 29 Des 2026, branch `rebuild`, commit `a798e8b`):
- `public/brand/logo-mawar-lambang.png` (497x260) = potongan lambang HW dari `logo-mawar-navbar.png` (bbox 24..520 x 24..283) lewat sharp `.extract`, tanpa digambar ulang; dicek piksel hasil potong identik dengan area asli.
- Navbar (`components/layout/site-header.tsx`): `Image` lambang 497x260, `h-10` (40px) HP / `md:h-11` (44px) desktop, alt kosong (dekoratif karena teks di sebelahnya), plus `<span>` "HWest Florist" `font-display text-base md:text-xl` (16px/20px) `text-brand`. Diukur 375: img 76x40, teks 16px rgb(142,47,82) bodoniModa, header 65px, link 44px, tidak tumpang tindih; 768/1280: img 84x44, teks 20px, tanpa overflow.
- Sidebar admin (`components/admin/sidebar.tsx`): lambang 497x260 `h-8` (61x32) + teks "HWest Florist" 16px `font-display text-brand`, "Panel admin" 12px di bawahnya; diukur 1280: tanpa overlap/overflow di sidebar.
- `public/manifest.json`: `"purpose": "any"` (sebelumnya "any maskable"), ikon tetap `/icon.png`.
- Tanpa overflow di 24 kombinasi (9 halaman x 375/768/1280).
- Verifikasi: tsc exit 0, lint bersih, vitest 8 file/47 tes lulus, build "Compiled successfully".
- Belum: penilaian visual lewat vision untuk header/lambang/sidebar — API vision balas 504 tiga kali (retryable, diminta tunggu 120 dtk); sudah ditunggu dan tetap 504, jadi penilaian visual belum dilakukan. Yang terverifikasi hanya ukuran DOM dan piksel potongan.
- Catatan: `docs/PERBAIKAN.md`, `docs/review-shots/sesudah/*.jpg`, `docs/TAMPILAN*`, `docs/PROMPT-REDESIGN.md`, `docs/review-shots/tampilan/` masih dirty/untracked dari pekerjaan lain (tidak disentuh).

Selesai (10 item lanjutan, 29 Des 2026, branch `rebuild`):
1. `fe80567` jeda kirim 8 jam + jam bebas: `ORDER_MIN_LEAD_MINUTES = 480`; batas 08.00–22.00 dihapus dari validasi (`validateDeliverySchedule` hanya cek format, tanggal lampau, dan jeda 8 jam); `isOutsideStoreHours`, `OUTSIDE_HOURS_NOTE` ("Akan dikonfirmasi lewat WhatsApp"), `earliestDeliverySlot` (sekarang + 8 jam, dibulatkan ke 5 menit). Form `/order`: aturan ditulis di bawah input, tanggal/jam terisi otomatis (effect, sekali), catatan luar jam buka di fieldset dan ringkasan; pesan WA juga menyebut catatan itu. `tests/schedule.test.ts` ditulis ulang 17 tes (07.59/08.00 ditolak, 18.29 ditolak, 18.30 diterima, 22.01 dan 00.00 diterima, slot otomatis). `tests/orders.test.ts` lulus (tanggal besok).
2. `d255da5` papan bunga biasa: `BOARD_FLOWER` → `jenis: []`, `ukuran: 1-papan (+0) / 1-gandeng (+100.000)`; seed harga dasar 150.000 untuk 3 produk (Ucapan Selamat, Duka Cita, Grand Opening) + deskripsi menyebut 1 papan Rp150.000 / 1 gandeng Rp250.000; `npm run db:seed` dijalankan (DB lokal: 3 produk jadi 150000, produk lain tidak berubah); `tests/board-flower-price.test.ts` (6 tes); 2 tes `price-options.test.ts` dipindah ke BOARD_RUSTIC.
3. `ac015d5` `DELIVERY_NOTE` "Antar ke seluruh Batam. Gratis ongkir untuk papan bunga." di beranda (bagian lokasi), detail produk hanya `BOARD_TYPES`, dan ringkasan form hanya `isBoard`.
4. `112cd80` token `wa #15803D` / `wa-dark #0F642F` di tailwind; varian tombol `wa`; dipakai di hero "Pesan via WhatsApp", "Tanya via WhatsApp", "Buka WhatsApp" setelah pesan, "Tanya dulu" (kartu tilt), FAB, dan lencana WhatsApp di halaman kontak. Ikon WhatsApp di footer tetap (warna brand).
5. `aa1c990` `FloatingWhatsapp` ditulis ulang: ketukan pertama membuka kartu (role=dialog, teks "Halo! Ada yang mau ditanyakan? Kami bantu lewat WhatsApp.", tombol "Lanjut ke WhatsApp" satu-satunya tautan wa.me, tombol tutup, Esc, ketuk luar); drag dengan pointer events (ambang 6px, drag tidak dianggap klik), menempel kiri/kanan, clamp di bawah header dan di atas BottomNav, `localStorage` dalam try/catch; `fab-side.ts` (event ke BackToTop agar naik saat FAB di kiri); wrapper lama di `app/layout.tsx` dihapus. Diuji 375/1280: kartu tidak tumpang tindih, kartu utuh di dalam layar, posisi diingat setelah reload, keyboard Enter membuka kartu.
6. `0d76326` `ACARA` jadi 8 (Pernikahan, Lamaran & anniversary, Ulang tahun, Kelahiran & aqiqah, Wisuda, Peresmian, Pelantikan, Duka cita) dengan foto/kategori/cta; `untuk-acara.tsx` 2 kolom di HP; `GREETING_BY_EVENT` di `lib/home-content.ts` (8 acara + Lainnya, 2 contoh tiap acara) dipakai form pesanan.
7. `e9d4bf1` `CATEGORY_ORDER` + `productTypeRank` di constants; filter katalog dan galeri: Semua, Papan Bunga, Papan Rustik, Papan Akrilik, Buket, lalu lainnya; urutan default `getPublicProducts` dan sort "Terbaru" di ShopClient: papan dulu, lalu buket, lalu lainnya.
8. `33489b1` label kategori kecil tampil di semua kartu produk (sebelumnya disembunyikan bila nama = kategori).
9. `a5dc654` `public/og-image.jpg` 1200x630 (logo lengkap di tengah, latar #FBF1EF) + `openGraph.images` dan `twitter.card: summary_large_image` di `app/layout.tsx`. Dicek dengan vision: latar krem, logo utuh.
10. `e932811` teks developer diganti kalimat pelanggan ("Foto contoh, bukan hasil karya kami.") di beranda, katalog, galeri, marquee; `SAMPLE_NOTE` di seed diubah dan seed dijalankan ulang; label "Foto contoh" di foto tetap.
- Perbaikan kecil sesudahnya: `4e65a44` teks aturan jadwal (WhatsApp kapital), `f246d4f` 2 kolom acara rata (h-full, text-lg; 4 baris sejajar diukur), `fad53dd` label opsi produk default dipendekkan agar tidak terpotong di 375px.
- Verifikasi akhir: `npx tsc --noEmit` exit 0, `npm run lint` bersih, `npm test` 9 file/59 tes lulus, `npm run build` "Compiled successfully". Overflow 27 kombinasi (9 halaman x 375/768/1280): 0. Pesanan uji lewat browser 1280: Papan Bunga Ucapan Selamat, 1 gandeng → Rp250.000, jadwal otomatis 2026-12-30 05:35 dengan "Akan dikonfirmasi lewat WhatsApp", ringkasan memuat teks ongkir, tersimpan `HW-S7DCTA` + tautan WA; data uji dihapus. Vision: beranda 375 (tombol WA hijau, logo rapi), acara 375 (8 acara 2 kolom), order 375, detail produk 1280 (ongkir, ukuran 1 papan/1 gandeng, tombol hijau), og-image.
- Belum sempat diperiksa: visual 1280 untuk beranda, katalog, form, galeri setelah perubahan ini (hanya DOM: overflow 0); admin dan /track /contact /about /login tidak dilihat mata; drag FAB dengan jari sungguhan (diuji dengan mouse/pointer events); kartu FAB saat FAB di kiri bawah pada HP sangat pendek (<=480px); tombol WhatsApp di halaman kontak dan "Tanya dulu" tidak dilihat mata.
- Catatan: `docs/PERBAIKAN.md`, `docs/review-shots/sesudah/*.jpg`, `docs/TAMPILAN*`, `docs/PROMPT-REDESIGN.md`, `docs/review-shots/tampilan/` masih dirty/untracked dari pekerjaan lain (tidak disentuh).

Selesai (`docs/TAMPILAN.pdf` final, 30 Des 2026, branch `rebuild`, kode aplikasi tidak diubah):
- `docs/TAMPILAN.pdf`: **36 halaman** A4 landscape (841,92×594,96 pt) = 35 halaman gambar + 1 halaman "Catatan pembuat". Desktop 1280: 1 gambar per halaman (22 halaman). HP 375: maksimal 3 potongan berdampingan (13 halaman, 33 potongan). Judul tiap halaman: nama halaman + lebar + nomor potongan + nomor halaman (mis. "Beranda · 375 px · potongan 1–3 dari 9 · halaman 01/36").
- Screenshot diambil ulang dari build produksi lokal (`next start`, port 3001, HEAD `a5dc654`) dengan Playwright msedge: 14 file full-page (6 halaman publik × 375/1280 + 2 admin @1280), tanpa overflow horizontal, 0 gambar rusak; ada di `docs/review-shots/tampilan/` + `full.json`.
- Uji: `pdfinfo` 36 halaman A4 landscape; `pdftotext` judul ada di tiap halaman; `pdfimages -list` 56 gambar (3/1/2 sesuai susunan); `pdftoppm` 36 halaman ter-render, ink 0,41%–12%, **tidak ada halaman kosong** (5 halaman berink rendah karena tampilannya memang polos: Form/Login; dicek di sumber gambar). Generator PDF: `hwest-review/build-pdf.mjs` (scratch), sumber gambar `docs/review-shots/tampilan/`.
- **Kendala:** tree working belum bisa `npm run build` (`order-form.tsx` memasang `PRICE_OPTIONS_DISCLAIMER` yang tidak lagi diekspor oleh refactor `lib/price-options.ts`; TS error `jenis` di `order-form`/`orders`/test) → PDF memakai build commit `a5dc654`; refactor harga belum ikut gambar. API vision tidak tersedia (kredit habis), sehingga tata letak diperiksa lewat metadata PDF, teks per halaman, dan piksel hasil render — bukan penilaian visual mata.
- Belum diuji: penilaian visual manusiawi PDF; ulang buat PDF setelah refactor harga selesai agar `/order` dan harga ikut tampil.
- Server matikan setelah verifikasi.
