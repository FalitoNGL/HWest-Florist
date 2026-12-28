import { describe, expect, it } from "vitest";
import { CLOSE_TIME, OPEN_TIME, ORDER_MIN_LEAD_MINUTES, TIME_RANGE_MESSAGE, validateDeliverySchedule } from "@/lib/schedule";

/** Waktu "sekarang" tetap: Senin 15 Juni 2026, 10.30 WIB (03.30 UTC). */
const NOW = new Date("2026-06-15T03:30:00.000Z");
const TODAY = "2026-06-15";
const TOMORROW = "2026-06-16";

describe("validateDeliverySchedule", () => {
    it("konstanta jam buka/tutup dan jeda default sesuai aturan", () => {
        expect(OPEN_TIME).toBe("08:00");
        expect(CLOSE_TIME).toBe("22:00");
        expect(ORDER_MIN_LEAD_MINUTES).toBe(0);
    });

    it("07.59 ditolak (sebelum jam buka)", () => {
        const errors = validateDeliverySchedule(TOMORROW, "07:59", NOW);
        expect(errors.deliveryTime).toBe(TIME_RANGE_MESSAGE);
        expect(errors.deliveryDate).toBeUndefined();
    });

    it("08.00 diterima (batas buka)", () => {
        expect(validateDeliverySchedule(TOMORROW, "08:00", NOW)).toEqual({});
    });

    it("22.00 diterima (batas tutup)", () => {
        expect(validateDeliverySchedule(TOMORROW, "22:00", NOW)).toEqual({});
    });

    it("22.01 ditolak (setelah jam tutup)", () => {
        const errors = validateDeliverySchedule(TOMORROW, "22:01", NOW);
        expect(errors.deliveryTime).toBe(TIME_RANGE_MESSAGE);
    });

    it("jam yang sudah lewat hari ini ditolak", () => {
        // Sekarang 10.30 WIB: 10.29 sudah lewat, 10.31 belum.
        const lewat = validateDeliverySchedule(TODAY, "10:29", NOW);
        expect(lewat.deliveryTime).toMatch(/sudah lewat/i);
        expect(validateDeliverySchedule(TODAY, "10:31", NOW)).toEqual({});
    });

    it("jam tepat sama dengan sekarang masih boleh saat jeda 0", () => {
        expect(validateDeliverySchedule(TODAY, "10:30", NOW)).toEqual({});
    });

    it("tanggal lampau ditolak", () => {
        const errors = validateDeliverySchedule("2026-06-14", "10:00", NOW);
        expect(errors.deliveryDate).toMatch(/sudah lewat/i);
    });

    it("jam di luar rentang pada tanggal lampau tetap melaporkan keduanya", () => {
        const errors = validateDeliverySchedule("2026-06-14", "03:00", NOW);
        expect(errors.deliveryDate).toMatch(/sudah lewat/i);
        expect(errors.deliveryTime).toBe(TIME_RANGE_MESSAGE);
    });

    it("format tanggal atau jam salah ditolak", () => {
        expect(validateDeliverySchedule("15-06-2026", "10:00", NOW).deliveryDate).toMatch(/tidak valid/i);
        expect(validateDeliverySchedule(TOMORROW, "25:00", NOW).deliveryTime).toMatch(/tidak valid/i);
        expect(validateDeliverySchedule(TOMORROW, "", NOW).deliveryTime).toMatch(/tidak valid/i);
    });

    it("jeda minimal pemesanan dihormati", () => {
        // 10.30 sekarang, jeda 60 menit: 11.29 ditolak, 11.30 boleh.
        expect(validateDeliverySchedule(TODAY, "11:29", NOW, 60).deliveryTime).toMatch(/sudah lewat/i);
        expect(validateDeliverySchedule(TODAY, "11:30", NOW, 60)).toEqual({});
    });
});
