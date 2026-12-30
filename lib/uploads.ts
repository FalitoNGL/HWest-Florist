import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
export const MAX_UPLOAD_SIDE = 1600;
export const MAX_PIXELS = 40_000_000;
const UPLOAD_EXTENSION = ".webp";

export class UploadError extends Error {
    readonly status: number;

    constructor(message: string, status: number) {
        super(message);
        this.name = "UploadError";
        this.status = status;
    }
}

export function isUploadConfigured(): boolean {
    return Boolean(process.env.UPLOAD_DIR?.trim());
}

export function uploadDir(): string {
    const dir = process.env.UPLOAD_DIR?.trim();
    if (!dir) throw new UploadError("Unggah foto belum dikonfigurasi di server.", 503);
    return path.resolve(dir);
}

export function buildFileUrl(origin: string, filename: string): string {
    return new URL(`/files/${encodeURIComponent(filename)}`, origin).toString();
}

export async function saveUpload(file: File, origin: string): Promise<{ url: string; filename: string }> {
    if (!(file instanceof File)) throw new UploadError("File tidak valid.", 400);
    if (file.size === 0) throw new UploadError("File kosong.", 400);
    if (file.size > MAX_UPLOAD_BYTES) throw new UploadError("Ukuran foto maksimal 4 MB.", 413);

    const input = Buffer.from(await file.arrayBuffer());

    let metadata;
    try {
        metadata = await sharp(input, { limitInputPixels: MAX_PIXELS }).metadata();
    } catch {
        throw new UploadError("File bukan gambar yang didukung (JPG/PNG/WebP).", 415);
    }
    if (!metadata.width || !metadata.height) throw new UploadError("Dimensi gambar tidak valid.", 415);
    if (metadata.width * metadata.height > MAX_PIXELS) {
        throw new UploadError("Resolusi gambar terlalu besar.", 415);
    }
    if (!["jpeg", "png", "webp"].includes(metadata.format ?? "")) {
        throw new UploadError("Format gambar tidak didukung.", 415);
    }

    let output: Buffer;
    try {
        output = await sharp(input, { limitInputPixels: MAX_PIXELS })
            .rotate()
            .resize({
                width: MAX_UPLOAD_SIDE,
                height: MAX_UPLOAD_SIDE,
                fit: "inside",
                withoutEnlargement: true,
            })
            .webp({ quality: 82 })
            .toBuffer();
    } catch {
        throw new UploadError("Gambar tidak dapat diproses.", 415);
    }

    const filename = `${crypto.randomUUID()}${UPLOAD_EXTENSION}`;
    const dir = uploadDir();
    await fs.mkdir(dir, { recursive: true, mode: 0o750 });

    const tempPath = path.join(dir, `.${filename}.tmp`);
    const finalPath = path.join(dir, filename);
    try {
        await fs.writeFile(tempPath, output, { mode: 0o640 });
        await fs.rename(tempPath, finalPath);
    } catch (error) {
        await fs.unlink(tempPath).catch(() => {});
        throw error;
    }

    return { url: buildFileUrl(origin, filename), filename };
}