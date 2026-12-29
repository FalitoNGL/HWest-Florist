import { describe, expect, it } from "vitest";
import {
    CLOSE_TIME,
    earliestDeliverySlot,
    isOutsideStoreHours,
    MIN_LEAD_MESSAGE,
    OPEN_TIME,
    ORDER_MIN_LEAD_MINUTES,
    OUTSIDE_HOURS_NOTE,
    validateDeliverySchedule,
} from "@/lib/schedule";

/** Waktu "sekarang" tetap: Senin 15 Juni 2026, 10.30 WIB (03.30 UTC). */
const NOW = new Date("2026-06-15T03:30:00.000Z");
const TODAY = "2026-06-15";
const TOMORROW = "2026-06-16";

describe("validateDeliverySchedule (jeda 8 jam, jam fleksibel)", () => {
    it("konstanta jeda 8 jam; jam buka toko tetap 08.00–22.00", () => {
        expect(ORDER_MIN_LEAD_MINUTES).toBe(8 * 60);
        expect(OPEN_TIME).toBe("08:00");
        expect(CLOSE_TIME).toBe("22:00");
    });

    it("07.59 ditolak (sebelum jeda 8 jam)", () => {
        const errors = validateDeliverySchedule(TODAY, "07:59", NOW);
        expect(errors.deliveryTime).toBe(MIN_LEAD_MESSAGE);
    });

    it("08.00 ditolak (tepat 8 jam belum cukup: butuh 18.30)", () => {
        const errors = validateDeliverySchedule(TODAY, "08:00", NOW);
        expect(errors.deliveryTime).toBe(MIN_LEAD_MESSAGE);
    });

    it("22.00 diterima (jauh di atas jeda)", () => {
        expect(validateDeliverySchedule(TODAY, "22:00", NOW)).toEqual({});
    });

    it("22.01 diterima (jam kirim bebas, di luar jam buka tidak ditolak)", () => {
        expect(validateDeliverySchedule(TODAY, "22:01", NOW)).toEqual({});
    });

    it("jam di luar jam buka dini hari diterima (00.00 besok)", () => {
        expect(validateDeliverySchedule(TOMORROW, "00:00", NOW)).toEqual({});
    });

    it("18.29 ditolak, 18.30 diterima (batas tepat 8 jam)", () => {
        expect(validateDeliverySchedule(TODAY, "18:29", NOW).deliveryTime).toBe(MIN_LEAD_MESSAGE);
        expect(validateDeliverySchedule(TODAY, "18:30", NOW)).toEqual({});
    });

    it("jam yang sudah lewat hari ini ditolak dengan pesan jeda", () => {
        const errors = validateDeliverySchedule(TODAY, "09:00", NOW);
        expect(errors.deliveryTime).toBe(MIN_LEAD_MESSAGE);
    });

    it("tanggal lampau ditolak", () => {
        const errors = validateDeliverySchedule("2026-06-14", "10:00", NOW);
        expect(errors.deliveryDate).toMatch(/sudah lewat/i);
    });

    it("format tanggal atau jam salah ditolak", () => {
        expect(validateDeliverySchedule("15-06-2026", "10:00", NOW).deliveryDate).toMatch(/tidak valid/i);
        expect(validateDeliverySchedule(TOMORROW, "25:00", NOW).deliveryTime).toMatch(/tidak valid/i);
        expect(validateDeliverySchedule(TOMORROW, "", NOW).deliveryTime).toMatch(/tidak valid/i);
    });

    it("jeda minimal bisa diubah lewat parameter", () => {
        expect(validateDeliverySchedule(TODAY, "11:29", NOW, 60).deliveryTime).toBe(MIN_LEAD_MESSAGE);
        expect(validateDeliverySchedule(TODAY, "11:30", NOW, 60)).toEqual({});
    });
});

describe("isOutsideStoreHours", () => {
    it("jam di dalam 08.00–22.00 bukan di luar jam buka", () => {
        expect(isOutsideStoreHours("08:00")).toBe(false);
        expect(isOutsideStoreHours("12:30")).toBe(false);
        expect(isOutsideStoreHours("22:00")).toBe(false);
    });

    it("di luar 08.00–22.00 dianggap di luar jam buka", () => {
        expect(isOutsideStoreHours("07:59")).toBe(true);
        expect(isOutsideStoreHours("22:01")).toBe(true);
        expect(isOutsideStoreHours("00:00")).toBe(true);
    });

    it("pesan catatan luar jam buka", () => {
        expect(OUTSIDE_HOURS_NOTE).toBe("Akan dikonfirmasi lewat WhatsApp");
    });
});

describe("earliestDeliverySlot", () => {
    it("sekarang + 8 jam, dibulatkan ke 5 menit berikutnya", () => {
        // 10.30 WIB + 8 jam = 18.30 WIB.
        expect(earliestDeliverySlot(NOW)).toEqual({ date: TODAY, time: "18:30" });
    });

    it("melewati tengah malam: tanggal ikut berubah", () => {
        // 20.10 WIB + 8 jam = 04.10 besok (dibulatkan ke 04.10).
        const now = new Date("2026-06-15T13:10:00.000Z");
        expect(earliestDeliverySlot(now)).toEqual({ date: TOMORROW, time: "04:10" });
    });

    it("pembulatan ke atas: 10.31 WIB + 8 jam = 18.31 -> 18.35", () => {
        // 03.31 UTC = 10.31 WIB.
        const now = new Date("2026-06-15T03:31:00.000Z");
        expect(earliestDeliverySlot(now)).toEqual({ date: TODAY, time: "18:35" });
    });
});
