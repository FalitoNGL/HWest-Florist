import { describe, expect, it } from "vitest";
import { pushPayload, type PushOrder } from "@/lib/push";
import { safeAdminPath } from "@/lib/safe-redirect";
import type { SerializedOrder } from "@/lib/types";

const order: PushOrder = {
    id: "abcdef12-3456-7890-abcd-ef1234567890",
    orderCode: "HW-ABC234",
    totalAmount: 250000,
    deliveryTime: "2026-12-31T03:00:00.000Z",
    fulfillment: "DELIVERY",
    items: [{ itemName: "Mawar Merah" }, { itemName: "Kaktus" }],
};

describe("notifikasi admin (Web Push)", () => {
    it("isi notifikasi: nominal, item, jadwal, kode, dan link detail", () => {
        const payload = JSON.parse(pushPayload(order));

        expect(payload.title).toBe("Pesanan baru · Rp250.000");
        const lines = payload.body.split("\n");
        expect(lines).toHaveLength(2);
        expect(lines[0]).toBe("Mawar Merah +1 item");
        expect(lines[1]).toMatch(/^Antar: .+ · HW-ABC234$/);
        expect(payload.url).toBe("/admin/orders?order=abcdef12-3456-7890-abcd-ef1234567890");
        expect(payload.tag).toBe(order.id);
    });

    it("pakai Ambil untuk pickup dan tidak menambah item bila satu", () => {
        const payload = JSON.parse(
            pushPayload({ ...order, fulfillment: "PICKUP", items: [{ itemName: "Kaktus" }] }),
        );

        expect(payload.body.split("\n")[0]).toBe("Kaktus");
        expect(payload.body.split("\n")[1]).toMatch(/^Ambil: .+ · HW-ABC234$/);
    });

    it("tanpa data pribadi pelanggan", () => {
        const withPrivate = {
            ...order,
            customerName: "Nama Rahasia",
            customerPhone: "081200000000",
            recipientName: "Penerima Rahasia",
            deliveryAddress: "Jl. Rahasia No. 1",
            notes: "Catatan rahasia",
        } as unknown as SerializedOrder;
        const payload = JSON.parse(pushPayload(withPrivate));
        const serialized = JSON.stringify(payload);

        for (const key of Object.keys(payload)) {
            expect(key).not.toMatch(/customer|recipient|address|notes/i);
        }
        for (const secret of ["Nama Rahasia", "081200000000", "Penerima Rahasia", "Jl. Rahasia", "Catatan rahasia"]) {
            expect(serialized).not.toContain(secret);
        }
    });

    it("kode kosong memakai potongan id", () => {
        const payload = JSON.parse(
            pushPayload({
                ...order,
                orderCode: null,
                items: [{ itemName: "Kaktus" }],
            }),
        );

        expect(payload.orderCode).toBe("ABCDEF12");
        expect(payload.body).toContain("ABCDEF12");
    });

    it("aman dari open redirect", () => {
        expect(safeAdminPath("/admin/orders?order=abc")).toBe("/admin/orders?order=abc");
        expect(safeAdminPath("https://evil.example/admin/orders")).toBeNull();
        expect(safeAdminPath("//evil.example/admin/orders")).toBeNull();
        expect(safeAdminPath("/admin/../evil")).toBeNull();
        expect(safeAdminPath("/other")).toBeNull();
    });
});
