import type { ProductTypeValue } from "./constants";

/**
 * Aturan waktu pesan (WIB / Asia/Jakarta), dipakai bersama di client dan server.
 *
 * Tiga kelompok produk:
 * - H-3 : dekorasi (termasuk dekorasi bunga balon), hand bouquet pengantin.
 * - H-1 : semua papan bunga, standing flower, salib, bunga meja, bunga box,
 *         buket uang, buket snack, buket boneka, permintaan custom.
 * - 3 jam : buket bunga segar, buket artifisial, buket wisuda (tergantung stok).
 *
 * Batas pemesanan H-1/H-3 adalah ORDER_CUTOFF_TIME (bawaan 22.00 WIB, bisa diubah
 * admin lewat Pengaturan). Pemesanan setelah jam itu paling cepat lusa.
 * Jam antar bebas 24 jam; jam buka toko (08.00–22.00) tetap hanya informasi toko.
 */
export const ORDER_CUTOFF_DEFAULT = "22:00";

/** Kelompok aturan waktu pesan. */
export type LeadGroup = "H3" | "H1" | "HOURS3";

const H3_TYPES: ProductTypeValue[] = ["DECORATION", "BALLOON_DECORATION", "HAND_BOUQUET"];
const H1_TYPES: ProductTypeValue[] = [
    "BOARD_FLOWER",
    "BOARD_RUSTIC",
    "BOARD_ACRYLIC",
    "STANDING_FLOWER",
    "CROSS_ARTIFICIAL",
    "CROSS_FRESH",
    "TABLE_FLOWER",
    "BUNGA_BOX",
    "BOUQUET_MONEY",
    "BOUQUET_SNACK",
    "BOUQUET_DOLL",
    "CUSTOM",
];
const HOURS3_TYPES: ProductTypeValue[] = ["BOUQUET", "BOUQUET_ARTIFICIAL", "BOUQUET_GRADUATION"];

/** Kelompok aturan untuk sebuah jenis produk; null bila tidak dikenal. */
export function leadGroupOf(type: ProductTypeValue | null | undefined): LeadGroup | null {
    if (!type) return null;
    if (H3_TYPES.includes(type)) return "H3";
    if (H1_TYPES.includes(type)) return "H1";
    if (HOURS3_TYPES.includes(type)) return "HOURS3";
    return null;
}

/** Hari minimal (H-1/H-3) atau jam minimal (kelompok 3 jam). */
export function leadDays(group: LeadGroup): number {
    if (group === "H3") return 3;
    if (group === "H1") return 1;
    return 0;
}

export const MIN_HOURS_FOR_STOCK = 3;
export const STOCK_NOTE = "Tergantung stok, kami pastikan lewat WhatsApp";
export const URGENT_NOTE = "Butuh segera? Hubungi kami lewat WhatsApp.";
export const CUTOFF_MESSAGE = "Batas pemesanan";
export const OUTSIDE_HOURS_NOTE = "Akan dikonfirmasi lewat WhatsApp";

/** Jam buka toko untuk tampilan; bukan batas jam antar. */
export const OPEN_TIME = "08:00";
export const CLOSE_TIME = "22:00";
export const OPEN_MINUTES = 8 * 60;
export const CLOSE_MINUTES = 22 * 60;

export type ScheduleFieldErrors = { deliveryDate?: string; deliveryTime?: string };

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Tanggal hari ini menurut WIB, format YYYY-MM-DD. */
export function jakartaDateString(value: Date = new Date()): string {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(value);
}

/** Jam menurut WIB, format HH:MM (untuk cek jam buka). */
export function jakartaTimeString(value: Date = new Date()): string {
    return new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Jakarta",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
    }).format(value);
}

function minutesOf(time: string): number {
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes;
}

/** Waktu kirim (WIB, UTC+7) sebagai Date; null bila format/tanggal tidak valid. */
export function deliveryInstant(date: string, time: string): Date | null {
    if (!DATE_RE.test(date) || !TIME_RE.test(time)) return null;
    const instant = new Date(`${date}T${time}:00+07:00`);
    return Number.isNaN(instant.getTime()) ? null : instant;
}

