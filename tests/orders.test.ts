import "dotenv/config";
import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import {
    ORDER_RATE_LIMIT_MAX,
    ORDER_RATE_LIMIT_WINDOW_MS,
    createOrderRecord,
    findTrackOrder,
    generateOrderCode,
    normalizeOrderCode,
} from "@/lib/orders";
import { checkPersistentRateLimit } from "@/lib/rate-limit";

let productId = "";
let boardProductId = "";
const productName = `Tes Produk ${randomUUID().slice(0, 8)}`;
const createdOrderIds: string[] = [];
const rateLimitKeys: string[] = [];

function jakartaDate(offsetDays: number): string {
    const date = new Date(Date.now() + offsetDays * 24 * 60 * 60 * 1000);
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(date);
}

function uniqueIp(): string {
    const ip = `tes-${randomUUID()}`;
    rateLimitKeys.push(`order:${ip}`);
    return ip;
}

function validInput(): Record<string, unknown> {
    return {
        productId,
        customerName: "Ibu Tes",
        customerPhone: "081234567890",
        recipientName: "Bapak Penerima",
        recipientPhone: "081298765432",
        deliveryAddress: "Jl. Uji Coba No. 123, Sagulung, Batam",
        fulfillment: "DELIVERY",
        deliveryLatitude: 1.0368,
        deliveryLongitude: 103.9621,
        deliveryDate: jakartaDate(1),
        deliveryTime: "10:00",
        quantity: 2,
        greetingType: "Selamat Menempuh Hidup Baru",
        targetName: "Budi & Siti",
        senderName: "Keluarga Tes",
        cardMessage: "Selamat ya",
        notes: "Tes otomatis",
    };
}

beforeAll(async () => {
    const product = await prisma.product.create({
        data: {
            name: productName,
            description: "Produk khusus tes otomatis",
            price: 123000,
            image: "/sementara/bunga-01.jpg",
            type: "BOUQUET",
            isAvailable: true,
            stock: 5,
        },
    });
    productId = product.id;

    const board = await prisma.product.create({
        data: {
            name: `Tes Papan ${randomUUID().slice(0, 8)}`,
            description: "Papan bunga khusus tes promo",
            price: 150000,
            image: "/sementara/bunga-01.jpg",
            type: "BOARD_FLOWER",
            isAvailable: true,
            stock: 50,
        },
    });
    boardProductId = board.id;
});

afterAll(async () => {
    if (createdOrderIds.length > 0) {
        await prisma.orderItem.deleteMany({ where: { orderId: { in: createdOrderIds } } });
        await prisma.delivery.deleteMany({ where: { orderId: { in: createdOrderIds } } });
        await prisma.order.deleteMany({ where: { id: { in: createdOrderIds } } });
    }
    if (rateLimitKeys.length > 0) {
        await prisma.rateLimit.deleteMany({ where: { key: { in: rateLimitKeys } } });
    }
    await prisma.product.deleteMany({ where: { id: { in: [productId, boardProductId] } } });
    await prisma.$disconnect();
});

describe("kode pesanan", () => {
    it("berformat HW-XXXXXX dengan karakter yang tidak ambigu", () => {
        const code = generateOrderCode();
        expect(code).toMatch(/^HW-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/);
    });

    it("normalisasi huruf kecil dan spasi", () => {
        expect(normalizeOrderCode("  hw-abc234 ")).toBe("HW-ABC234");
    });
});

