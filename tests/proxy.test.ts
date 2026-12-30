import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("@/lib/session-token", () => ({
    SESSION_COOKIE: "session",
    verifySessionToken: vi.fn(),
}));

import proxy from "@/proxy";
import { verifySessionToken } from "@/lib/session-token";

describe("proxy: redirect di belakang reverse proxy", () => {
    beforeEach(() => {
        vi.mocked(verifySessionToken).mockReset();
    });

    it("/admin tanpa sesi memakai Host dan X-Forwarded-Proto dari luar", async () => {
        vi.mocked(verifySessionToken).mockResolvedValue(false);
        const request = new NextRequest("http://localhost:3000/admin", {
            headers: {
                host: "florist.hwest.web.id",
                "x-forwarded-proto": "https",
            },
        });

        const response = await proxy(request);

        expect(response.headers.get("location")).toBe(
            "https://florist.hwest.web.id/login?next=%2Fadmin",
        );
    });

    it("/login dengan sesi mengarah ke /admin/dashboard pada domain Host", async () => {
        vi.mocked(verifySessionToken).mockResolvedValue(true);
        const request = new NextRequest("http://localhost:3000/login", {
            headers: {
                host: "florist.hwest.web.id",
                "x-forwarded-proto": "https",
            },
        });

        const response = await proxy(request);

        expect(response.headers.get("location")).toBe("https://florist.hwest.web.id/admin/dashboard");
    });

    it("sesi habis di /admin/orders?order=... mengarahkan ke login dengan next internal", async () => {
        vi.mocked(verifySessionToken).mockResolvedValue(false);
        const request = new NextRequest("http://localhost:3000/admin/orders?order=abcdef12", {
            headers: {
                host: "florist.hwest.web.id",
                "x-forwarded-proto": "https",
            },
        });

        const response = await proxy(request);

        expect(response.headers.get("location")).toBe(
            "https://florist.hwest.web.id/login?next=%2Fadmin%2Forders%3Forder%3Dabcdef12",
        );
    });

    it("fallback protokol request bila X-Forwarded-Proto kosong", async () => {
        vi.mocked(verifySessionToken).mockResolvedValue(false);
        const request = new NextRequest("http://localhost:3000/admin", {
            headers: { host: "florist.hwest.web.id" },
        });

        const response = await proxy(request);

        expect(response.headers.get("location")).toBe(
            "http://florist.hwest.web.id/login?next=%2Fadmin",
        );
    });
});
