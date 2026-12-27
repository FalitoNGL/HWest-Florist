import { createUploadthing, type FileRouter } from "uploadthing/next";
import { SESSION_COOKIE } from "@/lib/session-token";
import { verifyAdminToken } from "@/lib/session";

const f = createUploadthing();

export const ourFileRouter = {
    imageUploader: f({ image: { maxFileSize: "4MB", maxFileCount: 1 } })
        .middleware(async ({ req }) => {
            // Wajib admin: cookie sesi bertanda tangan harus valid dan cocok dengan password yang berlaku.
            const cookieHeader = req.headers.get("cookie") ?? "";
            const raw = cookieHeader
                .split(";")
                .map((part) => part.trim())
                .find((part) => part.startsWith(`${SESSION_COOKIE}=`))
                ?.slice(SESSION_COOKIE.length + 1);
            const valid = await verifyAdminToken(raw ? decodeURIComponent(raw) : undefined);
            if (!valid) {
                throw new Error("Tidak terautentikasi. Upload hanya untuk admin.");
            }
            return { user: "admin" };
        })
        .onUploadComplete(async ({ metadata, file }) => {
            return { uploadedBy: metadata.user, url: file.url };
        }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
