import { describe, expect, it } from "vitest";
import {
    BATAM_BOUNDS,
    FULFILLMENT_LABELS,
    isBoardType,
    isInBatam,
    mapLinkFor,
    OUT_OF_RANGE_MESSAGE,
    parseMapInput,
    PICKUP_BOARD_BLOCKED,
    PICKUP_NOTE,
    SERVICE_AREA_LABEL,
    validateFulfillment,
} from "@/lib/fulfillment";

const BATAM_POINT = { lat: 1.0368, lng: 103.9621 };

describe("diantar atau ambil di toko", () => {
    it("label cara penerimaan", () => {
        expect(FULFILLMENT_LABELS.DELIVERY).toBe("Diantar");
        expect(FULFILLMENT_LABELS.PICKUP).toBe("Ambil di toko");
        expect(PICKUP_NOTE).toContain("Alamat pengiriman tidak perlu diisi");
    });

    it("papan bunga tidak bisa diambil di toko", () => {
        expect(isBoardType("BOARD_FLOWER")).toBe(true);
        expect(isBoardType("BOARD_RUSTIC")).toBe(true);
        expect(isBoardType("BOARD_ACRYLIC")).toBe(true);
        expect(isBoardType("BOUQUET")).toBe(false);
        expect(validateFulfillment({ fulfillment: "PICKUP", type: "BOARD_FLOWER" })).toEqual({
            ok: false,
            error: PICKUP_BOARD_BLOCKED,
        });
    });

    it("ambil di toko untuk buket: tidak perlu alamat dan titik", () => {
        expect(validateFulfillment({ fulfillment: "PICKUP", type: "BOUQUET" })).toEqual({ ok: true, point: null });
    });

    it("diantar wajib titik peta", () => {
        const missing = validateFulfillment({ fulfillment: "DELIVERY", type: "BOUQUET", latitude: null, longitude: null });
        expect(missing.ok).toBe(false);
        expect(missing.error).toMatch(/wajib/i);
    });

    it("titik di luar jangkauan ditolak dengan pesan khusus", () => {
        const jakarta = validateFulfillment({ fulfillment: "DELIVERY", type: "BOUQUET", latitude: -6.2, longitude: 106.8166 });
        expect(jakarta.ok).toBe(false);
        expect(jakarta.outOfRange).toBe(true);
        expect(jakarta.error).toBe(OUT_OF_RANGE_MESSAGE);
        expect(OUT_OF_RANGE_MESSAGE).toBe("Lokasi di luar jangkauan form. Hubungi kami lewat WhatsApp.");
    });

    it("Rempang dilayani normal seperti Batam", () => {
        // Rempang: sekitar 0,78 lintang, 104,10 bujur.
        const rempang = { lat: 0.78, lng: 104.1 };
        expect(isInBatam(rempang.lat, rempang.lng)).toBe(true);
        const result = validateFulfillment({
            fulfillment: "DELIVERY",
            type: "BOARD_FLOWER",
            latitude: rempang.lat,
            longitude: rempang.lng,
        });
        expect(result.ok).toBe(true);
        expect(result.outOfRange).toBeUndefined();
        expect(result.point).toEqual(rempang);
    });

    it("Galang dilayani normal seperti Batam", () => {
        // Galang: sekitar 0,72 lintang, 104,12 bujur.
        const galang = { lat: 0.72, lng: 104.12 };
        expect(isInBatam(galang.lat, galang.lng)).toBe(true);
        const result = validateFulfillment({
            fulfillment: "DELIVERY",
            type: "BOARD_FLOWER",
            latitude: galang.lat,
            longitude: galang.lng,
        });
        expect(result.ok).toBe(true);
        expect(result.outOfRange).toBeUndefined();
        expect(result.point).toEqual(galang);
    });

    it("Galang Baru (lintang sekitar 0,60) juga masuk jangkauan", () => {
        expect(BATAM_BOUNDS.minLat).toBeLessThanOrEqual(0.6);
        expect(isInBatam(0.6, 104.15)).toBe(true);
    });

    it("sebutan wilayah layanan mencakup Batam, Rempang, Galang, Galang Baru", () => {
        expect(SERVICE_AREA_LABEL).toBe("Batam, Rempang, Galang, dan Galang Baru");
    });

    it("titik di Batam diterima", () => {
        const result = validateFulfillment({
            fulfillment: "DELIVERY",
            type: "BOARD_FLOWER",
            latitude: BATAM_POINT.lat,
            longitude: BATAM_POINT.lng,
        });
        expect(result.ok).toBe(true);
        expect(result.point).toEqual(BATAM_POINT);
    });

    it("batas wilayah Batam, Rempang, Galang, dan Galang Baru", () => {
        expect(isInBatam(1.0368, 103.9621)).toBe(true); // Batam
        expect(isInBatam(1.1, 104.0)).toBe(true);
        expect(isInBatam(0.78, 104.1)).toBe(true); // Rempang
        expect(isInBatam(0.72, 104.12)).toBe(true); // Galang
        expect(isInBatam(0.6, 104.15)).toBe(true); // Galang Baru
        expect(isInBatam(-6.2, 106.8166)).toBe(false); // Jakarta
        expect(isInBatam(0.4, 104.15)).toBe(false); // di selatan jangkauan
        expect(isInBatam(Number.NaN, 103.96)).toBe(false);
    });
});

describe("membaca tempelan link atau koordinat Google Maps", () => {
    it("pasangan koordinat biasa", () => {
        expect(parseMapInput("1.0368, 103.9621")).toEqual(BATAM_POINT);
    });

    it("link dengan penanda @lat,lng", () => {
        expect(parseMapInput("https://www.google.com/maps/@1.0368,103.9621,15z")).toEqual(BATAM_POINT);
    });

    it("link dengan penanda !3d!4d", () => {
        expect(
            parseMapInput(
                "https://www.google.com/maps/place/HWest/@1.0368,103.9621,17z/data=!3m1!4b1!4m6!3m5!1s0x0:0x0!8m2!3d1.0368!4d103.9621"
            )
        ).toEqual(BATAM_POINT);
    });

    it("link dengan parameter q=", () => {
        expect(parseMapInput("https://maps.google.com/?q=1.0368,103.9621")).toEqual(BATAM_POINT);
    });

    it("teks tanpa koordinat mengembalikan null", () => {
        expect(parseMapInput("Sagulung, Batam")).toBeNull();
        expect(parseMapInput("")).toBeNull();
    });

    it("tautan peta untuk titik", () => {
        expect(mapLinkFor(1.0368, 103.9621)).toBe("https://www.google.com/maps/search/?api=1&query=1.036800,103.962100");
    });
});
