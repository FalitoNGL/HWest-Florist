# Panduan deploy HWest Florist di VPS Debian 13 (trixie)

Panduan untuk pemula. VPS: 2 vCPU, 2 GB RAM, disk 30 GB, Next.js + PostgreSQL di
sama. Aplikasi Rust nanti berjalan terpisah; Caddy di sini hanya untuk domain ini,
dan port 80/443 dikelola Caddy, tidak dipakai langsung oleh Next.js.

Isi folder `deploy/`:
- `setup-server.sh`: instalasi sistem (satu kali, aman diulang).
- `hwest-florist.service`: layanan systemd di `127.0.0.1:3000`.
- `caddy/florist.caddy.example`: contoh blok Caddy untuk domain situs.
- `nginx/hwest-florist.conf.template`: fallback bila Caddy tidak dipakai.
- `deploy.sh`: deploy rilis baru dengan jaminan versi lama tetap jalan bila gagal.
- `backup.sh`, `restore.sh`, `hwest-backup.service/.timer`: backup harian 14 hari.
- `PANDUAN.md`: file ini.

---

## 1. Kebutuhan dan sebelum mulai

- VPS Debian 13 (trixie), root/SSH kunci, domain `florist.hwest.web.id` (atau subdomain lain).
- Catat IP VPS dari panel penyedia. **Jangan tulis IP ini di repo**; isi saat setting DNS.
- Pastikan kamu punya akun DNS untuk menambah record A.

## 2. DNS A record

Di panel domain, buat record:
- Tipe: `A`
- Nama/host: `florist` (atau `@` jika memakai domain root)
- Nilai: IP VPS
- TTL: 300 detik (bisa diunggah dulu)

Konfirmasi dari komputer lain: `dig +short florist.hwest.web.id` harus menampilkan IP VPS.
Tunggu sampai ada (bisa beberapa menit). Jangan buat sertifikat sebelum DNS benar.

## 3. Masuk dan jalankan setup-server.sh

Masuk sebagai root (atau `sudo -i`). Kloning dulu (setup memakai skrip dari repo,
bukan `/tmp`), lalu jalankan setup dengan `DEPLOY_DIR` menunjuk folder `deploy`
di repo:

```bash
sudo apt update
sudo apt install -y git
sudo mkdir -p /srv/hwest-florist
sudo git clone --depth 1 -b rebuild <URL-REPO> /srv/hwest-florist/repo
sudo DEPLOY_DIR=/srv/hwest-florist/repo/deploy bash /srv/hwest-florist/repo/deploy/setup-server.sh
```

Skrip ini:
- memasang `sudo curl git ufw unattended-upgrades` (Debian bisa belum punya);
- membuat swap 2 GB bila kurang;
- membuat user non-root `hwest`, direktori `/srv/hwest-florist`, `/var/backups/hwest-florist`;
  direktori foto `/srv/hwest-florist/storage/uploads` (0750, milik hwest);
  memakai ulang kepemilikan `hwest` pada repo/rilis yang ada (agar git/npm tidak menolak root-owned);
- memasang Node.js 22 LTS dari NodeSource;
- memasang PostgreSQL dan membatasi ke `localhost` (tidak terbuka internet);
- membuat database `hwest` dan user `hwest`; password DB dan `app.env` (640 root:hwest) hanya dibuat/berubah saat `app.env` belum ada (run ulang tidak menimpa);
- memeriksa Caddy: bila Caddy terpasang, Nginx/certbot tidak dipasang/dinyalakan dan `/etc/caddy/Caddyfile` tidak ditimpa; bila tidak, memasang Nginx/certbot;
- memasang unit `hwest-florist.service`, timer `hwest-backup.timer`, dan `/usr/local/bin/hwest-backup.sh` dari `$DEPLOY_DIR`;
- mendeteksi port SSH aktif (`sshd -T`, bisa lebih dari satu) dan mengizinkan semuanya sebelum `ufw enable`; bila tidak terdeteksi, ufw tidak diaktifkan dan peringatan muncul;
- mengaktifkan pembaruan keamanan otomatis.

Catatan:
- Port SSH tidak di-hardcode: setup membaca `sshd -T`/konfigurasi dan mengizinkan semua port aktif sebelum `ufw enable`. Kalau tidak ada yang terdeteksi, ufw tidak diaktifkan; aktifkan manual setelah memastikan port SSH.
- Skrip **tidak** mematikan login password SSH. Setelah kamu membuktikan login kunci SSH
  berhasil dari dua percobaan/sekali reboot, matikan password SSH **secara manual**:
  set `PasswordAuthentication no` di `/etc/ssh/sshd_config` (atau file drop-in),
  lalu `systemctl reload ssh`. Simpan sesi SSH terbuka saat menguji.
- Skrip aman diulang: swap, user, database, dan `app.env` tidak ditimpa ulang; bila
  `UPLOAD_DIR` belum ada di `app.env`, skrip menambahkan path foto di dalamnya.
