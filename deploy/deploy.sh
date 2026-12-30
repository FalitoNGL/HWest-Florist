#!/usr/bin/env bash
# Deploy satu rilis baru ke /srv/hwest-florist.
# JALANKAN SEBAGAI ROOT. Git, npm, migrasi, seed, dan build dijalankan sebagai
# user hwest (runuser); hanya systemctl/swap symlink oleh root.
# - Membuka branch, build di rilis baru.
# - Hanya setelah sukses, symlink current ditukar dan layanan direstart.
# - Bila gagal sebelum pertukaran, versi lama tetap berjalan.
# - Bila restart/health gagal setelah pertukaran, kembali ke rilis lama.
# Jangan pernah menjalankan `db:update-catalog` dari skrip ini.
set -euo pipefail

if [ "$(id -u)" -ne 0 ]; then
    echo "Jalankan sebagai root: sudo bash $0 <branch>" >&2
    exit 1
fi

BRANCH="${1:-rebuild}"
BASE="/srv/hwest-florist"
REPO="$BASE/repo"
CURRENT="$BASE/current"
RELEASES="$BASE/releases"
APP_USER="hwest"
ENV_FILE="/etc/hwest-florist/app.env"
SEED="${SEED:-0}"
KEEP_RELEASES="${KEEP_RELEASES:-5}"

log() { printf '\n==> %s\n' "$*"; }
die() { printf 'GAGAL: %s\n' "$*" >&2; exit 1; }

# Health: layanan aktif DAN database menjawab SELECT 1 (tidak memuat data aplikasi).
db_health() {
    command -v psql >/dev/null 2>&1 || return 1
    set -a
    # shellcheck disable=SC1090
    . "$ENV_FILE"
    set +a
    DATABASE_URL="${DATABASE_URL//\?schema=public/}"
    [ "$(psql "$DATABASE_URL" -tAc 'SELECT 1' 2>/dev/null)" = "1" ]
}

[ -d "$REPO/.git" ] || die "Repo belum ada di $REPO. Kloning dulu (lihat PANDUAN.md)."
[ -f "$ENV_FILE" ] || die "Env tidak ditemukan: $ENV_FILE"
[ -f /etc/systemd/system/hwest-florist.service ] || die "Unit layanan belum terpasang; jalankan setup-server.sh dulu."
install -d -o "$APP_USER" -g "$APP_USER" "$RELEASES"
# Repo/rilis yang pernah dibuat root membuat git/npm menolak; pindahkan kepemilikan.
chown -R "$APP_USER:$APP_USER" "$REPO" "$RELEASES"

STAMP="$(date +%Y%m%d-%H%M%S)"
REL="$RELEASES/$STAMP"
PREV="$(readlink -f "$CURRENT" 2>/dev/null || true)"
SWITCHED=0

cleanup_new_release() {
    if [ "$SWITCHED" -eq 0 ]; then
        rm -rf "$REL"
    fi
}
trap cleanup_new_release EXIT

log "Mengambil branch $BRANCH sebagai $APP_USER"
runuser -u "$APP_USER" -- git -C "$REPO" fetch --depth 1 --no-tags origin "$BRANCH"
runuser -u "$APP_USER" -- git -C "$REPO" worktree add --detach "$REL" FETCH_HEAD

# Semua perintah aplikasi berjalan sebagai hwest dengan app.env terisi.
run_hwest() {
    runuser -u "$APP_USER" -- bash -lc '
        set -a
        . /etc/hwest-florist/app.env
        set +a
        cd "$1" || exit 1
        shift
        "$@"
    ' _ "$REL" "$@"
}

log "npm ci"
run_hwest npm ci --no-audit --no-fund

log "Migrasi database (prisma migrate deploy)"
run_hwest npx prisma migrate deploy

if [ "$SEED" = "1" ]; then
    log "Seed pertama (SEED=1)"
    run_hwest env SEED=1 npm run db:seed
fi

log "Build"
run_hwest npm run build

log "Mengikat rilis baru ke current"
ln -sfn "$REL" "$CURRENT.new"
mv -Tf "$CURRENT.new" "$CURRENT"
SWITCHED=1

log "Restart layanan (root)"
systemctl restart hwest-florist

command -v psql >/dev/null 2>&1 || die "psql tidak ditemukan; pasang postgresql-client (setup memasang postgresql)."
log "Cek kesehatan: HTTP /shop + database SELECT 1 (maks ~60 detik)"
HEALTH_OK=0
DEADLINE=$((SECONDS + 60))
while [ "$SECONDS" -lt "$DEADLINE" ]; do
    if systemctl is-active --quiet hwest-florist \
        && curl -fsS --max-time 10 http://127.0.0.1:3000/shop >/dev/null 2>&1 \
        && db_health; then
        HEALTH_OK=1
        break
    fi
    sleep 1
done

if [ "$HEALTH_OK" -ne 1 ]; then
    log "Health check gagal. Mengembalikan rilis lama."
    if [ -n "$PREV" ] && [ -d "$PREV" ]; then
        ln -sfn "$PREV" "$CURRENT.new"
        mv -Tf "$CURRENT.new" "$CURRENT"
        systemctl restart hwest-florist || true
    fi
    die "Deploy dibatalkan; versi lama dipakai bila kembali berhasil."
fi

log "Menghapus rilis lama (kepala $KEEP_RELEASES)"
ls -1dt "$RELEASES"/*/ 2>/dev/null | tail -n +$((KEEP_RELEASES + 1)) | xargs -r rm -rf

log "Deploy selesai: $REL (branch $BRANCH)"
printf 'Cek: https://<domain>/ (sesuai domain Caddy)\n'