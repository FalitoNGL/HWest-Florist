import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { NextRequest } from "next/server";
import sharp from "sharp";

vi.mock("@/lib/session", () => ({ verifyAdminToken: vi.fn() }));

import { POST } from "@/app/api/uploads/route";
import { verifyAdminToken } from "@/lib/session";
import { MAX_UPLOAD_BYTES, saveUpload } from "@/lib/uploads";
import { GET as GET_FILE } from "@/app/files/[slug]/route";

async function png(size = 32): Promise<Buffer> {
    return sharp({ create: { width: size, height: size, channels: 3, background: "#ff0000" } })
        .png()
        .toBuffer();
}

function fileFrom(buffer: Buffer, name: string, type: string): File {
    return new File([Uint8Array.from(buffer)], name, { type });
}

describe("upload lokal", () => {
    let dir: string;

    beforeEach(async () => {
        dir = await mkdtemp(path.join(tmpdir(), "hwest-upload-"));
        process.env.UPLOAD_DIR = dir;
        vi.mocked(verifyAdminToken).mockReset();
    });

    afterEach(async () => {
        delete process.env.UPLOAD_DIR;
        await rm(dir, { recursive: true, force: true });
    });

    it("menyimpan WebP dan mengembalikan URL", async () => {
        const file = fileFrom(await png(), "foto.png", "image/png");
        const result = await saveUpload(file, "https://florist.example");

        expect(result.filename).toMatch(/\.webp$/);
        expect(result.url).toBe(`https://florist.example/files/${result.filename}`);

        const stored = await readFile(path.join(dir, result.filename));
        expect((await sharp(stored).metadata()).format).toBe("webp");
    });

    it("menolak file di atas 4 MB", async () => {
        const file = fileFrom(Buffer.alloc(MAX_UPLOAD_BYTES + 1), "besar.png", "image/png");

        await expect(saveUpload(file, "https://florist.example")).rejects.toMatchObject({
            status: 413,
        });
    });

    it("menolak non-gambar", async () => {
        const file = fileFrom(Buffer.from("bukan gambar"), "b.txt", "text/plain");

        await expect(saveUpload(file, "https://florist.example")).rejects.toMatchObject({
            status: 415,
        });
    });

    it("menyajikan file yang tersimpan", async () => {
        const file = fileFrom(await png(), "foto.png", "image/png");
        const saved = await saveUpload(file, "https://florist.example");
        const response = await GET_FILE(new Request(`http://localhost/files/${saved.filename}`), {
            params: Promise.resolve({ slug: saved.filename }),
        });

        expect(response.status).toBe(200);
        expect(response.headers.get("content-type")).toBe("image/webp");
        expect(response.headers.get("cache-control")).toContain("immutable");
        expect(Buffer.from(await response.arrayBuffer()).equals(
            await readFile(path.join(dir, saved.filename)),
        )).toBe(true);
    });

    it("route menolak nama file yang bukan hasil upload", async () => {
        const response = await GET_FILE(new Request("http://localhost/files/..%2F..%2Fetc%2Fpasswd"), {
            params: Promise.resolve({ slug: "..%2F..%2Fetc%2Fpasswd" }),
        });

        expect(response.status).toBe(404);
    });

    it("route menolak tanpa sesi admin", async () => {
        vi.mocked(verifyAdminToken).mockResolvedValue(false);
        const form = new FormData();
        form.append("file", fileFrom(await png(), "a.png", "image/png"));
        const request = new NextRequest("http://localhost/api/uploads", {
            method: "POST",
            body: form,
            headers: { cookie: "admin_session=x" },
        });

        const response = await POST(request);

        expect(response.status).toBe(401);
    });

    it("route menerima sesi admin dan mengembalikan URL", async () => {
        vi.mocked(verifyAdminToken).mockResolvedValue(true);
        const form = new FormData();
        form.append("file", fileFrom(await png(), "a.png", "image/png"));
        const request = new NextRequest("http://localhost/api/uploads", {
            method: "POST",
            body: form,
            headers: {
                cookie: "admin_session=x",
                host: "florist.hwest.web.id",
                "x-forwarded-proto": "https",
            },
        });

        const response = await POST(request);
        const body = (await response.json()) as { url?: string };

        expect(response.status).toBe(201);
        expect(body.url).toMatch(/^https:\/\/florist\.hwest\.web\.id\/files\/[0-9a-f-]+\.webp$/);
    });
});
