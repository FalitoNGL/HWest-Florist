import "dotenv/config";
import { createHmac } from "node:crypto";
import bcrypt from "bcryptjs";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
    cookieValue: undefined as string | undefined,
    sets: [] as { name: string; value: string }[],
}));

vi.mock("next/headers", () => ({
    cookies: vi.fn(async () => ({
        get: (name: string) =>
            name === "admin_session" && state.cookieValue ? { name, value: state.cookieValue } : undefined,
        set: (name: string, value: string) => {
            state.sets.push({ name, value });
            state.cookieValue = value;
        },
    })),
}));

import { prisma } from "@/lib/prisma";
import { getPasswordVersion } from "@/lib/auth";
import { createSessionToken } from "@/lib/session-token";
import { isAdmin, verifyAdminToken } from "@/lib/session";
import { changePasswordAdmin } from "@/app/actions/auth";

const HASH_KEY = "ADMIN_PASSWORD_HASH";
const LAMA = "LamaUji12345";
const BARU = "BaruUji12345";
let snapshot: string | null = null;

beforeAll(async () => {
    const row = await prisma.storeConfig.findUnique({ where: { key: HASH_KEY } });
    snapshot = row?.value ?? null;
    // Pasang password uji yang diketahui agar alur ganti password bisa diuji.
    await prisma.storeConfig.upsert({
        where: { key: HASH_KEY },
        update: { value: await bcrypt.hash(LAMA, 10) },
        create: { key: HASH_KEY, value: await bcrypt.hash(LAMA, 10) },
    });
});

afterAll(async () => {
    // Kembalikan kondisi database dev seperti semula.
    if (snapshot === null) {
        await prisma.storeConfig.deleteMany({ where: { key: HASH_KEY } });
    } else {
        await prisma.storeConfig.update({ where: { key: HASH_KEY }, data: { value: snapshot } });
    }
    await prisma.$disconnect();
});

describe("ganti password menggugurkan sesi lama", () => {
    it("token dengan versi password lama ditolak setelah password diganti", async () => {
        const pvLama = await getPasswordVersion();
        const tokenLama = await createSessionToken(pvLama);
        state.cookieValue = tokenLama;
        await expect(isAdmin()).resolves.toBe(true);

        state.sets.length = 0;
        const form = new FormData();
        form.set("currentPassword", LAMA);
        form.set("newPassword", BARU);
        form.set("confirmPassword", BARU);

        const result = await changePasswordAdmin(null, form);
        expect(result).toEqual({ success: true });

        // Sesi lama tidak berlaku lagi.
        await expect(verifyAdminToken(tokenLama)).resolves.toBe(false);

        // Admin yang mengganti menerima cookie sesi baru, dan sesi baru itu valid.
        const setBaru = state.sets.find((s) => s.name === "admin_session" && s.value);
        expect(setBaru).toBeTruthy();
        expect(setBaru!.value).not.toBe(tokenLama);
        state.cookieValue = setBaru!.value;
        await expect(isAdmin()).resolves.toBe(true);

        // Versi password berubah setelah pergantian.
        const pvBaru = await getPasswordVersion();
        expect(pvBaru).not.toBe(pvLama);

        // Token versi lama buatan baru pun tetap ditolak.
        const tokenPalsu = await createSessionToken(pvLama);
        await expect(verifyAdminToken(tokenPalsu)).resolves.toBe(false);

        // Token bertanda tangan sah tetapi tanpa pv (format lama) ditolak.
        const tanpaPv = tokenTanpaPv();
        await expect(verifyAdminToken(tanpaPv)).resolves.toBe(false);
    });
});

/** Token bertanda tangan sah dengan SESSION_SECRET, tetapi tanpa `pv` (format lama). */
function tokenTanpaPv(): string {
    const payload = Buffer.from(JSON.stringify({ sub: "admin", iat: 0, exp: 9999999999 })).toString("base64url");
    const sig = createHmac("sha256", process.env.SESSION_SECRET!).update(payload).digest("base64url");
    return `${payload}.${sig}`;
}
