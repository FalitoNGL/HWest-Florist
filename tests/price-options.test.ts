import { describe, expect, it } from "vitest";
import {
    PRICE_OPTIONS,
    PRICE_OPTIONS_DISCLAIMER,
    computeUnitPrice,
    getPriceOptions,
    hasPriceOptions,
    resolveSelection,
} from "@/lib/price-options";

describe("daftar harga contoh (lib/price-options.ts)", () => {
    it("ditandai contoh, bukan harga pasti", () => {
        expect(PRICE_OPTIONS_DISCLAIMER.toLowerCase()).toContain("contoh");
        expect(PRICE_OPTIONS_DISCLAIMER.toLowerCase()).toContain("dikonfirmasi");
    });

    it("setiap pilihan punya tambahan harga >= 0 dan pilihan pertama 0", () => {
        for (const options of Object.values(PRICE_OPTIONS)) {
            for (const group of [options.jenis, options.ukuran]) {
                if (group.length === 0) continue;
                expect(group[0].addPrice).toBe(0);
                for (const option of group) {
                    expect(option.addPrice).toBeGreaterThanOrEqual(0);
                    expect(option.id).toBeTruthy();
                    expect(option.label).toBeTruthy();
                }
            }
        }
    });

    it("custom tidak punya pilihan jenis/ukuran", () => {
        expect(hasPriceOptions("CUSTOM")).toBe(false);
        expect(getPriceOptions("CUSTOM")).toEqual({ jenis: [], ukuran: [] });
    });
});

describe("resolveSelection", () => {
    it("kosong memakai pilihan pertama", () => {
        const result = resolveSelection("BOARD_FLOWER", "", "");
        expect(result.ok).toBe(true);
        if (!result.ok) return;
        expect(result.jenis?.addPrice).toBe(0);
        expect(result.ukuran?.addPrice).toBe(0);
    });

    it("menolak id yang tidak dikenal", () => {
        const jenis = resolveSelection("BOUQUET", "tidak-ada", "");
        expect(jenis.ok).toBe(false);
        if (!jenis.ok) expect(jenis.field).toBe("jenis");
        const ukuran = resolveSelection("BOUQUET", "campur", "raksasa");
        expect(ukuran.ok).toBe(false);
        if (!ukuran.ok) expect(ukuran.field).toBe("ukuran");
    });

    it("tidak menerima pilihan milik jenis produk lain", () => {
        const result = resolveSelection("BOUQUET", "standar", "kecil");
        expect(result.ok).toBe(false);
    });
});

describe("computeUnitPrice", () => {
    it("menambah harga dasar dengan tambahan jenis dan ukuran", () => {
        const options = getPriceOptions("BOARD_FLOWER");
        const jenis = options.jenis[1];
        const ukuran = options.ukuran[2];
        expect(computeUnitPrice(450000, "BOARD_FLOWER", jenis.id, ukuran.id)).toBe(
            450000 + jenis.addPrice + ukuran.addPrice
        );
    });

    it("tanpa pilihan sama dengan harga dasar", () => {
        expect(computeUnitPrice(250000, "BOUQUET")).toBe(250000);
    });

    it("pilihan tidak dikenal kembali ke harga dasar", () => {
        expect(computeUnitPrice(250000, "BOUQUET", "ngawur", "")).toBe(250000);
    });
});
