import { describe, expect, it } from "vitest";
import {
    PRICE_OPTIONS,
    computeUnitPrice,
    getPriceOptions,
    hasPriceOptions,
    isPriceFrom,
    productOptionLabel,
    resolveSelection,
} from "@/lib/price-options";
import { formatRupiah } from "@/lib/format";
import { PRODUCT_TYPES, PRODUCT_TYPE_LABELS, CATEGORY_ORDER } from "@/lib/constants";

describe("harga tetap per ukuran (lib/price-options.ts)", () => {
    it("setiap pilihan ukuran punya harga > 0, label, dan id", () => {
        for (const options of Object.values(PRICE_OPTIONS)) {
            for (const option of options.ukuran) {
                expect(option.price).toBeGreaterThan(0);
                expect(option.id).toBeTruthy();
                expect(option.label).toBeTruthy();
            }
        }
    });

    it("setiap jenis produk punya label dan ada di urutan kategori", () => {
        for (const type of PRODUCT_TYPES) {
            expect(PRODUCT_TYPE_LABELS[type]).toBeTruthy();
            expect(CATEGORY_ORDER).toContain(type);
        }
        expect(CATEGORY_ORDER.length).toBe(PRODUCT_TYPES.length);
    });

    it("custom tidak punya pilihan ukuran", () => {
        expect(hasPriceOptions("CUSTOM")).toBe(false);
        expect(getPriceOptions("CUSTOM").ukuran).toEqual([]);
        expect(isPriceFrom("CUSTOM")).toBe(true);
    });

    it("harga papan bunga: 1 papan 150.000, 1 gandeng 250.000", () => {
        expect(getPriceOptions("BOARD_FLOWER").ukuran.map((o) => o.price)).toEqual([150_000, 250_000]);
        expect(computeUnitPrice(150_000, "BOARD_FLOWER", "1-gandeng")).toBe(250_000);
    });

    it("harga papan bunga rustik: 1 papan 180.000, 2 papan 280.000", () => {
        expect(getPriceOptions("BOARD_RUSTIC").ukuran.map((o) => o.price)).toEqual([180_000, 280_000]);
        expect(computeUnitPrice(180_000, "BOARD_RUSTIC", "2-papan")).toBe(280_000);
    });

    it("harga buket bunga segar: kecil 100.000, sedang 150.000, besar 200.000", () => {
        expect(getPriceOptions("BOUQUET").ukuran.map((o) => o.price)).toEqual([100_000, 150_000, 200_000]);
        expect(computeUnitPrice(100_000, "BOUQUET", "besar")).toBe(200_000);
    });

    it("ukuran mengikuti selisih harga katalog (harga dasar berubah)", () => {
        expect(computeUnitPrice(160_000, "BOARD_FLOWER", "1-gandeng")).toBe(260_000);
    });

    it("produk tanpa ukuran memakai harga dasarnya", () => {
        expect(computeUnitPrice(500_000, "STANDING_FLOWER")).toBe(500_000);
        expect(computeUnitPrice(65_000, "BOUQUET_ARTIFICIAL")).toBe(65_000);
    });
});

describe("resolveSelection (ukuran)", () => {
    it("kosong memakai pilihan pertama", () => {
        const result = resolveSelection("BOARD_FLOWER", "");
        expect(result.ok).toBe(true);
        if (!result.ok) return;
        expect(result.ukuran?.id).toBe("1-papan");
    });

    it("menolak id ukuran yang tidak dikenal", () => {
        const result = resolveSelection("BOUQUET", "raksasa");
        expect(result.ok).toBe(false);
        if (!result.ok) expect(result.field).toBe("ukuran");
    });

    it("tidak menerima ukuran milik jenis produk lain", () => {
        expect(resolveSelection("BOUQUET", "1-gandeng").ok).toBe(false);
    });

    it("label dropdown: produk berukuran menampilkan 'Nama — mulai RpX' dengan harga terkecil", () => {
        for (const [type, options] of Object.entries(PRICE_OPTIONS)) {
            if (!hasPriceOptions(type as never)) continue;
            const cheapest = options.ukuran.reduce((min, o) => (o.price < min.price ? o : min), options.ukuran[0]);
            const label = productOptionLabel("Nama Produk", type as never, 999_999);
            expect(label).toBe(`Nama Produk — mulai ${formatRupiah(cheapest.price)}`);
            expect(label).toContain("mulai");
        }
    });

    it("label dropdown: produk tanpa ukuran tetap 'Nama (RpX)'", () => {
        expect(productOptionLabel("Buket Uang", "BOUQUET_MONEY", 80_000)).toBe(`Buket Uang (${formatRupiah(80_000)})`);
        expect(productOptionLabel("Bunga Meja", "TABLE_FLOWER", 200_000)).toBe(`Bunga Meja (${formatRupiah(200_000)})`);
    });

    it("harga terpilih: label ukuran terpilih menampilkan harga pilihan itu, bukan harga awal", () => {
        const options = getPriceOptions("BOUQUET");
        expect(options.ukuran.map((o) => o.price)).toEqual([100_000, 150_000, 200_000]);
        expect(computeUnitPrice(100_000, "BOUQUET", "besar")).toBe(200_000);
        expect(computeUnitPrice(100_000, "BOUQUET", "sedang")).toBe(150_000);
        // Pilihan "1 gandeng" bukan milik buket.
        expect(resolveSelection("BOUQUET", "1-gandeng").ok).toBe(false);
    });

    it("produk tanpa pilihan ukuran selalu ok", () => {
        const result = resolveSelection("BUNGA_BOX", "apa-saja");
        expect(result.ok).toBe(true);
        if (result.ok) expect(result.ukuran).toBeNull();
    });
});