/** Tambah hari pada string YYYY-MM-DD (WIB). */
export function addDays(date: string, days: number): string {
    const [y, m, d] = date.split("-").map(Number);
    const base = new Date(Date.UTC(y, m - 1, d) + days * DAY_MS);
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${base.getUTCFullYear()}-${pad(base.getUTCMonth() + 1)}-${pad(base.getUTCDate())}`;
}

/** Apakah jam kirim berada di luar jam buka toko (08.00–22.00 WIB)? */
export function isOutsideStoreHours(time: string): boolean {
    const t = time.trim();
    if (!TIME_RE.test(t)) return false;
    const minutes = minutesOf(t);
    return minutes < OPEN_MINUTES || minutes > CLOSE_MINUTES;
}

/**
 * Tanggal paling cepat yang boleh dipesan untuk kelompok H-1/H-3.
 * Setelah jam batas pemesanan (bawaan 22.00), hari itu dianggap lewat → paling cepat lusa.
 */
export function earliestDate(
    now: Date = new Date(),
    group: LeadGroup = "H1",
    cutoffTime: string = ORDER_CUTOFF_DEFAULT
): string {
    const today = jakartaDateString(now);
    const nowMinutes = minutesOf(jakartaTimeString(now));
    const cutoff = TIME_RE.test(cutoffTime) ? minutesOf(cutoffTime) : minutesOf(ORDER_CUTOFF_DEFAULT);
    const passedCutoff = nowMinutes >= cutoff;
    return addDays(today, leadDays(group) + (passedCutoff ? 1 : 0));
}

/** Tanggal/jam paling cepat yang sah untuk produk ini. */
export function earliestDeliverySlot(
    now: Date = new Date(),
    group: LeadGroup = "H1",
    cutoffTime: string = ORDER_CUTOFF_DEFAULT
): { date: string; time: string } {
    if (group === "HOURS3") {
        // Minimal 3 jam dari sekarang, dibulatkan ke atas ke kelipatan 5 menit.
        const step = 5 * 60 * 1000;
        const rounded = Math.ceil((now.getTime() + MIN_HOURS_FOR_STOCK * 60 * 60 * 1000) / step) * step;
        const wib = new Date(rounded + WIB_OFFSET_MS);
        const pad = (n: number) => String(n).padStart(2, "0");
        return {
            date: `${wib.getUTCFullYear()}-${pad(wib.getUTCMonth() + 1)}-${pad(wib.getUTCDate())}`,
            time: `${pad(wib.getUTCHours())}:${pad(wib.getUTCMinutes())}`,
        };
    }
    return { date: earliestDate(now, group, cutoffTime), time: "10:00" };
}

/** Pesan aturan waktu untuk sebuah kelompok produk. */
export function leadMessage(group: LeadGroup, cutoffTime: string = ORDER_CUTOFF_DEFAULT): string {
    if (group === "HOURS3") return `Minimal ${MIN_HOURS_FOR_STOCK} jam dari sekarang. ${STOCK_NOTE}.`;
    const days = leadDays(group);
    return `Pesan minimal ${days} hari sebelumnya (${group === "H3" ? "H-3" : "H-1"}). Pemesanan setelah pukul ${cutoffTime.replace(":", ".")} paling cepat lusa.`;
}

export type ScheduleOptions = {
    /** Kelompok aturan produk; bawaan H-1 (permintaan custom). */
    group?: LeadGroup;
    cutoffTime?: string;
};

/**
 * Periksa tanggal + jam kirim:
 * - format tanggal/jam harus benar;
 * - tanggal lampau ditolak;
 * - kelompok H-1/H-3: tanggal harus minimal H-1/H-3 (setelah jam batas: lusa);
 * - kelompok 3 jam: waktu harus minimal 3 jam dari sekarang;
 * - jam antar bebas 24 jam.
 */
export function validateDeliverySchedule(
    date: string,
    time: string,
    now: Date = new Date(),
    options: ScheduleOptions = {}
): ScheduleFieldErrors {
    const errors: ScheduleFieldErrors = {};
    const d = date.trim();
    const t = time.trim();

    if (!DATE_RE.test(d) || !deliveryInstant(d, "10:00")) errors.deliveryDate = "Tanggal kirim tidak valid.";
    if (!TIME_RE.test(t)) errors.deliveryTime = "Jam kirim tidak valid (contoh 10:00).";
    if (errors.deliveryDate || errors.deliveryTime) return errors;

    const today = jakartaDateString(now);
    if (d < today) {
        errors.deliveryDate = "Tanggal kirim sudah lewat. Pilih tanggal hari ini atau setelahnya.";
        return errors;
    }

    const instant = deliveryInstant(d, t);
    if (!instant) {
        errors.deliveryDate = "Tanggal kirim tidak valid.";
        return errors;
    }

    const group = options.group ?? "H1";
    const cutoff = options.cutoffTime ?? ORDER_CUTOFF_DEFAULT;

    if (group === "HOURS3") {
        const minInstant = now.getTime() + MIN_HOURS_FOR_STOCK * 60 * 60 * 1000;
        if (instant.getTime() < minInstant) {
            errors.deliveryTime = `Minimal ${MIN_HOURS_FOR_STOCK} jam dari sekarang.`;
        }
        return errors;
    }

    const minDate = earliestDate(now, group, cutoff);
    if (d < minDate) {
        const days = leadDays(group);
        const nowMinutes = minutesOf(jakartaTimeString(now));
        const cutoffMinutes = TIME_RE.test(cutoff) ? minutesOf(cutoff) : minutesOf(ORDER_CUTOFF_DEFAULT);
        const cutoffNote =
            nowMinutes >= cutoffMinutes ? ` Pemesanan setelah pukul ${cutoff.replace(":", ".")} paling cepat lusa.` : "";
        errors.deliveryDate = `Pesan minimal ${days} hari sebelumnya.${cutoffNote}`;
    }

    return errors;
}