- `app.env` berisi rahasia. Jangan commit, jangan kirim ke chat. Bisa dibaca:
  `sudo cat /etc/hwest-florist/app.env`. Ganti `ADMIN_PASSWORD` setelah login pertama.

## 4. Kode dan deploy pertama

Deploy dijalankan sebagai **root**; git, npm, migrasi, seed, dan build dijalankan
otomatis sebagai user `hwest` (`runuser`), hanya `systemctl` dan symlink oleh root.
Jangan jalankan sebagai `hwest` (dia tidak boleh `systemctl restart`).

```bash
sudo bash /srv/hwest-florist/repo/deploy/deploy.sh rebuild
```

Untuk deploy pertama, isikan `SEED=1` agar katalog/settings terisi sebelum build
(halaman `/` dan `/galeri` dipra-render dengan data DB):

```bash
sudo bash -c 'SEED=1 bash /srv/hwest-florist/repo/deploy/deploy.sh rebuild'
```

`deploy.sh`:
1. mengambil branch yang dipilih (default `rebuild`);
2. `npm ci`;
3. `prisma migrate deploy`;
4. build;
5. hanya jika sukses, tukar `current` dan restart layanan;
6. cek HTTP `http://127.0.0.1:3000/shop` (membaca data) DAN database `SELECT 1`,
   dicoba sampai sekitar 60 detik; gagal keduanya → deploy memrollback ke rilis lama.

Bila build/migrasi/health gagal, rilis lama tidak ditukar (atau ditukar kembali),
sehingga versi lama tetap berjalan. Skrip **tidak** menjalankan `db:update-catalog`.

Unit layanan sudah dipasang dan di-enable oleh `setup-server.sh`; jangan menyalin
lagi. Caddy sudah memegang 80/443 dan mengurus TLS; jangan pasang Nginx/certbot
bila Caddy terpasang.

Untuk `florist.hwest.web.id`, jika blok belum ada di `/etc/caddy/Caddyfile`,
tambahkan isi `deploy/caddy/florist.caddy.example` (backup dulu, jangan timpa
seluruh file; Caddy sudah untuk dua subdomain):

```bash
sudo cp /etc/caddy/Caddyfile /etc/caddy/Caddyfile.bak.$(date +%F)
# tambahkan blok dari deploy/caddy/florist.caddy.example, lalu:
sudo caddy validate --config /etc/caddy/Caddyfile
sudo systemctl reload caddy
```

Jika blok sudah ada, cukup pastikan mengarah ke `127.0.0.1:3000`; tidak perlu
mengulang instalasi.

## 5. HTTPS (Caddy)

Caddy sudah memegang 80/443 dan mendapatkan/mengelola sertifikat. Setelah blok
domain diperiksa/tambahan, uji:

```bash
curl -I https://florist.hwest.web.id
curl -I http://florist.hwest.web.id
```

`https` harus 200/301 sesuai halaman dan `http` seharusnya redirect ke `https`.
Caddy memutar ulang sertifikat otomatis; cek `systemctl status caddy` dan log
Caddy bila ada masalah. Jangan memakai certbot di jalur Caddy.

## 6. Kunci Web Push (notifikasi HP) — opsional

Notifikasi admin butuh VAPID. Jika kosong, aplikasi tetap berjalan tanpa notifikasi:
lalu setel kunci dan restart. Cara cepat:

```bash
cd /srv/hwest-florist/current
npx --yes web-push generate-vapid-keys
```

Salin `Public Key` dan `Private Key` ke `/etc/hwest-florist/app.env`
(`VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`), lalu:

```bash
sudo systemctl restart hwest-florist
```

`VAPID_SUBJECT` bisa `mailto:admin@florist.hwest.web.id` (sesuaikan email admin).

## 7. Seed dan data awal

Kalau deploy pertama tidak memakai `SEED=1`:

```bash
cd /srv/hwest-florist/current
set -a; . /etc/hwest-florist/app.env; set +a
npm run db:seed
```

Seed menambah katalog/settings default. Jangan menjalankan `db:update-catalog` sebagai
bagian deploy/update; itu skrip khusus pembaruan katalog, bukan langkah rutin.

## 8. Cek setelah online (urutan)

1. Buka `https://florist.hwest.web.id` — halaman utama dan katalog tampil, HTTPS kunci hijau.
2. Login admin (`/login`) dengan `ADMIN_PASSWORD` awal, lalu **ganti password** di pengaturan.
3. Kirim pesanan uji: satu "Diantar" (buket) dan satu "Ambil di toko"; cek muncul di admin.
4. Unggah foto produk (uji resize; hasil WebP/JPEG valid, bukan PNG berlabel webp).
5. Aktifkan notifikasi di HP (admin), kirim pesanan uji, pastikan terima.
6. Pasang PWA di HP (menu "Pasang/Aktifkan"), periksa notifikasi dan ikon.
7. Cek backup: `sudo systemctl status hwest-backup.timer` dan jalankan
   `sudo /usr/local/bin/hwest-backup.sh` sekali, pastikan file di `/var/backups/hwest-florist`.
8. Cek disk: `df -h /` (sisa aman untuk 30 GB dengan retensi 14 hari).

