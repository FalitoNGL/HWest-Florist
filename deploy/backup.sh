#!/usr/bin/env bash
# Backup harian HWest Florist: pg_dump custom + arsip upload, 14 hari, jaga disk.
# Bisa dijalankan manual; juga dipicu hwest-backup.timer.
# Konfigurasi: /etc/hwest-florist/app.env (DATABASE_URL).
set -euo pipefail

ETC_FILE="/etc/hwest-florist/app.env"
BACKUP_DIR="${BACKUP_DIR:-/var/backups/hwest-florist}"
KEEP_DAYS="${KEEP_DAYS:-14}"
MIN_FREE_GB="${MIN_FREE_GB:-3}"
LOG_TAG="hwest-backup"

log() { printf '%s %s\n' "$(date -Is)" "$*"; }

if [ -f "$ETC_FILE" ]; then
    set -a
    # shellcheck disable=SC1090
    source "$ETC_FILE"
    set +a
fi
: "${DATABASE_URL:?DATABASE_URL belum diisi}"

# pg_dump/psql/pg_restore tidak menerima query ?schema=public di URI.
DATABASE_URL="${DATABASE_URL//\?schema=public/}"

mkdir -p "$BACKUP_DIR"
chmod 700 "$BACKUP_DIR"

if command -v flock >/dev/null 2>&1; then
    exec 9>"$BACKUP_DIR/.lock"
    flock -n 9 || { log "Backup lain sedang berjalan; lewati."; exit 0; }
else
    LOCKDIR="$BACKUP_DIR/.lock.d"
    if ! mkdir "$LOCKDIR" 2>/dev/null; then
        log "Backup lain sedang berjalan; lewati."
        exit 0
    fi
    trap 'rmdir "$LOCKDIR" 2>/dev/null || true' EXIT
fi

FREE_KB=$(df -Pk "$BACKUP_DIR" | awk 'NR==2 {print $4}')
FREE_GB=$((FREE_KB / 1024 / 1024))
if [ "$FREE_GB" -lt "$MIN_FREE_GB" ]; then
    log "PERINGATAN: sisa disk ${FREE_GB}GB (< ${MIN_FREE_GB}GB). Backup tetap dicoba."
fi

STAMP="$(date +%Y%m%d-%H%M%S)"
OUT="$BACKUP_DIR/hwest-$STAMP.dump"
log "Membuka backup ke $OUT"
pg_dump --format=custom --no-owner --no-privileges "$DATABASE_URL" > "$OUT"
if [ ! -s "$OUT" ]; then
    rm -f "$OUT"
    log "GAGAL: dump kosong."
    exit 1
fi
chmod 600 "$OUT"
sha256sum "$OUT" > "$OUT.sha256"

ARTIFACTS=("$OUT" "$OUT.sha256")
UPLOADS_TAR=""
if [ "${BACKUP_UPLOADS:-1}" = "1" ] && [ -n "${UPLOAD_DIR:-}" ] && [ -d "$UPLOAD_DIR" ]; then
    UPLOADS_TAR="$BACKUP_DIR/hwest-$STAMP.uploads.tar.gz"
    log "Mengarsipkan upload: $UPLOAD_DIR"
    tar -czf "$UPLOADS_TAR" -C "$(dirname "$UPLOAD_DIR")" "$(basename "$UPLOAD_DIR")"
    chmod 600 "$UPLOADS_TAR"
    sha256sum "$UPLOADS_TAR" > "$UPLOADS_TAR.sha256"
    ARTIFACTS+=("$UPLOADS_TAR" "$UPLOADS_TAR.sha256")
else
    log "PERINGATAN: upload tidak diarsipkan (UPLOAD_DIR kosong atau tidak ada)."
fi

# Hapus lebih dari KEEP_DAYS (termasuk checksum).
find "$BACKUP_DIR" -maxdepth 1 -type f \
    \( -name 'hwest-*.dump' -o -name 'hwest-*.dump.sha256' \
       -o -name 'hwest-*.uploads.tar.gz' -o -name 'hwest-*.uploads.tar.gz.sha256' \) \
    -mtime +"$KEEP_DAYS" -delete

# Salinan luar (opsional): rclone copy <file> remote:path/hwest-florist/
if command -v rclone >/dev/null 2>&1 && [ -n "${RCLONE_REMOTE:-}" ]; then
    log "Mengirim salinan ke $RCLONE_REMOTE"
    for artifact in "${ARTIFACTS[@]}"; do
        rclone copy "$artifact" "$RCLONE_REMOTE" --no-traverse
    done
fi

log "Selesai. Ukuran dump: $(du -h "$OUT" | cut -f1); sisa disk: ${FREE_GB}GB"