describe("pembuatan pesanan", () => {
    it("menyimpan pesanan lengkap dan membuat tautan WA resmi", async () => {
        const result = await createOrderRecord(validInput(), { ip: uniqueIp() });
        expect(result.success).toBe(true);
        if (!result.success) return;
        createdOrderIds.push(result.orderId);

        expect(result.orderCode).toMatch(/^HW-[A-Z2-9]{6}$/);
        expect(result.waUrl.startsWith("https://wa.me/6282169512800?text=")).toBe(true);
        expect(decodeURIComponent(result.waUrl)).toContain(result.orderCode);

        const saved = await prisma.order.findUnique({
            where: { id: result.orderId },
            include: { items: true, delivery: true },
        });
        expect(saved).not.toBeNull();
        expect(saved?.status).toBe("PENDING_PAYMENT");
        expect(Number(saved?.totalAmount)).toBe(246000);
        expect(saved?.customerName).toBe("Ibu Tes");
        expect(saved?.customerPhone).toBe("081234567890");
        expect(saved?.recipientName).toBe("Bapak Penerima");
        expect(saved?.recipientPhone).toBe("081298765432");
        expect(saved?.deliveryAddress).toBe("Jl. Uji Coba No. 123, Sagulung, Batam");
        expect(saved?.notes).toBe("Tes otomatis");
        expect(saved?.items).toHaveLength(1);
        expect(saved?.items[0].itemName).toBe(productName);
        expect(saved?.items[0].quantity).toBe(2);
        expect(Number(saved?.items[0].price)).toBe(123000);
        expect(saved?.items[0].greetingType).toBe("Selamat Menempuh Hidup Baru");
        expect(saved?.items[0].targetName).toBe("Budi & Siti");
        expect(saved?.items[0].senderName).toBe("Keluarga Tes");
        expect(saved?.items[0].cardMessage).toBe("Selamat ya");
    });

    it("menghitung ulang harga dari pilihan ukuran di server", async () => {
        const result = await createOrderRecord(
            { ...validInput(), quantity: 1, optionUkuran: "besar" },
            { ip: uniqueIp() }
        );
        expect(result.success).toBe(true);
        if (!result.success) return;
        createdOrderIds.push(result.orderId);

        // Produk tes bertipe BOUQUET (harga katalog 123.000): ukuran besar +100.000.
        const saved = await prisma.order.findUnique({
            where: { id: result.orderId },
            include: { items: true },
        });
        expect(Number(saved?.items[0].price)).toBe(123000 + 100000);
        expect(Number(saved?.totalAmount)).toBe(123000 + 100000);
        // BOUQUET termasuk kelompok "tergantung stok".
        expect(saved?.items[0].notes).toBe("Ukuran: Besar; Tergantung stok");
        expect(decodeURIComponent(result.waUrl)).toContain("Pilihan: Ukuran: Besar; Tergantung stok");
    });

    it("menolak pilihan ukuran yang tidak dikenal tanpa menyimpan", async () => {
        const before = await prisma.order.count();
        const result = await createOrderRecord(
            { ...validInput(), optionUkuran: "tidak-ada" },
            { ip: uniqueIp() }
        );
        expect(result.success).toBe(false);
        if (!result.success) expect(result.fieldErrors?.ukuran).toBeTruthy();
        expect(await prisma.order.count()).toBe(before);
    });

    it("diantar tanpa titik peta ditolak", async () => {
        const before = await prisma.order.count();
        const result = await createOrderRecord(
            { ...validInput(), deliveryLatitude: "", deliveryLongitude: "" },
            { ip: uniqueIp() }
        );
        expect(result.success).toBe(false);
        if (!result.success) expect(result.fieldErrors?.fulfillment).toMatch(/titik peta/i);
        expect(await prisma.order.count()).toBe(before);
    });

    it("titik peta di luar jangkauan ditolak", async () => {
        const before = await prisma.order.count();
        const result = await createOrderRecord(
            { ...validInput(), deliveryLatitude: -6.2, deliveryLongitude: 106.8166 },
            { ip: uniqueIp() }
        );
        expect(result.success).toBe(false);
        if (!result.success) {
            expect(result.fieldErrors?.fulfillment).toBe(
                "Lokasi di luar jangkauan form. Hubungi kami lewat WhatsApp."
            );
        }
        expect(await prisma.order.count()).toBe(before);
    });

    it("titik di Rempang diterima", async () => {
        const result = await createOrderRecord(
            { ...validInput(), deliveryLatitude: 0.78, deliveryLongitude: 104.1 },
            { ip: uniqueIp() }
        );
        expect(result.success).toBe(true);
        if (!result.success) return;
        createdOrderIds.push(result.orderId);
        expect(result.order.deliveryLatitude).toBeCloseTo(0.78, 4);
        expect(result.order.deliveryLongitude).toBeCloseTo(104.1, 4);
    });

    it("titik di Galang diterima", async () => {
        const result = await createOrderRecord(
            { ...validInput(), deliveryLatitude: 0.72, deliveryLongitude: 104.12 },
            { ip: uniqueIp() }
        );
        expect(result.success).toBe(true);
        if (!result.success) return;
        createdOrderIds.push(result.orderId);
        expect(result.order.deliveryLatitude).toBeCloseTo(0.72, 4);
        expect(result.order.deliveryLongitude).toBeCloseTo(104.12, 4);
    });

    it("titik dari tempelan link Google Maps dipakai server", async () => {
        const result = await createOrderRecord(
            {
                ...validInput(),
                deliveryLatitude: "",
                deliveryLongitude: "",
                mapInput: "https://www.google.com/maps/@1.0368,103.9621,15z",
            },
            { ip: uniqueIp() }
        );
        expect(result.success).toBe(true);
        if (!result.success) return;
        createdOrderIds.push(result.orderId);
        expect(result.order.deliveryLatitude).toBeCloseTo(1.0368, 4);
        expect(result.order.deliveryLongitude).toBeCloseTo(103.9621, 4);
        expect(decodeURIComponent(result.waUrl)).toContain("maps/search/?api=1&query=1.036800,103.962100");
    });

    it("ambil di toko untuk buket: alamat boleh kosong", async () => {
        const result = await createOrderRecord(
            { ...validInput(), fulfillment: "PICKUP", deliveryAddress: "", deliveryLatitude: "", deliveryLongitude: "" },
            { ip: uniqueIp() }
        );
        expect(result.success).toBe(true);
        if (!result.success) return;
        createdOrderIds.push(result.orderId);
        expect(result.order.fulfillment).toBe("PICKUP");
        expect(result.order.deliveryAddress).toBe("");
        expect(result.order.deliveryLatitude).toBeNull();
        expect(decodeURIComponent(result.waUrl)).toContain("Penerimaan: Ambil di toko");
    });

    it("papan bunga tidak bisa diambil di toko", async () => {
        const before = await prisma.order.count();
        const result = await createOrderRecord(
            {
                ...validInput(),
                productId: boardProductId,
                fulfillment: "PICKUP",
                deliveryAddress: "",
                deliveryLatitude: "",
                deliveryLongitude: "",
            },
            { ip: uniqueIp() }
        );
        expect(result.success).toBe(false);
        if (!result.success) expect(result.fieldErrors?.fulfillment).toMatch(/Papan bunga/i);
        expect(await prisma.order.count()).toBe(before);
    });

    it("tanggal tutup toko ditolak di server", async () => {
        const closedDate = jakartaDate(3);
        await prisma.closedDate.upsert({
            where: { date: closedDate },
            update: { reason: "tes" },
            create: { date: closedDate, reason: "tes" },
        });
        try {
            const before = await prisma.order.count();
            const result = await createOrderRecord(
                { ...validInput(), deliveryDate: closedDate },
                { ip: uniqueIp() }
            );
            expect(result.success).toBe(false);
            if (!result.success) expect(result.fieldErrors?.deliveryDate).toContain("Toko tutup");
            expect(await prisma.order.count()).toBe(before);
        } finally {
            await prisma.closedDate.deleteMany({ where: { date: closedDate } });
        }
    });

    it("menolak isian yang tidak valid tanpa menyimpan", async () => {
        const before = await prisma.order.count();
        const input = { ...validInput(), customerName: "", recipientPhone: "abc" };
        const result = await createOrderRecord(input, { ip: uniqueIp() });
        expect(result.success).toBe(false);
        if (!result.success) {
            expect(result.fieldErrors?.customerName).toBeTruthy();
            expect(result.fieldErrors?.recipientPhone).toBeTruthy();
        }
        expect(await prisma.order.count()).toBe(before);
    });

    it("menolak honeypot tanpa menyimpan dan tanpa memakai kuota IP", async () => {
        const before = await prisma.order.count();
        const ip = uniqueIp();
        const result = await createOrderRecord({ ...validInput(), website: "https://spam.example" }, { ip });
        expect(result.success).toBe(false);
        expect(await prisma.order.count()).toBe(before);
        await expect(prisma.rateLimit.findUnique({ where: { key: `order:${ip}` } })).resolves.toBeNull();
    });

    it("menolak saat batas per IP habis", async () => {
        const ip = uniqueIp();
        await prisma.rateLimit.create({
            data: {
                key: `order:${ip}`,
                count: ORDER_RATE_LIMIT_MAX,
                resetAt: new Date(Date.now() + ORDER_RATE_LIMIT_WINDOW_MS),
            },
        });
        const before = await prisma.order.count();
        const result = await createOrderRecord(validInput(), { ip });
        expect(result.success).toBe(false);
        if (!result.success) expect(result.error).toContain("Terlalu banyak pesanan");
        expect(await prisma.order.count()).toBe(before);
    });
});

