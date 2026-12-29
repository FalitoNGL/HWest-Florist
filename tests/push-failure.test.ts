import { afterAll, describe, expect, it, vi } from "vitest";

// Simulasikan push yang selalu gagal: pesanan tidak boleh ikut gagal.
vi.mock("@/lib/push", () => ({
    sendAdminPush: vi.fn(async () => {
        throw new Error("push gagal");
    }),
    pushConfigured: () => true,
    pushPublicKey: () => "kunci-publik-tes",
}));

import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { createOrderRecord } from "@/lib/orders";

const createdOrderIds: string[] = [];
const productName = `Tes Push ${randomUUID().slice(0, 8)}`;
let productId = "";
const ip = `tes-push-${randomUUID()}`;

afterAll(async () => {
    if (createdOrderIds.length > 0) {
        await prisma.orderItem.deleteMany({ where: { orderId: { in: createdOrderIds } } });
        await prisma.delivery.deleteMany({ where: { orderId: { in: createdOrderIds } } });
        await prisma.order.deleteMany({ where: { id: { in: createdOrderIds } } });
    }
    await prisma.rateLimit.deleteMany({ where: { key: { in: [`order:${ip}`] } } });
    if (productId) await prisma.product.deleteMany({ where: { id: productId } });
    await prisma.$disconnect();
});

describe("kegagalan notifikasi tidak menggagalkan pesanan", () => {
    it("pesanan tetap tersimpan saat pengiriman push melempar error", async () => {
        const product = await prisma.product.create({
            data: {
                name: productName,
                description: "Produk khusus tes push",
                price: 100000,
                image: "/sementara/bunga-01.jpg",
                type: "BOUQUET",
                isAvailable: true,
                stock: 5,
            },
        });
        productId = product.id;

        const date = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(
            new Date(Date.now() + 3 * 86400000)
        );
        const result = await createOrderRecord(
            {
                productId,
                customerName: "Ibu Push",
                customerPhone: "081234567890",
                recipientName: "Bapak Push",
                recipientPhone: "081298765432",
                deliveryAddress: "Jl. Push No. 1, Sagulung, Batam",
                fulfillment: "DELIVERY",
                deliveryLatitude: 1.0368,
                deliveryLongitude: 103.9621,
                deliveryDate: date,
                deliveryTime: "10:00",
                quantity: 1,
            },
            { ip }
        );
        expect(result.success).toBe(true);
        if (result.success) createdOrderIds.push(result.orderId);
    });
});
