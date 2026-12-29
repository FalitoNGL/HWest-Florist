import "dotenv/config";
import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { getDashboardAnalytics } from "@/lib/admin-data";
import { PAID_STATUSES } from "@/lib/constants";

const uniqueName = `Tes Dasbor ${randomUUID().slice(0, 8)}`;
let productId = "";
const createdOrderIds: string[] = [];

type SeedOrder = {
    status: "PENDING_PAYMENT" | "PAID" | "COMPLETED" | "CANCELLED";
    amount: number;
    qty: number;
};

async function makeOrder({ status, amount, qty }: SeedOrder) {
    const now = new Date();
    const order = await prisma.order.create({
        data: {
            orderCode: `HW-T${randomUUID().slice(0, 4).toUpperCase()}`,
            totalAmount: amount,
            status,
            customerName: "Tes Dasbor",
            customerPhone: "081200000000",
            recipientName: "Penerima Tes",
            recipientPhone: "081200000001",
            deliveryAddress: "Jl. Tes Dasbor No. 1, Batam",
            deliveryTime: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000),
            items: {
                create: {
                    productId,
                    itemName: uniqueName,
                    quantity: qty,
                    price: amount,
                },
            },
        },
    });
    createdOrderIds.push(order.id);
    return order;
}

beforeAll(async () => {
    const product = await prisma.product.create({
        data: {
            name: uniqueName,
            description: "Produk khusus tes dasbor",
            price: 100000,
            image: "/sementara/bunga-01.jpg",
            type: "BOUQUET",
            isAvailable: true,
            stock: 10,
        },
    });
    productId = product.id;
});

afterAll(async () => {
    if (createdOrderIds.length > 0) {
        await prisma.orderItem.deleteMany({ where: { orderId: { in: createdOrderIds } } });
        await prisma.delivery.deleteMany({ where: { orderId: { in: createdOrderIds } } });
        await prisma.order.deleteMany({ where: { id: { in: createdOrderIds } } });
    }
    await prisma.product.deleteMany({ where: { id: productId } });
    await prisma.$disconnect();
});

describe("dasbor: omzet dan best seller hanya pesanan dibayar", () => {
    it("PAID_STATUSES = PAID dan sesudahnya, tanpa CANCELLED", () => {
        expect(PAID_STATUSES).toContain("PAID");
        expect(PAID_STATUSES).toContain("COMPLETED");
        expect(PAID_STATUSES).not.toContain("PENDING_PAYMENT");
        expect(PAID_STATUSES).not.toContain("CANCELLED");
    });

    it("omzet dan best seller menghitung PAID/COMPLETED saja; PENDING_PAYMENT terpisah", async () => {
        const before = await getDashboardAnalytics();

        await makeOrder({ status: "PAID", amount: 150000, qty: 20 });
        await makeOrder({ status: "COMPLETED", amount: 250000, qty: 30 });
        await makeOrder({ status: "CANCELLED", amount: 900000, qty: 9 });
        await makeOrder({ status: "PENDING_PAYMENT", amount: 400000, qty: 5 });

        const after = await getDashboardAnalytics();
        const delta = (key: "revenue" | "unpaidEstimate" | "ordersCount" | "unpaidOrdersCount") =>
            after[key] - before[key];

        // Omzet: hanya PAID (150.000) + COMPLETED (250.000); CANCELLED dan PENDING_PAYMENT tidak masuk.
        expect(delta("revenue")).toBe(400000);
        // Pesanan dihitung: hanya 2 pesanan dibayar.
        expect(delta("ordersCount")).toBe(2);
        // Nilai belum dibayar terpisah: hanya PENDING_PAYMENT.
        expect(delta("unpaidEstimate")).toBe(400000);
        expect(delta("unpaidOrdersCount")).toBe(1);
        // Best seller dari item pesanan dibayar: 20 + 30 = 50 (bukan 64 bila yang dibatalkan
        // atau yang belum dibayar ikut terhitung).
        expect(after.bestSeller).toBe(uniqueName);
        expect(after.bestSellerQty).toBe(50);
    });
});
