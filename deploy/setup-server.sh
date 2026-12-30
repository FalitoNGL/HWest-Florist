#!/usr/bin/env bash
# Satu kali instalasi VPS Debian 13 (trixie) untuk HWest Florist.
# Aman diulang: tiap langkah hanya melakukan kerja bila belum ada.
# Awal masuk sebagai root. Password SSH TIDAK diganti oleh skrip ini.
set -euo pipefail

if [ "$(id -u)" -ne 0 ]; then
    echo "Jalankan sebagai root (sudo ./setup-server.sh)." >&2
    exit 1
fi

export DEBIAN_FRONTEND=noninteractive
APP_USER="hwest"
APP_DIR="/srv/hwest-florist"
ETC_DIR="/etc/hwest-florist"
BACKUP_DIR="/var/backups/hwest-florist"
DEPLOY_DIR="${DEPLOY_DIR:-/srv/hwest-florist/repo/deploy}"

log() { printf '\n==> %s\n' "$*"; }

log "Paket dasar"
apt-get update -y
apt-get install -y sudo curl git ca-certificates gnupg ufw unattended-upgrades util-linux

log "Swap 2 GB (jika belum)"
swap_total_kb=$(awk '/^SwapTotal:/ {print $2}' /proc/meminfo)
if [ "${swap_total_kb:-0}" -lt $((2 * 1024 * 1024)) ]; then
    if [ ! -f /swapfile ]; then
        fallocate -l 2G /swapfile
        chmod 600 /swapfile
        mkswap /swapfile >/dev/null
    fi
    swapon /swapfile 2>/dev/null || true
    if ! grep -q '^/swapfile' /etc/fstab; then
        echo '/swapfile none swap sw 0 0' >> /etc/fstab
    fi
fi
log "Swap aktif: $(swapon --show --noheadings | awk '{print $3" "$4" "$5}' | head -1)"

log "User aplikasi non-root"
if ! id -u "$APP_USER" >/dev/null 2>&1; then
    useradd --create-home --shell /bin/bash "$APP_USER"
fi
install -d -o "$APP_USER" -g "$APP_USER" "$APP_DIR" "$APP_DIR/releases" "$BACKUP_DIR" "$ETC_DIR"
install -d -o "$APP_USER" -g "$APP_USER" -m 0750 "$APP_DIR/storage/uploads"
# Agar repo yang di-clone root tidak membuat git/npm menolak root-owned.
chown -R "$APP_USER:$APP_USER" "$APP_DIR"

log "Node.js 22 LTS (NodeSource)"
if ! command -v node >/dev/null 2>&1 || [ "$(node -v | cut -d. -f1 | tr -d v)" != "22" ]; then
    install -d -m 0755 /etc/apt/keyrings
    curl -fsSL https://deb.nodesource.com/gpgkey/nodesource-repo.gpg.key -o /etc/apt/keyrings/nodesource.asc
    echo "deb [signed-by=/etc/apt/keyrings/nodesource.asc] https://deb.nodesource.com/node_22.x nodistro main" > /etc/apt/sources.list.d/nodesource.list
    apt-get update -y
    apt-get install -y nodejs
fi
node -v
npm -v

log "PostgreSQL hanya di localhost"
apt-get install -y postgresql postgresql-contrib
systemctl enable --now postgresql
PG_VERSION=$(ls /etc/postgresql | sort -V | tail -1)
PG_CONF="/etc/postgresql/${PG_VERSION}/main/postgresql.conf"
if grep -qE '^[#[:space:]]*listen_addresses' "$PG_CONF"; then
    sed -i -E 's/^[#[:space:]]*listen_addresses.*/listen_addresses = '\''localhost'\''/' "$PG_CONF"
else
    printf "\nlisten_addresses = 'localhost'\n" >> "$PG_CONF"
fi
pg_ctlcluster "$PG_VERSION" main reload

DB_NAME="${DB_NAME:-hwest}"
DB_USER="$APP_USER"
if ! sudo -u postgres psql -tAc "SELECT 1 FROM pg_roles WHERE rolname='$DB_USER'" | grep -q 1; then
    sudo -u postgres createuser --createdb "$DB_USER"
fi
if ! sudo -u postgres psql -tAc "SELECT 1 FROM pg_database WHERE datname='$DB_NAME'" | grep -q 1; then
    sudo -u postgres createdb -O "$DB_USER" "$DB_NAME"
fi

# Password DB hanya dibuat/ubah saat app.env belum ada (app.env tidak ditimpa).
if [ ! -f "$ETC_DIR/app.env" ]; then
    DB_PASSWORD=$(openssl rand -base64 36 | tr -dc 'A-Za-z0-9' | cut -c1-40)
    sudo -u postgres psql -v ON_ERROR_STOP=1 -c "ALTER USER "$DB_USER" WITH PASSWORD '${DB_PASSWORD}';"
fi

