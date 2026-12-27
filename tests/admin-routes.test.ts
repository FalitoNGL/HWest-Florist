import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ cookieValue: undefined as string | undefined }));

vi.mock("next/headers", () => ({
    cookies: vi.fn(async () => ({
        get: (name: string) =>
            name === "admin_session" && state.cookieValue ? { name, value: state.cookieValue } : undefined,
        set: vi.fn(),
    })),
}));

import { prisma } from "@/lib/prisma";
import { createSessionToken } from "@/lib/session-token";
import { getPasswordVersion } from "@/lib/auth";
import { GET } from "@/app/api/admin/pending-count/route";

const createdIds: string[] = [];

async function buatPesanan(status: "PENDING_PAYMENT" | "ON_DELIVERY" | "COMPLETED" | "CANCELLED") {
    const order = await prisma.order.create({
        data: {
            orderCode: `HW-T${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
            totalAmount: 100000,
            status,
            recipientName: "Penerima Tes",
            recipientPhone: "081200000000",
            deliveryAddress: "Jl. Tes No. 1, Batam",
            deliveryTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
        },
    });
    createdIds.push(order.id);
    return order;
}

beforeEach(() => {
    state.cookieValue = undefined;
});

afterAll(async () => {
    if (createdIds.length > 0) {
        await prisma.orderItem.deleteMany({ where: { orderId: { in: createdIds } } });
        await prisma.delivery.deleteMany({ where: { orderId: { in: createdIds } } });
        await prisma.order.deleteMany({ where: { id: { in: createdIds } } });
    }
    await prisma.$disconnect();
});

describe("GET /api/admin/pending-count", () => {
    it("menolak permintaan tanpa sesi admin dengan 401", async () => {
        const res = await GET();
        expect(res.status).toBe(401);
        const body = await res.json();
        expect(body.count).toBeUndefined();
        expect(body.error).toBeTruthy();
    });

    it("menolak cookie sesi palsu dengan 401", async () => {
        state.cookieValue = "admin.palsu";
        const res = await GET();
        expect(res.status).toBe(401);
    });

    it("menghitung semua pesanan kecuali COMPLETED dan CANCELLED", async () => {
        state.cookieValue = await createSessionToken(await getPasswordVersion());

        const awal = await GET();
        expect(awal.status).toBe(200);
        const { count: sebelum } = await awal.json();

        await buatPesanan("PENDING_PAYMENT");
        await buatPesanan("ON_DELIVERY");
        await buatPesanan("COMPLETED");
        await buatPesanan("CANCELLED");

        const res = await GET();
        expect(res.status).toBe(200);
        const { count } = await res.json();

        expect(count).toBe(sebelum + 2);

        const manual = await prisma.order.count({ where: { status: { notIn: ["COMPLETED", "CANCELLED"] } } });
        expect(count).toBe(manual);
    });
});
