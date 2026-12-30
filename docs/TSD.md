# TSD / SDD
## Arsitektur
Next.js App Router: server action + route handler, Prisma ke PostgreSQL (Supabase), Foto lokal (Sharp), Resend, webhook n8n. Deploy Vercel. Model: User, Product, Order, OrderItem, Delivery, StoreConfig (lihat `prisma/schema.prisma`).

Alur pesanan: form, validasi server, simpan, notifikasi, redirect WA.
Status: PENDING_PAYMENT, PAID, DESIGN_DRAFT, WAITING_APPROVAL, IN_PRODUCTION, READY_TO_SHIP, ON_DELIVERY, COMPLETED, CANCELLED.

## Keamanan (prioritas 1)
- Sesi: cookie httpOnly, secure, sameSite=lax, ditandatangani (HMAC, mis. `jose`) dengan `SESSION_SECRET`, ada kedaluwarsa. Tambah logout.
- Satu fungsi `requireAdmin()` dipanggil di SETIAP server action dan route admin. Proxy/middleware hanya lapisan tambahan.
- Publik hanya: daftar/detail produk, buat pesanan, lacak pesanan, login.
- Password: hash bcrypt di StoreConfig diutamakan; `ADMIN_PASSWORD` env hanya untuk awal. Tanpa default. Login dibatasi percobaannya.
- Key sensitif StoreConfig tidak boleh terbaca dari aksi pengaturan (pakai daftar key yang diizinkan).
- Upload lokal: `/api/uploads` wajib cek admin; file disimpan WebP di UPLOAD_DIR dan diserved `/files/[slug]`.
- Lacak pesanan: kembalikan hanya status, jadwal, item, foto bukti. Tanpa telepon dan alamat lengkap.

## Bug dari pembacaan kode (verifikasi dulu, belum diuji)
1. Ganti password mencari cookie `admin_token`, login membuat `admin_session`.
2. `/api/order` tidak validasi dan tidak menyimpan ucapan, pengirim, jenis, catatan.
3. `createOrder`: field opsional yang tidak dikirim bernilai null dan bisa ditolak Zod `.optional()`.
4. `totalAmount` selalu 0; best seller di-hardcode.
5. Nomor WA checkout dari env, bukan pengaturan admin.
6. `revalidatePath('/catalog')` seharusnya `/shop`.
7. `trackOrder` mengembalikan objek Decimal ke client.
8. Foto bukti disimpan base64; simpan URL (data lama tetap harus tampil).
9. Email penerima di-hardcode; pindahkan ke env.

## Aturan data
Hindari perubahan skema. Data custom order yang tidak punya kolom: buat migrasi aditif di database development dan catat di point.md. Jangan jalankan `migrate dev` atau seed pada database produksi.

## Env
DATABASE_URL, DIRECT_URL, SESSION_SECRET, ADMIN_PASSWORD, NEXT_PUBLIC_WA_PHONE, RESEND_API_KEY, ADMIN_EMAIL, N8N_WEBHOOK_URL, UPLOAD_DIR. Buat `.env.example` tanpa nilai asli.
10. WA resmi (keputusan pemilik): 6282169512800, sesuai Google Maps. Ganti nomor cadangan 6281270121705 di `app/actions/order.ts`, cari nomor lain di seluruh kode, dan samakan pengaturan admin serta `.env.example`.
