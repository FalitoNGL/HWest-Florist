/**
 * Aturan jadwal kirim (WIB / Asia/Jakarta), dipakai bersama di client dan server.
 * Jam toko 08.00–22.00 setiap hari.
 */
export const ORDER_MIN_LEAD_MINUTES = 0;

export const OPEN_TIME = "08:00";
export const CLOSE_TIME = "22:00";
export const OPEN_MINUTES = 8 * 60;
export const CLOSE_MINUTES = 22 * 60;
export const TIME_RANGE_MESSAGE = "Jam kirim harus antara 08.00 dan 22.00 WIB.";

export type ScheduleFieldErrors = { deliveryDate?: string; deliveryTime?: string };

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Tanggal hari ini menurut WIB, format YYYY-MM-DD. */
export function jakartaDateString(value: Date = new Date()): string {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(value);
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

/**
 * Periksa tanggal + jam kirim:
 * - tanggal lampau ditolak;
 * - jam di luar 08.00–22.00 WIB ditolak (08.00 dan 22.00 masih boleh);
 * - jam yang sudah lewat untuk hari ini ditolak;
 * - jeda minimal ORDER_MIN_LEAD_MINUTES (default 0) dari sekarang.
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

    const minutes = minutesOf(t);
    if (minutes < OPEN_MINUTES || minutes > CLOSE_MINUTES) {
        errors.deliveryTime = TIME_RANGE_MESSAGE;
    }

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
            if (!errors.deliveryTime) {
                errors.deliveryTime = "Jam kirim sudah lewat untuk hari ini. Pilih jam berikutnya atau tanggal lain.";
            }
        } else if (!errors.deliveryDate) {
            errors.deliveryDate =
                minLeadMinutes > 0
                    ? `Pesanan paling cepat ${minLeadMinutes} menit dari sekarang.`
                    : "Tanggal kirim sudah lewat.";
        }
    }

    return errors;
}