describe("promo papan bunga gandeng (dihitung di server)", () => {
    async function orderBoard(quantity: number) {
        const result = await createOrderRecord(
            {
                ...validInput(),
                productId: boardProductId,
                quantity,
                optionUkuran: "1-gandeng",
                deliveryDate: jakartaDate(2),
            },
            { ip: uniqueIp() }
        );
        expect(result.success).toBe(true);
        if (!result.success) return null;
        createdOrderIds.push(result.orderId);
        return result;
    }

    it("9 gandeng: tanpa bonus, total 9 x 250.000", async () => {
        const result = await orderBoard(9);
        if (!result) return;
        expect(result.order.items[0].bonusQuantity).toBe(0);
        expect(result.order.totalAmount).toBe(9 * 250_000);
        expect(decodeURIComponent(result.waUrl)).not.toContain("Promo papan bunga");
    });

    it("10 gandeng: bonus 1 gandeng, bayar 10 (2.500.000)", async () => {
        const result = await orderBoard(10);
        if (!result) return;
        expect(result.order.items[0].bonusQuantity).toBe(1);
        expect(result.order.totalAmount).toBe(10 * 250_000);
        expect(decodeURIComponent(result.waUrl)).toContain("gratis 1 gandeng (bayar 10, diantar 11)");
    });

    it("11 gandeng: bonus 1 gandeng", async () => {
        const result = await orderBoard(11);
        if (!result) return;
        expect(result.order.items[0].bonusQuantity).toBe(1);
        expect(result.order.totalAmount).toBe(11 * 250_000);
    });

    it("20 gandeng: bonus 2 gandeng", async () => {
        const result = await orderBoard(20);
        if (!result) return;
        expect(result.order.items[0].bonusQuantity).toBe(2);
        expect(result.order.totalAmount).toBe(20 * 250_000);
    });

    it("1 papan (bukan gandeng): tanpa bonus meski jumlah 10", async () => {
        const result = await createOrderRecord(
            {
                ...validInput(),
                productId: boardProductId,
                quantity: 10,
                optionUkuran: "1-papan",
                deliveryDate: jakartaDate(2),
            },
            { ip: uniqueIp() }
        );
        expect(result.success).toBe(true);
        if (!result.success) return;
        createdOrderIds.push(result.orderId);
        expect(result.order.items[0].bonusQuantity).toBe(0);
        expect(result.order.totalAmount).toBe(10 * 150_000);
    });
});

