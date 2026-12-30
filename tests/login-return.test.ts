import { beforeEach, describe, expect, it, vi } from "vitest";

const redirect = vi.hoisted(() =>
    vi.fn((url: string) => {
        throw new Error(`REDIRECT:${url}`);
    }),
);

vi.mock("next/navigation", () => ({ redirect }));
vi.mock("next/headers", () => ({
    headers: async () => new Headers({ "x-forwarded-for": "127.0.0.1" }),
}));
vi.mock("@/lib/auth", () => ({
    verifyAdminPassword: async () => true,
    changeAdminPassword: vi.fn(),
}));
vi.mock("@/lib/rate-limit", () => ({
    checkLoginLimit: async () => ({ blocked: false, retryAfterSeconds: 0 }),
    clearLoginFailures: vi.fn(async () => undefined),
    recordLoginFailure: vi.fn(),
}));
vi.mock("@/lib/session", () => ({
    startAdminSession: vi.fn(async () => undefined),
    endAdminSession: vi.fn(async () => undefined),
    requireAdmin: vi.fn(async () => undefined),
}));

import { loginAdmin } from "@/app/actions/auth";

function formWith(next: string): FormData {
    const form = new FormData();
    form.set("password", "password-yang-salah-saja");
    form.set("next", next);
    return form;
}

describe("login: kembali ke pesanan", () => {
    beforeEach(() => {
        redirect.mockClear();
    });

    it("setelah login membuka /admin/orders?order=id", async () => {
        await expect(loginAdmin(null, formWith("/admin/orders?order=abcdef12"))).rejects.toThrow(
            "REDIRECT:/admin/orders?order=abcdef12",
        );
        expect(redirect).toHaveBeenCalledWith("/admin/orders?order=abcdef12");
    });

    it("next eksternal diabaikan", async () => {
        await expect(loginAdmin(null, formWith("https://evil.example/admin"))).rejects.toThrow(
            "REDIRECT:/admin/dashboard",
        );
        expect(redirect).toHaveBeenCalledWith("/admin/dashboard");
    });
});
