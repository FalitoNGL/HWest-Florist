import { describe, expect, it } from "vitest";
import { downPaymentAmount, isPaymentMethod, isPaymentOption, PAYMENT_METHOD_LABELS, PAYMENT_OPTION_LABELS } from "@/lib/payment";
import { BOARD_PICKUP_NOTE, DELIVERY_NOTE, DELIVERY_TERMS, DELIVERY_TITLE, DP_NOTE, PAYMENT_NOTE } from "@/lib/constants";

describe("ongkir dan pembayaran", () => {
    it("teks ongkir: judul dan catatan kecil S&K", () => {
        expect(DELIVERY_TITLE).toBe("Kami antar, gratis di Batam*");
        expect(DELIVERY_TERMS).toBe("*S&K berlaku");
        expect(DELIVERY_NOTE).toContain(DELIVERY_TITLE);
        expect(DELIVERY_NOTE).toContain(DELIVERY_TERMS);
    });

    it("DP 50%: hangus bila pembeli membatalkan, kembali penuh bila toko membatalkan", () => {
        expect(DP_NOTE).toContain("DP 50%");
        expect(DP_NOTE).toContain("hangus");
        expect(DP_NOTE).toContain("dikembalikan penuh");
    });

    it("metode bayar: transfer bank, QRIS, tunai", () => {
        expect(Object.values(PAYMENT_METHOD_LABELS)).toEqual(["Transfer bank", "QRIS", "Tunai"]);
        expect(PAYMENT_NOTE).toContain("transfer bank");
        expect(PAYMENT_NOTE).toContain("QRIS");
        expect(PAYMENT_NOTE).toContain("tunai");
    });

    it("papan bunga diambil kembali paling lambat H+1", () => {
        expect(BOARD_PICKUP_NOTE).toContain("paling lambat H+1");
    });
});

describe("perhitungan DP", () => {
    it("DP = 50% total, dibulatkan ke rupiah", () => {
        expect(downPaymentAmount(250_000)).toBe(125_000);
        expect(downPaymentAmount(150_000)).toBe(75_000);
        expect(downPaymentAmount(123_456)).toBe(61_728);
        expect(downPaymentAmount(0)).toBe(0);
    });

    it("validasi nilai metode dan cara bayar", () => {
        expect(isPaymentMethod("QRIS")).toBe(true);
        expect(isPaymentMethod("BITCOIN")).toBe(false);
        expect(isPaymentOption("DP")).toBe(true);
        expect(isPaymentOption("CICILAN")).toBe(false);
        expect(PAYMENT_OPTION_LABELS.DP).toBe("DP 50%");
    });
});
