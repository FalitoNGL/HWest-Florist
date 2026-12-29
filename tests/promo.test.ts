import { describe, expect, it } from "vitest";
import {
    deliveredGandengFor,
    freeGandengFor,
    GANDENG_PROMO_THRESHOLD,
    isGandengPromoItem,
    promoText,
} from "@/lib/promo";
import { computeUnitPrice } from "@/lib/price-options";

describe("promo papan bunga gandeng (bayar 10, diantar 11)", () => {
    it("ambang promo 10 gandeng", () => {
        expect(GANDENG_PROMO_THRESHOLD).toBe(10);
    });

    it("9 gandeng: tidak dapat bonus", () => {
        expect(freeGandengFor(9)).toBe(0);
        expect(deliveredGandengFor(9)).toBe(9);
        expect(promoText(9)).toBe("");
    });

    it("10 gandeng: gratis 1, diantar 11", () => {
        expect(freeGandengFor(10)).toBe(1);
        expect(deliveredGandengFor(10)).toBe(11);
        expect(promoText(10)).toContain("gratis 1 gandeng");
        expect(promoText(10)).toContain("bayar 10, diantar 11");
    });

    it("11 gandeng: tetap gratis 1, diantar 12", () => {
        expect(freeGandengFor(11)).toBe(1);
        expect(deliveredGandengFor(11)).toBe(12);
    });

    it("20 gandeng: gratis 2, diantar 22", () => {
        expect(freeGandengFor(20)).toBe(2);
        expect(deliveredGandengFor(20)).toBe(22);
        expect(promoText(20)).toContain("gratis 2 gandeng");
    });

    it("harga tetap 250.000 per gandeng, bonus tidak menambah bayar", () => {
        const unit = computeUnitPrice(150_000, "BOARD_FLOWER", "1-gandeng");
        expect(unit).toBe(250_000);
        // 10 gandeng dibayar = 2.500.000; bonus 1 gandeng tidak ditagihkan.
        expect(unit * 10).toBe(2_500_000);
    });

    it("promo hanya untuk papan bunga biasa ukuran gandeng", () => {
        expect(isGandengPromoItem("BOARD_FLOWER", "1-gandeng")).toBe(true);
        expect(isGandengPromoItem("BOARD_FLOWER", "1-papan")).toBe(false);
        expect(isGandengPromoItem("BOARD_RUSTIC", "1-gandeng")).toBe(false);
        expect(isGandengPromoItem("BOUQUET", "1-gandeng")).toBe(false);
    });
});