describe("pembatas frekuensi persisten", () => {
    it("mengizinkan sampai batas lalu memblokir (tersimpan di DB)", async () => {
        const key = `tes-${randomUUID()}`;
        rateLimitKeys.push(`uji:${key}`);
        const first = await checkPersistentRateLimit("uji", key, 2, 60000);
        const second = await checkPersistentRateLimit("uji", key, 2, 60000);
        const third = await checkPersistentRateLimit("uji", key, 2, 60000);
        expect(first.allowed).toBe(true);
        expect(second.allowed).toBe(true);
        expect(third.allowed).toBe(false);
        expect(third.retryAfterSeconds).toBeGreaterThan(0);

        const row = await prisma.rateLimit.findUnique({ where: { key: `uji:${key}` } });
        expect(row?.count).toBe(2);
    });
});

describe("lacak pesanan", () => {
    it("hanya menampilkan status, jadwal, item, dan foto bukti", async () => {
        const created = await createOrderRecord(validInput(), { ip: uniqueIp() });
        expect(created.success).toBe(true);
        if (!created.success) return;
        createdOrderIds.push(created.orderId);

        const tracked = await findTrackOrder(created.orderCode.toLowerCase());
        expect(tracked.success).toBe(true);
        if (!tracked.success) return;

        expect(tracked.data.code).toBe(created.orderCode);
        expect(tracked.data.status).toBe("PENDING_PAYMENT");
        expect(tracked.data.items).toHaveLength(1);
        expect(tracked.data.items[0].name).toBe(productName);

        const serialized = JSON.stringify(tracked.data);
        expect(serialized).not.toContain("081234567890");
        expect(serialized).not.toContain("081298765432");
        expect(serialized).not.toContain("Jl. Uji Coba");
        expect(serialized).not.toContain("Ibu Tes");
        expect(serialized).not.toContain("Bapak Penerima");
        expect(tracked.data).not.toHaveProperty("recipientPhone");
        expect(tracked.data).not.toHaveProperty("deliveryAddress");
        expect(tracked.data).not.toHaveProperty("customerPhone");
    });

    it("mengembalikan gagal untuk kode yang tidak ada", async () => {
        const tracked = await findTrackOrder("HW-ZZZZZZ");
        expect(tracked.success).toBe(false);
    });
});
