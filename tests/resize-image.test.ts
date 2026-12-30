import { describe, expect, it } from "vitest";
import { pickCompressed } from "@/lib/resize-image";

describe("resize gambar: pemilihan format", () => {
    it("WebP valid dan lebih kecil dipakai", () => {
        expect(pickCompressed(3000, { type: "image/webp", size: 700 }, { type: "image/jpeg", size: 800 })).toBe("webp");
    });

    it("WebP berlabel PNG (Safari) diabaikan, JPEG dipakai", () => {
        expect(pickCompressed(3000, { type: "image/png", size: 700 }, { type: "image/jpeg", size: 800 })).toBe("jpeg");
    });

    it("WebP lebih besar tapi JPEG lebih kecil dipakai", () => {
        expect(pickCompressed(3000, { type: "image/webp", size: 2500 }, { type: "image/jpeg", size: 800 })).toBe("jpeg");
    });

    it("hasil tidak lebih kecil dari asli -> file asli", () => {
        expect(pickCompressed(1000, { type: "image/webp", size: 1200 }, { type: "image/jpeg", size: 1300 })).toBe("original");
    });

    it("kandidat kosong -> file asli", () => {
        expect(pickCompressed(1000, null, null)).toBe("original");
        expect(pickCompressed(1000, { type: "image/webp", size: 0 }, null)).toBe("original");
    });
});
