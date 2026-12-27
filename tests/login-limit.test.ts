import "dotenv/config";
import { randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { checkLoginLimit, clearLoginFailures, recordLoginFailure } from "@/lib/rate-limit";

const keys: string[] = [];

function kunciBaru(): string {
    const key = `login:tes-${randomUUID().slice(0, 8)}`;
    keys.push(key);
    return key;
}

afterAll(async () => {
    await prisma.rateLimit.deleteMany({ where: { key: { in: keys } } });
    await prisma.$disconnect();
});

describe("pembatas percobaan login (database)", () => {
    it("mengunci setelah 5 kegagalan dan menyimpan hitungannya di tabel RateLimit", async () => {
        const key = kunciBaru();

        for (let i = 1; i <= 4; i++) {
            const r = await recordLoginFailure(key);
            expect(r.blocked).toBe(false);
        }

        const kelima = await recordLoginFailure(key);
        expect(kelima.blocked).toBe(true);
        expect(kelima.retryAfterSeconds).toBeGreaterThan(0);

        const row = await prisma.rateLimit.findUnique({ where: { key } });
        expect(row?.count).toBe(5);
        expect(row!.resetAt.getTime()).toBeGreaterThan(Date.now());

        const cek = await checkLoginLimit(key);
        expect(cek.blocked).toBe(true);
        expect(cek.retryAfterSeconds).toBeGreaterThan(0);
    });

    it("tetap terkunci setelah peta memori proses dikosongkan (bukti tersimpan di database)", async () => {
        const key = kunciBaru();
        for (let i = 0; i < 5; i++) await recordLoginFailure(key);

        const g = globalThis as unknown as { __hwestLoginAttempts?: Map<string, unknown> };
        g.__hwestLoginAttempts?.clear();

        const cek = await checkLoginLimit(key);
        expect(cek.blocked).toBe(true);
    });

    it("clearLoginFailures menghapus catatan sehingga bisa mencoba lagi", async () => {
        const key = kunciBaru();
        for (let i = 0; i < 5; i++) await recordLoginFailure(key);
        expect((await checkLoginLimit(key)).blocked).toBe(true);

        await clearLoginFailures(key);
        expect((await checkLoginLimit(key)).blocked).toBe(false);
        expect(await prisma.rateLimit.findUnique({ where: { key } })).toBeNull();

        const lagi = await recordLoginFailure(key);
        expect(lagi.blocked).toBe(false);
    });

    it("jendela kedaluwarsa: catatan lama tidak memblokir", async () => {
        const key = kunciBaru();
        await prisma.rateLimit.create({
            data: { key, count: 5, resetAt: new Date(Date.now() - 1000) },
        });
        expect((await checkLoginLimit(key)).blocked).toBe(false);
        const r = await recordLoginFailure(key);
        expect(r.blocked).toBe(false);
        const row = await prisma.rateLimit.findUnique({ where: { key } });
        expect(row?.count).toBe(1);
    });
});