## 9. Update dan kembali ke versi lama

Update:

```bash
sudo bash /srv/hwest-florist/repo/deploy/deploy.sh rebuild
```

Rollback cepat (bila `deploy.sh` belum mengganti atau perlu versi lama):

```bash
ls -1dt /srv/hwest-florist/releases/*/ | head
sudo ln -sfn <RILIS-LAMA> /srv/hwest-florist/current.new
sudo mv -Tf /srv/hwest-florist/current.new /srv/hwest-florist/current
sudo systemctl restart hwest-florist
```

Catatan: migrasi database tidak otomatis dibalik. Bila update memasang migrasi
yang tidak kompatibel dengan versi lama, hentikan layanan, restore backup, lalu
masuk ke versi lama. Backup sebelum update sangat disarankan.

## 10. Backup, salin keluar, dan restore

Backup manual:

```bash
sudo /usr/local/bin/hwest-backup.sh
```

Timer harian aktif setelah instalasi unit (lihat bawah). File disimpan 14 hari.
Backup mencakup database dan arsip upload (`hwest-YYYYMMDD-HHMMSS.uploads.tar.gz`);
foto/statis lain di kode repo tidak ikut. Folder upload: `/srv/hwest-florist/storage/uploads`.
Setiap backup menghasilkan `.dump` + `.sha256` dan `.uploads.tar.gz` + `.sha256`.

Salin ke luar server (pilih salah satu):

```bash
# rclone: konfigurasi remote sekali di server, mis. gdrive/s3
sudo -u hwest rclone copy /var/backups/hwest-florist remote:hwest-backups/

# rsync ke mesin lain
rsync -avz /var/backups/hwest-florist/ user@lain:/backups/hwest/
```

Restore ke database **percobaan** (aman, tidak menyentuh produksi):

```bash
sudo /srv/hwest-florist/repo/deploy/restore.sh /var/backups/hwest-florist/hwest-XXXX.dump
```

Skrip membuat database `hwest_restore_<timestamp>`, memulihkan, lalu mencetak jumlah
tabel/Order/Payment/Expense. Periksa angkanya; dump kosong akan menandai peringatan.
Foto tidak dipulihkan otomatis. Untuk hasil restore sebagai produksi, setelah DB dipulihkan:

```bash
sudo systemctl stop hwest-florist
sudo tar -xzf /var/backups/hwest-florist/hwest-YYYYMMDD-HHMMSS.uploads.tar.gz -C /srv/hwest-florist/storage
sudo chown -R hwest:hwest /srv/hwest-florist/storage
sudo systemctl start hwest-florist
```

Untuk memakai hasil restore sebagai produksi (berhati-hati):
1. `sudo systemctl stop hwest-florist`
2. `sudo -u postgres dropdb hwest` (setelah backup aman) lalu `createdb -O hwest hwest`
3. `sudo -u postgres pg_restore --no-owner --no-privileges -d hwest <dump>`
4. `sudo systemctl start hwest-florist`, cek halaman/admin.

Unit layanan, timer backup, dan `/usr/local/bin/hwest-backup.sh` sudah dipasang
oleh `setup-server.sh`; tidak perlu menyalin ulang dari `/tmp` (hilang saat reboot).

## 11. Build butuh database?

Ya. `/` dan `/galeri` memakai `getPublicProducts()`/`getSettings()` (Prisma) dan
memiliki `revalidate = 300`, jadi Next mem-pra-render saat build dan butuh database
bisa diakses pada saat build. Urutan yang benar: **migrasi (dan seed pertama) →
build → restart/health**. Karena itu `deploy.sh` menjalankan `prisma migrate deploy`
sebelum build; bila database matikan/gagal, build gagal dan layanan lama tetap jalan.
Health check deploy memakai `curl -fsS http://127.0.0.1:3000/shop` + `psql ... -tAc 'SELECT 1'`
(sampai ~60 detik), bukan `/login`; gagal → rollback.
`/order` dan API dinamis tidak bergantung pada pra-render; server tetap memvalidasi
data terbaru. Setelah pertama kali, perubahan admin tampil melalui `revalidatePath`
atau maksimal 300 detik.

## 12. Keamanan dan disk

- `app.env` rahasia: `chmod 640 root:hwest`, jangan dipasang ke repo, jangan di-commit.
- Jangan simpan password/token/kunci di `PANDUAN.md` atau file repo. Generate di server.
- SSH: pakai kunci, matikan password SSH setelah terverifikasi (manual, bab 3).
- ufw: setup mengizinkan semua port SSH aktif (dari `sshd -T`) plus 80/443 sebelum enable; bila tidak terdeteksi, ufw tidak diaktifkan.
- Disk 30 GB: backup 14 hari + rilis Next bisa memakan ruang; pantau `df -h` dan
  `du -sh /srv/hwest-florist/releases`. Hapus rilis lama (deploy.sh menyimpan ~5).
  Atur journal: `sudo journalctl --vacuum-time=7d`.
- Kunci SSH/backup tidak masuk repo; kalau ragu, buang dan generate ulang.