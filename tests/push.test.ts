import { describe, expect, it } from "vitest";
import { pushPayload } from "@/lib/push";

describe("notifikasi admin (Web Push)", () => {
    it("isi notifikasi hanya kode pesanan dan jadwal", () => {
        const payload = JSON.parse(
            pushPayload({
                id: "abcdef12-3456-7890-abcd-ef1234567890",
                orderCode: "HW-ABC234",
                deliveryTime: "2026-12-31T03:00:00.000Z",
            })
        );
        expect(payload.orderCode).toBe("HW-ABC234");
        expect(payload.body).toContain("HW-ABC234");
        expect(payload.body).toContain("WIB");
        expect(payload.url).toBe("/admin/orders");
        // Tidak membawa data pribadi pelanggan.
        const keys = Object.keys(payload);
        expect(keys).not.toContain("customerName");
        expect(keys).not.toContain("customerPhone");
        expect(keys).not.toContain("deliveryAddress");
        expect(keys).not.toContain("totalAmount");
    });

    it("kode pesanan kosong memakai potongan id", () => {
        const payload = JSON.parse(
            pushPayload({ id: "abcdef12-3456", orderCode: null, deliveryTime: "2026-12-31T03:00:00.000Z" })
        );
        expect(payload.orderCode).toBe("ABCDEF12");
    });
});