log "File env aplikasi (rahasia, 640 root:${APP_USER})"
umask 0077
if [ ! -f "$ETC_DIR/app.env" ]; then
    SESSION_SECRET=$(openssl rand -base64 48 | tr -dc 'A-Za-z0-9/+=' | head -c 64)
    ADMIN_PASSWORD=$(openssl rand -base64 24 | tr -dc 'A-Za-z0-9' | cut -c1-20)
    {
        printf 'DATABASE_URL="postgresql://%s:%s@127.0.0.1:5432/%s?schema=public"\n' "$DB_USER" "$DB_PASSWORD" "$DB_NAME"
        printf 'DIRECT_URL="postgresql://%s:%s@127.0.0.1:5432/%s?schema=public"\n' "$DB_USER" "$DB_PASSWORD" "$DB_NAME"
        printf 'SESSION_SECRET="%s"\n' "$SESSION_SECRET"
        printf 'ADMIN_PASSWORD="%s"\n' "$ADMIN_PASSWORD"
        printf 'NEXT_PUBLIC_WA_PHONE=""\n'
        printf 'RESEND_API_KEY=""\n'
        printf 'ADMIN_EMAIL=""\n'
        printf 'N8N_WEBHOOK_URL=""\n'
        printf 'UPLOAD_DIR="%s/storage/uploads"\n' "$APP_DIR"
        printf 'VAPID_PUBLIC_KEY=""\n'
        printf 'VAPID_PRIVATE_KEY=""\n'
        printf 'VAPID_SUBJECT="mailto:admin@hwest.web.id"\n'
    } > "$ETC_DIR/app.env"
    chmod 640 "$ETC_DIR/app.env"
    chown root:"$APP_USER" "$ETC_DIR/app.env"
    log "app.env dibuat. Baca password awal: sudo cat $ETC_DIR/app.env (lalu ganti setelah login)."
else
    log "app.env sudah ada, diabaikan."
    if ! grep -q '^UPLOAD_DIR=' "$ETC_DIR/app.env"; then
        printf 'UPLOAD_DIR="%s/storage/uploads"\n' "$APP_DIR" >> "$ETC_DIR/app.env"
        chown root:"$APP_USER" "$ETC_DIR/app.env"
        chmod 640 "$ETC_DIR/app.env"
        log "UPLOAD_DIR ditambahkan ke app.env."
    fi
fi

if command -v caddy >/dev/null 2>&1 || [ -f /etc/caddy/Caddyfile ]; then
    log "Caddy terdeteksi: lewati Nginx/certbot dan jangan mengubah /etc/caddy/Caddyfile."
else
    log "Nginx dan certbot"
    apt-get install -y nginx certbot python3-certbot-nginx
    systemctl enable --now nginx
fi

log "Memasang unit layanan, timer backup, dan /usr/local/bin/hwest-backup.sh"
for f in hwest-florist.service hwest-backup.service hwest-backup.timer backup.sh; do
    [ -f "$DEPLOY_DIR/$f" ] || { echo "File tidak ditemukan: $DEPLOY_DIR/$f (clone repo dulu atau set DEPLOY_DIR)" >&2; exit 1; }
done
install -m 644 "$DEPLOY_DIR/hwest-florist.service" /etc/systemd/system/
install -m 644 "$DEPLOY_DIR/hwest-backup.service" /etc/systemd/system/
install -m 644 "$DEPLOY_DIR/hwest-backup.timer" /etc/systemd/system/
install -m 755 "$DEPLOY_DIR/backup.sh" /usr/local/bin/hwest-backup.sh
systemctl daemon-reload
systemctl enable hwest-florist
systemctl enable --now hwest-backup.timer

detect_ssh_ports() {
    # Kegagalan sshd -T / grep (mis. conf.d kosong) tidak boleh menghentikan skrip.
    {
        sshd -T 2>/dev/null | awk '/^port[[:space:]]/ {print $2}' || true
        grep -hE '^[[:space:]]*Port[[:space:]]' /etc/ssh/sshd_config /etc/ssh/sshd_config.d/*.conf 2>/dev/null | awk '{print $2}' || true
    } | awk 'NF && $1 !~ /^#/ {print $1}' | sort -u || true
}

SSH_PORTS="$(detect_ssh_ports)"
if [ -z "$SSH_PORTS" ]; then
    log "PERINGATAN: port SSH tidak terdeteksi (sshd -T/konfigurasi). ufw TIDAK diaktifkan."
    log "Aktifkan ufw manual setelah memastikan port SSH, lalu izinkan semua port tersebut."
else
    log "Firewall ufw: izinkan port SSH aktif dan 80/443"
    while IFS= read -r port; do
        [ -n "$port" ] && ufw allow "$port"/tcp >/dev/null
    done <<< "$SSH_PORTS"
    ufw allow 80/tcp >/dev/null
    ufw allow 443/tcp >/dev/null
    ufw --force enable >/dev/null
fi

log "Pembaruan keamanan otomatis"
if [ -f /etc/apt/apt.conf.d/20auto-upgrades ]; then
    sed -i 's/APT::Periodic::Update-Package-Lists "1"/APT::Periodic::Update-Package-Lists "1"/; s/APT::Periodic::Unattended-Upgrade "0"/APT::Periodic::Unattended-Upgrade "1"/' /etc/apt/apt.conf.d/20auto-upgrades
fi
printf 'APT::Periodic::Update-Package-Lists "1";\nAPT::Periodic::Unattended-Upgrade "1";\n' > /etc/apt/apt.conf.d/20auto-upgrades
systemctl enable --now unattended-upgrades

log "Langkah manual (skrip tidak mengotomatisasi ini)"
cat <<EOF
1. Pastikan login dengan kunci SSH berhasil dari mesin lain DUA kali.
2. Baru kemudian matikan login password: edit /etc/ssh/sshd_config (atau file drop-in),
   set PasswordAuthentication no, lalu: systemctl reload ssh.
3. Server memakai Caddy: jangan timpa /etc/caddy/Caddyfile. Gunakan blok
   deploy/caddy/florist.caddy.example (validasi + reload caddy).
   Bila Caddy tidak terpasang dan Nginx dipakai: certbot --nginx -d <domain>.
EOF

log "Selesai. Lanjut: PANDUAN.md (clone repo, env, deploy)."
log "Port app: 127.0.0.1:3000 (Caddy/Nginx yang mempublikasikan)."