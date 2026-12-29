import { prisma } from "./prisma";

/**
 * Tanggal tutup toko (libur). Tanggal ini ditolak di form dan server.
 * Pesanan lama tidak berubah.
 */
export const CLOSED_DATE_MESSAGE = "Toko tutup pada tanggal ini. Pilih tanggal lain.";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidDateString(value: string): boolean {
    if (!DATE_RE.test(value)) return false;
    const parsed = new Date(`${value}T00:00:00+07:00`);
    return !Number.isNaN(parsed.getTime());
}

/** Daftar tanggal tutup (urut tanggal), untuk form dan admin. */
export async function getClosedDates(): Promise<{ date: string; reason: string | null }[]> {
    try {
        const rows = await prisma.closedDate.findMany({
            orderBy: { date: "asc" },
            select: { date: true, reason: true },
        });
        return rows;
    } catch (error) {
        console.error("Gagal membaca tanggal tutup:", error);
        return [];
    }
}

/** Apakah tanggal ini tutup? */
export async function isClosedDate(date: string): Promise<{ closed: boolean; reason: string | null }> {
    if (!isValidDateString(date)) return { closed: false, reason: null };
    try {
        const row = await prisma.closedDate.findUnique({ where: { date }, select: { reason: true } });
        return { closed: Boolean(row), reason: row?.reason ?? null };
    } catch (error) {
        console.error("Gagal memeriksa tanggal tutup:", error);
        return { closed: false, reason: null };
    }
}

export type ClosedDateResult = { ok: true } | { ok: false; error: string };

export async function addClosedDate(date: string, reason: string): Promise<ClosedDateResult> {
    if (!isValidDateString(date)) return { ok: false, error: "Tanggal tidak valid." };
    const cleanReason = reason.trim().slice(0, 200);
    if (!cleanReason) return { ok: false, error: "Alasan singkat wajib diisi." };
    try {
        await prisma.closedDate.upsert({
            where: { date },
            update: { reason: cleanReason },
            create: { date, reason: cleanReason },
        });
        return { ok: true };
    } catch (error) {
        console.error("Gagal menambah tanggal tutup:", error);
        return { ok: false, error: "Gagal menyimpan tanggal tutup." };
    }
}

export async function removeClosedDate(date: string): Promise<ClosedDateResult> {
    try {
        await prisma.closedDate.deleteMany({ where: { date } });
        return { ok: true };
    } catch (error) {
        console.error("Gagal menghapus tanggal tutup:", error);
        return { ok: false, error: "Gagal menghapus tanggal tutup." };
    }
}
