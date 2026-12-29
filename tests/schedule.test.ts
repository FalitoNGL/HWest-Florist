import { describe, expect, it } from "vitest";
import {
    CLOSE_TIME,
    earliestDate,
    earliestDeliverySlot,
    isOutsideStoreHours,
    leadGroupOf,
    leadMessage,
    MIN_HOURS_FOR_STOCK,
    OPEN_TIME,
    OUTSIDE_HOURS_NOTE,
    STOCK_NOTE,
    URGENT_NOTE,
    validateDeliverySchedule,
} from "@/lib/schedule";

/** Waktu "sekarang" tetap: Senin 15 Juni 2026, 10.30 WIB (03.30 UTC). */
const NOW = new Date("2026-06-15T03:30:00.000Z");
const TODAY = "2026-06-15";
const TOMORROW = "2026-06-16";
const DAY2 = "2026-06-17";
const DAY3 = "2026-06-18";

describe("kelompok aturan waktu pesan", () => {
    it("H-3: dekorasi (termasuk balon) dan hand bouquet pengantin", () => {
        expect(leadGroupOf("DECORATION")).toBe("H3");
        expect(leadGroupOf("BALLOON_DECORATION")).toBe("H3");
        expect(leadGroupOf("HAND_BOUQUET")).toBe("H3");
    });

    it("H-1: papan bunga, standing, salib, meja, box, buket uang/snack/boneka, custom", () => {
        for (const type of [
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
        ] as const) {
            expect(leadGroupOf(type)).toBe("H1");
        }
    });

    it("3 jam tergantung stok: buket segar, artifisial, wisuda", () => {
        expect(leadGroupOf("BOUQUET")).toBe("HOURS3");
        expect(leadGroupOf("BOUQUET_ARTIFICIAL")).toBe("HOURS3");
        expect(leadGroupOf("BOUQUET_GRADUATION")).toBe("HOURS3");
        expect(MIN_HOURS_FOR_STOCK).toBe(3);
    });

    it("pesan aturan memuat batas H-1/H-3 atau catatan stok", () => {
        expect(leadMessage("H1", "22:00")).toContain("H-1");
        expect(leadMessage("H1", "22:00")).toContain("22.00");
        expect(leadMessage("H3")).toContain("H-3");
        expect(leadMessage("HOURS3")).toContain(STOCK_NOTE);
        expect(URGENT_NOTE).toBe("Butuh segera? Hubungi kami lewat WhatsApp.");
    });

    it("jam buka toko tetap 08.00–22.00", () => {
        expect(OPEN_TIME).toBe("08:00");
        expect(CLOSE_TIME).toBe("22:00");
    });
});

describe("validateDeliverySchedule — H-1 (batas 22.00)", () => {
    it("H-1: besok diterima, hari ini ditolak", () => {
        expect(validateDeliverySchedule(TOMORROW, "10:00", NOW, { group: "H1" })).toEqual({});
        expect(validateDeliverySchedule(TODAY, "10:00", NOW, { group: "H1" }).deliveryDate).toMatch(/minimal 1 hari/i);
    });

    it("21.59 masih boleh besok", () => {
        const now = new Date("2026-06-15T14:59:00.000Z"); // 21.59 WIB
        expect(validateDeliverySchedule(TOMORROW, "10:00", now, { group: "H1" })).toEqual({});
    });

    it("22.00 sudah lewat batas: paling cepat lusa", () => {
        const now = new Date("2026-06-15T15:00:00.000Z"); // 22.00 WIB
        expect(validateDeliverySchedule(TOMORROW, "10:00", now, { group: "H1" }).deliveryDate).toMatch(/lusa/i);
        expect(validateDeliverySchedule(DAY2, "10:00", now, { group: "H1" })).toEqual({});
    });

    it("23.50 lewat batas: paling cepat lusa", () => {
        const now = new Date("2026-06-15T16:50:00.000Z"); // 23.50 WIB
        expect(validateDeliverySchedule(TOMORROW, "10:00", now, { group: "H1" }).deliveryDate).toMatch(/lusa/i);
        expect(validateDeliverySchedule(DAY2, "10:00", now, { group: "H1" })).toEqual({});
    });

    it("batas bisa diubah admin (mis. 18.00)", () => {
        const now = new Date("2026-06-15T11:30:00.000Z"); // 18.30 WIB
        expect(validateDeliverySchedule(TOMORROW, "10:00", now, { group: "H1", cutoffTime: "18:00" }).deliveryDate).toMatch(
            /lusa/i
        );
        expect(validateDeliverySchedule(TOMORROW, "10:00", now, { group: "H1", cutoffTime: "22:00" })).toEqual({});
    });

    it("H-3: lusa ditolak, tiga hari lagi diterima", () => {
        expect(validateDeliverySchedule(DAY2, "10:00", NOW, { group: "H3" }).deliveryDate).toMatch(/minimal 3 hari/i);
        expect(validateDeliverySchedule(DAY3, "10:00", NOW, { group: "H3" })).toEqual({});
    });

    it("H-3 lewat batas: paling cepat H+4", () => {
        const now = new Date("2026-06-15T15:30:00.000Z"); // 22.30 WIB
        expect(validateDeliverySchedule(DAY3, "10:00", now, { group: "H3" }).deliveryDate).toMatch(/lusa/i);
        expect(validateDeliverySchedule("2026-06-19", "10:00", now, { group: "H3" })).toEqual({});
    });

    it("jam antar bebas 24 jam (00.05 dan 23.59 diterima)", () => {
        expect(validateDeliverySchedule(TOMORROW, "00:05", NOW, { group: "H1" })).toEqual({});
        expect(validateDeliverySchedule(TOMORROW, "23:59", NOW, { group: "H1" })).toEqual({});
    });

    it("tanggal lampau dan format salah ditolak", () => {
        expect(validateDeliverySchedule("2026-06-14", "10:00", NOW, { group: "H1" }).deliveryDate).toMatch(/sudah lewat/i);
        expect(validateDeliverySchedule("15-06-2026", "10:00", NOW).deliveryDate).toMatch(/tidak valid/i);
        expect(validateDeliverySchedule(TOMORROW, "25:00", NOW).deliveryTime).toMatch(/tidak valid/i);
        expect(validateDeliverySchedule(TOMORROW, "", NOW).deliveryTime).toMatch(/tidak valid/i);
    });
});

