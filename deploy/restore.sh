#!/usr/bin/env bash
# Restore dump .dump ke database percobaan (bukan produksi) dan cek isinya.
# Pemakaian: sudo ./restore.sh /var/backups/hwest-florist/hwest-XXXX.dump
# Database baru: hwest_restore_<timestamp>. Untuk pakai sebagai produksi, lihat
# PANDUAN.md (berhenti layanan, restore ke hwest, mulai lagi).
set -euo pipefail

DEFAULT_TS="$(date +%Y%m%d_%H%M%S)"
DUMP="${1:-}"
TARGET="${2:-hwest_restore_$DEFAULT_TS}"
# Boleh: restore.sh <dump> <target> atau restore.sh <target> <dump>
if [ -n "${2:-}" ] && [[ "$2" == *.dump ]]; then
    DUMP="$2"
    TARGET="${3:-hwest_restore_$DEFAULT_TS}"
fi
[ -f "$DUMP" ] || { echo "Dump tidak ditemukan: $DUMP" >&2; exit 1; }
# Nama database PostgreSQL: huruf kecil, angka, garis bawah saja.
if ! [[ "$TARGET" =~ ^[a-z0-9_]+$ ]]; then
    echo "Nama database tidak valid: '$TARGET'. Pakai hanya huruf kecil, angka, dan _." >&2
    exit 1
fi
if [ "$(id -u)" -eq 0 ]; then
    run_psql() { sudo -u postgres psql -v ON_ERROR_STOP=1 -d postgres "$@"; }
    run_verify() { sudo -u postgres psql -d "$TARGET" "$@"; }
    run_restore() { sudo -u postgres pg_restore --no-owner --no-privileges -d "$TARGET" < "$DUMP"; }
else
    : "${DATABASE_URL:?Set DATABASE_URL (atau jalankan sebagai root) untuk restore non-root.}"
    # pg_restore tidak menerima query ?schema=public di URI.
    DATABASE_URL="${DATABASE_URL//\?schema=public/}"
    BASE_URL="${DATABASE_URL%/*}/$TARGET"
    run_psql() { psql -v ON_ERROR_STOP=1 -d postgres "$@"; }
    run_restore() { pg_restore --no-owner --no-privileges -d "$BASE_URL" "$DUMP"; }
    run_verify() { psql -d "$BASE_URL" "$@"; }
fi

if [ "$(id -u)" -eq 0 ]; then
    if run_psql -tAc "SELECT 1 FROM pg_database WHERE datname='$TARGET'" | grep -q 1; then
        echo "Database $TARGET sudah ada. Pakai nama lain atau hapus manual." >&2
        exit 1
    fi
    run_psql -c "CREATE DATABASE $TARGET"
else
    if ! psql -tAc "SELECT 1 FROM pg_database WHERE datname='$TARGET'" 2>/dev/null | grep -q 1; then
        createdb "$TARGET" || { echo "Gagal membuat $TARGET (perlu izin createdb)." >&2; exit 1; }
    fi
fi
log() { printf '%s\n' "$*"; }
log "Mengembalikan $DUMP -> $TARGET"
run_restore

TABLES=$(run_verify -tAc "SELECT count(*) FROM information_schema.tables WHERE table_schema='public' AND table_type='BASE TABLE'")
ORDERS=$(run_verify -tAc "SELECT count(*) FROM public.\"Order\"" || echo 0)
PAYMENTS=$(run_verify -tAc "SELECT count(*) FROM public.\"Payment\"" || echo 0)
EXPENSES=$(run_verify -tAc "SELECT count(*) FROM public.\"Expense\"" || echo 0)

log "Database percobaan: $TARGET"
log "Tabel public: $TABLES; Order: $ORDERS; Payment: $PAYMENTS; Expense: $EXPENSES"
if [ "${TABLES:-0}" -lt 5 ]; then
    log "PERINGATAN: jumlah tabel terpulihkan rendah; cek dump."
fi
log "Untuk beralih produksi: hentikan layanan, restore ke hwest (PANDUAN.md), mulai layanan."