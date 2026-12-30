#!/usr/bin/env bash
# Deploy satu rilis baru ke /srv/hwest-florist.
# - Membuka branch, npm ci, migrasi, build di rilis baru.
# - Hanya setelah sukses, symlink current ditukar dan layanan direstart.
# - Bila gagal sebelum pertukaran, versi lama tetap berjalan.
# - Bila restart/health gagal setelah pertukaran, kembali ke rilis lama.
# JALANKAN sebagai user hwest (bukan root) atau root dengan sudo.
# Jangan pernah menjalankan `db:update-catalog` dari skrip ini.
set -euo pipefail

BRANCH="${1:-rebuild}"
BASE="/srv/hwest-florist"
REPO="$BASE/repo"
CURRENT="$BASE/current"
RELEASES="$BASE/releases"
ENV_FILE="/etc/hwest-florist/app.env"
HEALTH_URL="${HEALTH_URL:-http://127.0.0.1:3000/login}"
SEED="${SEED:-0}"
KEEP_RELEASES="${KEEP_RELEASES:-5}"

log() { printf '\n==> %s\n' "$*"; }
die() { printf 'GAGAL: %s\n' "$*" >&2; exit 1; }

[ -d "$REPO/.git" ] || die "Repo belum ada di $REPO. Kloning dulu (lihat PANDUAN.md)."
[ -f "$ENV_FILE" ] || die "Env tidak ditemukan: $ENV_FILE"
mkdir -p "$RELEASES"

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

log "Mengambil branch $BRANCH"
git -C "$REPO" fetch --no-tags origin "$BRANCH"
git -C "$REPO" worktree add --detach "$REL" FETCH_HEAD

cd "$REL"
log "npm ci"
npm ci --no-audit --no-fund

log "Migrasi database (prisma migrate deploy)"
set -a
# shellcheck disable=SC1090
source "$ENV_FILE"
set +a
npx prisma migrate deploy

if [ "$SEED" = "1" ]; then
    log "Seed pertama (SEED=1)"
    npm run db:seed
fi

log "Build"
npm run build

log "Mengikat rilis baru ke current"
ln -sfn "$REL" "$CURRENT.new"
mv -Tf "$CURRENT.new" "$CURRENT"
SWITCHED=1

log "Restart layanan"
systemctl restart hwest-florist

log "Cek kesehatan ($HEALTH_URL)"
HEALTH_OK=0
for _ in $(seq 1 30); do
    if curl -fsS --max-time 3 "$HEALTH_URL" >/dev/null 2>&1; then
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
printf 'Cek: https://%s/ (sesuai domain Nginx)\n' "${DOMAIN:-DOMAIN}"