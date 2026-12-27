import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ cookieValue: undefined as string | undefined }));

vi.mock("next/headers", () => ({
    cookies: vi.fn(async () => ({
        get: (name: string) =>
            name === "admin_session" && state.cookieValue ? { name, value: state.cookieValue } : undefined,
        set: vi.fn(),
    })),
}));

vi.mock("next/cache", () => ({
    revalidatePath: vi.fn(),
    revalidateTag: vi.fn(),
}));

import { createSessionToken, verifySessionToken } from "@/lib/session-token";
import { getPasswordVersion } from "@/lib/auth";
import { isAdmin, requireAdmin, UnauthorizedError } from "@/lib/session";
import { saveProduct, deleteProduct, updateOrderStatus, saveSettingsAction } from "@/app/actions/admin";

describe("token sesi admin", () => {
    it("menerima token yang dibuat server", async () => {
        const token = await createSessionToken(await getPasswordVersion());
        await expect(verifySessionToken(token)).resolves.toBe(true);
    });

    it("menolak token kosong, acak, atau diubah", async () => {
        const token = await createSessionToken(await getPasswordVersion());
        const [payload, signature] = token.split(".");

        await expect(verifySessionToken(undefined)).resolves.toBe(false);
        await expect(verifySessionToken("")).resolves.toBe(false);
        await expect(verifySessionToken("admin")).resolves.toBe(false);
        await expect(verifySessionToken("palsu.token")).resolves.toBe(false);
        await expect(verifySessionToken(`${payload}.${signature.slice(0, -2)}xx`)).resolves.toBe(false);

        // Payload diubah (mis. exp diperpanjang) tanpa tanda tangan baru
        const forgedPayload = Buffer.from(JSON.stringify({ sub: "admin", iat: 0, exp: 9999999999 })).toString(
            "base64url"
        );
        await expect(verifySessionToken(`${forgedPayload}.${signature}`)).resolves.toBe(false);

        // Tanda tangan palsu dengan panjang sama
        const fakeSignature = `${signature.slice(0, -1)}${signature.endsWith("A") ? "B" : "A"}`;
        await expect(verifySessionToken(`${payload}.${fakeSignature}`)).resolves.toBe(false);
    });
});

describe("admin tanpa sesi ditolak", () => {
    beforeEach(() => {
        state.cookieValue = undefined;
    });

    it("isAdmin false dan requireAdmin melempar UnauthorizedError tanpa cookie", async () => {
        await expect(isAdmin()).resolves.toBe(false);
        await expect(requireAdmin()).rejects.toBeInstanceOf(UnauthorizedError);
    });

    it("cookie palsu tetap ditolak", async () => {
        state.cookieValue = "payloadpalsu.signaturepalsu";
        await expect(isAdmin()).resolves.toBe(false);
        await expect(saveProduct(null, new FormData())).rejects.toBeInstanceOf(UnauthorizedError);
    });

    it("aksi admin menolak panggilan tanpa login", async () => {
        const form = new FormData();
        form.set("name", "Produk Tanpa Izin");
        form.set("price", "1000");
        form.set("type", "BOUQUET");

        await expect(saveProduct(null, form)).rejects.toBeInstanceOf(UnauthorizedError);
        await expect(deleteProduct("id-apa-saja")).rejects.toBeInstanceOf(UnauthorizedError);
        await expect(updateOrderStatus("id-apa-saja", "PAID")).rejects.toBeInstanceOf(UnauthorizedError);
        await expect(saveSettingsAction(null, new FormData())).rejects.toBeInstanceOf(UnauthorizedError);
    });

    it("sesi valid diterima", async () => {
        state.cookieValue = await createSessionToken(await getPasswordVersion());
        await expect(isAdmin()).resolves.toBe(true);
        await expect(requireAdmin()).resolves.toBeUndefined();
    });
});
