/**
 * Aturan jadwal kirim (WIB / Asia/Jakarta), dipakai bersama di client dan server.
 *
 * - Jadwal kirim minimal 8 jam dari sekarang.
 * - Jam kirim bebas: jam berapa pun boleh, termasuk di luar jam buka toko.
 *   Bila di luar jam buka, pesanan ditandai "Akan dikonfirmasi lewat WhatsApp".
 * - Jam buka toko yang ditampilkan di situs tetap 08.00–22.00 (lihat settings).
 */
export const ORDER_MIN_LEAD_MINUTES = 8 * 60;

/** Jam buka toko untuk tampilan; bukan batas jam kirim. */
export const OPEN_TIME = "08:00";
export const CLOSE_TIME = "22:00";
export const OPEN_MINUTES = 8 * 60;
export const CLOSE_MINUTES = 22 * 60;

export const MIN_LEAD_MESSAGE = "Jadwal kirim minimal 8 jam dari sekarang.";
export const OUTSIDE_HOURS_NOTE = "Akan dikonfirmasi lewat WhatsApp";

export type ScheduleFieldErrors = { deliveryDate?: string; deliveryTime?: string };

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;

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

/** Apakah jam kirim berada di luar jam buka toko (08.00–22.00 WIB)? */
export function isOutsideStoreHours(time: string): boolean {
    const t = time.trim();
    if (!TIME_RE.test(t)) return false;
    const minutes = minutesOf(t);
    return minutes < OPEN_MINUTES || minutes > CLOSE_MINUTES;
}

/** Jadwal kirim tercepat yang sah: sekarang + jeda minimal, dibulatkan ke 5 menit berikutnya. */
export function earliestDeliverySlot(
    now: Date = new Date(),
    minLeadMinutes: number = ORDER_MIN_LEAD_MINUTES
): { date: string; time: string } {
    const leadMs = Math.max(0, minLeadMinutes) * 60 * 1000;
    const raw = now.getTime() + leadMs;
    // Bulatkan ke atas ke kelipatan 5 menit.
    const step = 5 * 60 * 1000;
    const rounded = Math.ceil(raw / step) * step;
    // Konversi ke komponen WIB dengan menggeser offset lalu membaca komponen UTC.
    const wib = new Date(rounded + WIB_OFFSET_MS);
    const pad = (n: number) => String(n).padStart(2, "0");
    return {
        date: `${wib.getUTCFullYear()}-${pad(wib.getUTCMonth() + 1)}-${pad(wib.getUTCDate())}`,
        time: `${pad(wib.getUTCHours())}:${pad(wib.getUTCMinutes())}`,
    };
}

/**
 * Periksa tanggal + jam kirim:
 * - format tanggal/jam harus benar;
 * - tanggal lampau ditolak;
 * - jadwal harus minimal ORDER_MIN_LEAD_MINUTES (default 8 jam) dari sekarang.
 * Jam kirim bebas: di luar jam buka toko tidak ditolak (cukup diberi catatan di tampilan).
 */
export function validateDeliverySchedule(
    date: string,
    time: string,
    now: Date = new Date(),
    minLeadMinutes: number = ORDER_MIN_LEAD_MINUTES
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

    const lead = Math.max(0, minLeadMinutes) * 60 * 1000;
    if (instant.getTime() < now.getTime() + lead) {
        if (d === today) {
            errors.deliveryTime = MIN_LEAD_MESSAGE;
        } else {
            errors.deliveryDate = MIN_LEAD_MESSAGE;
        }
    }

    return errors;
}
