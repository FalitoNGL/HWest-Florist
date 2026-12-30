"use client";

import { useRef, useState } from "react";
import { ImageOff, Trash2, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { pickCompressed } from "@/lib/resize-image";

interface FileUploadProps {
    /** URL gambar yang tersimpan. */
    value: string;
    onChange: (url?: string) => void;
    /** Apakah UPLOAD_DIR tersedia di server. Bila false, unggah dimatikan dengan pesan jelas. */
    uploadEnabled: boolean;
}

/**
 * Unggah satu foto lewat /api/uploads (wajib sesi admin). Server memvalidasi,
 * memperskali, dan mengonversi ke WebP. Bila UPLOAD_DIR belum diisi, unggah
 * dimatikan; input URL manual tetap bisa dipakai.
 */
/** Perkecil di browser: sisi terpanjang 1600 px, WebP q0.82. Gagal -> file asli. */
async function resizeBeforeUpload(file: File): Promise<File> {
    try {
        const bitmap = await createImageBitmap(file);
        const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
        const width = Math.max(1, Math.round(bitmap.width * scale));
        const height = Math.max(1, Math.round(bitmap.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
            bitmap.close();
            return file;
        }
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(bitmap, 0, 0, width, height);
        bitmap.close();

        const toBlob = (source: CanvasRenderingContext2D, type: string, quality: number) =>
            new Promise<Blob | null>((resolve) => source.canvas.toBlob(resolve, type, quality));

        const webpBlob = await toBlob(ctx, "image/webp", 0.82);
        // Safari/iOS bisa mengembalikan PNG berlabel webp; itu dibuang di pickCompressed.
        let jpegBlob: Blob | null = null;
        if (!webpBlob || webpBlob.type !== "image/webp" || webpBlob.size >= file.size) {
            const jpegCanvas = document.createElement("canvas");
            jpegCanvas.width = width;
            jpegCanvas.height = height;
            const jpegCtx = jpegCanvas.getContext("2d");
            if (jpegCtx) {
                jpegCtx.fillStyle = "#fff";
                jpegCtx.fillRect(0, 0, width, height);
                jpegCtx.drawImage(canvas, 0, 0);
                jpegBlob = await new Promise<Blob | null>((resolve) => jpegCanvas.toBlob(resolve, "image/jpeg", 0.85));
            }
        }

        const choice = pickCompressed(
            file.size,
            webpBlob ? { type: webpBlob.type, size: webpBlob.size } : null,
            jpegBlob ? { type: jpegBlob.type, size: jpegBlob.size } : null
        );
        if (choice === "original") return file;

        const blob = choice === "webp" ? webpBlob! : jpegBlob!;
        const ext = blob.type === "image/jpeg" ? "jpg" : "webp";
        const base = file.name.replace(/\.[^.]+$/, "") || "foto";
        return new File([blob], `${base}.${ext}`, { type: blob.type });
    } catch {
        return file;
    }
}

async function uploadToServer(file: File): Promise<string> {
    const body = new FormData();
    body.append("file", file);

    const response = await fetch("/api/uploads", { method: "POST", body });
    if (!response.ok) {
        let message = "Unggah gagal.";
        try {
            const data = (await response.json()) as { error?: string };
            if (data.error) message = data.error;
        } catch {
            // Jawaban bukan JSON; pakai pesan umum.
        }
        throw new Error(message);
    }

    const data = (await response.json()) as { url?: string };
    if (!data.url) throw new Error("Respons upload tidak valid.");
    return data.url;
}

export function FileUpload({ value, onChange, uploadEnabled }: FileUploadProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [uploading, setUploading] = useState(false);

    async function handleFile(file: File) {
        if (uploading) return;
        setUploading(true);
        try {
            const compressed = await resizeBeforeUpload(file);
            const url = await uploadToServer(compressed);
            onChange(url);
            toast.success("Foto terunggah");
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Unggah gagal.");
        } finally {
            setUploading(false);
            if (inputRef.current) inputRef.current.value = "";
        }
    }

    if (value) {
        return (
            <div className="relative overflow-hidden rounded-card border border-line bg-surface" data-upload-status="has-file">
                <img src={value} alt="Foto terpilih" className="h-36 w-full object-cover" />
                <button
                    type="button"
                    onClick={() => onChange("")}
                    className="absolute right-2 top-2 inline-flex h-11 items-center gap-1.5 rounded-btn border border-line bg-white px-3 text-sm font-semibold text-ink shadow-card hover:bg-surface"
                    aria-label="Hapus foto"
                >
                    <Trash2 className="size-4" /> Hapus foto
                </button>
            </div>
        );
    }

    if (!uploadEnabled) {
        return (
            <div
                className="flex items-start gap-3 rounded-card border border-dashed border-line bg-surface p-3.5 text-sm text-subtle"
                data-upload-status="disabled"
            >
                <ImageOff className="mt-0.5 size-5 shrink-0 text-subtle" />
                <p>
                    <span className="font-semibold text-ink">Unggah foto belum aktif.</span> Server belum diatur
                    (<code className="text-sm">UPLOAD_DIR</code>). Untuk sementara tempel URL foto di kolom URL di
                    bawah, atau minta pengelola mengisi UPLOAD_DIR lalu jalankan ulang server.
                </p>
            </div>
        );
    }

    return (
        <div data-upload-status={uploading ? "uploading" : "ready"}>
            <input
                ref={inputRef}
                id="foto-upload"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) void handleFile(file);
                }}
            />
            <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={uploading}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-btn border border-line bg-surface px-4 text-sm font-semibold text-ink hover:bg-subtle/10 disabled:cursor-not-allowed disabled:opacity-60"
            >
                <UploadCloud className="size-4" />
                {uploading ? "Mengunggah…" : "Pilih foto"}
            </button>
            <p className="mt-2 text-sm text-subtle">JPG/PNG/WebP maksimal 4 MB; foto diproses otomatis.</p>
        </div>
    );
}