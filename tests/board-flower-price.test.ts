import { describe, expect, it } from "vitest";
import { computeUnitPrice, getPriceOptions, resolveSelection } from "@/lib/price-options";

describe("papan bunga biasa (BOARD_FLOWER): 1 papan / 1 gandeng", () => {
    it("tidak punya pilihan jenis", () => {
        expect(getPriceOptions("BOARD_FLOWER").jenis).toEqual([]);
    });

    it("pilihan ukuran: 1 papan dan 1 gandeng (2 papan)", () => {
        const ukuran = getPriceOptions("BOARD_FLOWER").ukuran;
        expect(ukuran.map((o) => o.id)).toEqual(["1-papan", "1-gandeng"]);
        expect(ukuran[0].addPrice).toBe(0);
        expect(ukuran[1].addPrice).toBe(100_000);
    });

    it("1 papan = Rp150.000, 1 gandeng = Rp250.000", () => {
        expect(computeUnitPrice(150_000, "BOARD_FLOWER", "", "1-papan")).toBe(150_000);
        expect(computeUnitPrice(150_000, "BOARD_FLOWER", "", "1-gandeng")).toBe(250_000);
    });

    it("tanpa pilihan = 1 papan (harga dasar)", () => {
        expect(computeUnitPrice(150_000, "BOARD_FLOWER")).toBe(150_000);
    });

    it("id jenis lama diabaikan (tidak menambah harga) karena pilihan jenis dihapus", () => {
        const result = resolveSelection("BOARD_FLOWER", "premium", "1-papan");
        expect(result.ok).toBe(true);
        if (!result.ok) return;
        expect(result.jenis).toBeNull();
        expect(result.ukuran?.id).toBe("1-papan");
        expect(computeUnitPrice(150_000, "BOARD_FLOWER", "premium", "1-papan")).toBe(150_000);
    });

    it("produk lain tidak berubah: BOARD_RUSTIC tetap punya jenis dan ukuran lama", () => {
        const rustic = getPriceOptions("BOARD_RUSTIC");
        expect(rustic.jenis.length).toBe(3);
        expect(rustic.ukuran.map((o) => o.id)).toEqual(["100x150", "150x200", "200x250"]);
        expect(computeUnitPrice(550_000, "BOARD_RUSTIC", "standar", "100x150")).toBe(550_000);
    });
});