describe("validateDeliverySchedule — 3 jam tergantung stok", () => {
    it("kurang dari 3 jam ditolak", () => {
        const errors = validateDeliverySchedule(TODAY, "12:29", NOW, { group: "HOURS3" });
        expect(errors.deliveryTime).toMatch(/minimal 3 jam/i);
    });

    it("tepat 3 jam diterima", () => {
        expect(validateDeliverySchedule(TODAY, "13:30", NOW, { group: "HOURS3" })).toEqual({});
    });

    it("jam antar bebas 24 jam", () => {
        expect(validateDeliverySchedule(TODAY, "23:50", NOW, { group: "HOURS3" })).toEqual({});
    });
});

describe("earliestDate dan earliestDeliverySlot", () => {
    it("H-1 sebelum batas: besok; setelah batas: lusa", () => {
        expect(earliestDate(NOW, "H1")).toBe(TOMORROW);
        expect(earliestDate(new Date("2026-06-15T15:00:00.000Z"), "H1")).toBe(DAY2);
        expect(earliestDate(new Date("2026-06-15T16:50:00.000Z"), "H1")).toBe(DAY2);
    });

    it("H-3: tiga hari lagi", () => {
        expect(earliestDate(NOW, "H3")).toBe(DAY3);
    });

    it("slot 3 jam: sekarang + 3 jam, dibulatkan ke 5 menit", () => {
        expect(earliestDeliverySlot(NOW, "HOURS3")).toEqual({ date: TODAY, time: "13:30" });
        const now = new Date("2026-06-15T03:31:00.000Z"); // 10.31 WIB
        expect(earliestDeliverySlot(now, "HOURS3")).toEqual({ date: TODAY, time: "13:35" });
    });

    it("slot 3 jam melewati tengah malam: tanggal ikut berubah", () => {
        const now = new Date("2026-06-15T14:30:00.000Z"); // 21.30 WIB
        expect(earliestDeliverySlot(now, "HOURS3")).toEqual({ date: TOMORROW, time: "00:30" });
    });

    it("slot H-1 memakai jam 10.00 pada tanggal paling cepat", () => {
        expect(earliestDeliverySlot(NOW, "H1")).toEqual({ date: TOMORROW, time: "10:00" });
    });
});

describe("isOutsideStoreHours", () => {
    it("08.00–22.00 bukan di luar jam buka; di luarnya ya", () => {
        expect(isOutsideStoreHours("08:00")).toBe(false);
        expect(isOutsideStoreHours("22:00")).toBe(false);
        expect(isOutsideStoreHours("07:59")).toBe(true);
        expect(isOutsideStoreHours("22:01")).toBe(true);
        expect(isOutsideStoreHours("00:00")).toBe(true);
        expect(OUTSIDE_HOURS_NOTE).toBe("Akan dikonfirmasi lewat WhatsApp");
    });
});
