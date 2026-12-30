export type BlobCandidate = { type: string; size: number };

/**
 * Pilih hasil kompresi: WebP kalau valid dan lebih kecil, JPEG kalau valid dan lebih kecil,
 * kalau tidak ada yang lebih kecil pakai file asli. Blob yang tipe-nya bukan jenis yang
 * diharapkan (mis. PNG berlabel image/webp di Safari) diabaikan.
 */
export function pickCompressed(
    originalSize: number,
    webp: BlobCandidate | null,
    jpeg: BlobCandidate | null
): "webp" | "jpeg" | "original" {
    const valid = (candidate: BlobCandidate | null, type: string) =>
        !!candidate && candidate.type === type && candidate.size > 0 && candidate.size < originalSize;
    const webpOk = valid(webp, "image/webp");
    const jpegOk = valid(jpeg, "image/jpeg");
    if (webpOk && jpegOk) return webp!.size <= jpeg!.size ? "webp" : "jpeg";
    if (webpOk) return "webp";
    if (jpegOk) return "jpeg";
    return "original";
}
