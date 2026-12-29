import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { addClosedDate, CLOSED_DATE_MESSAGE, getClosedDates, isClosedDate, isValidDateString, removeClosedDate } from "@/lib/closed-dates";

const TEST_DATE = "2031-08-17";
const OTHER_DATE = "2031-12-25";

beforeAll(async () => {
    await prisma.closedDate.deleteMany({ where: { date: { in: [TEST_DATE, OTHER_DATE] } } });
});

afterAll(async () => {
    await prisma.closedDate.deleteMany({ where: { date: { in: [TEST_DATE, OTHER_DATE] } } });
    await prisma.$disconnect();
});

describe("tanggal tutup toko", () => {
    it("format tanggal diperiksa", () => {
        expect(isValidDateString("2026-12-31")).toBe(true);
        expect(isValidDateString("31-12-2026")).toBe(false);
        expect(isValidDateString("")).toBe(false);
    });

    it("alasan singkat wajib diisi", async () => {
        const result = await addClosedDate(TEST_DATE, "   ");
        expect(result.ok).toBe(false);
        if (!result.ok) expect(result.error).toMatch(/alasan/i);
    });

    it("tanggal tidak valid ditolak", async () => {
        const result = await addClosedDate("bukan-tanggal", "libur");
        expect(result.ok).toBe(false);
    });

    it("tambah lalu tanggal itu terdaftar tutup", async () => {
        const added = await addClosedDate(TEST_DATE, "libur nasional");
        expect(added.ok).toBe(true);
        const check = await isClosedDate(TEST_DATE);
        expect(check.closed).toBe(true);
        expect(check.reason).toBe("libur nasional");
        expect((await getClosedDates()).map((entry) => entry.date)).toContain(TEST_DATE);
        expect(CLOSED_DATE_MESSAGE).toContain("Toko tutup");
    });

    it("tanggal lain tidak ikut tutup", async () => {
        expect((await isClosedDate(OTHER_DATE)).closed).toBe(false);
    });

    it("hapus tanggal tutup", async () => {
        const removed = await removeClosedDate(TEST_DATE);
        expect(removed.ok).toBe(true);
        expect((await isClosedDate(TEST_DATE)).closed).toBe(false);
        expect((await getClosedDates()).map((entry) => entry.date)).not.toContain(TEST_DATE);
    });
});
