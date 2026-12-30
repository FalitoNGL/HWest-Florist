"use client";

import { UploadDropzone } from "@uploadthing/react";
import { ImageOff, Trash2, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import type { OurFileRouter } from "@/app/api/uploadthing/core";
import { useRef, useState } from "react";
import { pickCompressed } from "@/lib/resize-image";

interface FileUploadProps {
    /** URL gambar yang tersimpan. */
    value: string;
    onChange: (url?: string) => void;
    /** Apakah UPLOADTHING_TOKEN tersedia di server. Bila false, unggah dimatikan dengan pesan jelas. */
    uploadEnabled: boolean;
}

/**
 * Unggah satu foto lewat UploadThing (endpoint `imageUploader`, wajib sesi admin).
 * Bila token UploadThing belum diisi, tampilkan pesan; input URL manual tetap bisa dipakai.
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

export function FileUpload({ value, onChange, uploadEnabled }: FileUploadProps) {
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
                    <span className="font-semibold text-ink">Unggah foto belum aktif.</span> Server belum memiliki
                    token UploadThing (<code className="text-sm">UPLOADTHING_TOKEN</code>). Untuk sementara tempel URL
                    foto di kolom URL di bawah, atau minta pengelola mengisi token lalu jalankan ulang server.
                </p>
            </div>
        );
    }

    return (
        <div data-upload-status="ready">
            <UploadDropzone<OurFileRouter, "imageUploader">
                endpoint="imageUploader"
                onBeforeUploadBegin={(files) => Promise.all(files.map(resizeBeforeUpload))}
                onClientUploadComplete={(res) => {
                    const url = res?.[0]?.url;
                    if (url) {
                        onChange(url);
                        toast.success("Foto terunggah");
                    }
                }}
                onUploadError={(error: Error) => {
                    toast.error(`Unggah gagal: ${error.message}`);
                }}
                onUploadBegin={() => {
                    toast.loading("Mengunggah foto…", { id: "upload-foto" });
                }}
                className="ut-label:text-sm ut-allowed-content:text-sm ut-button:bg-brand ut-button:text-white ut-button:after:bg-brand-dark ut-label:text-ink ut-allowed-content:text-subtle ut-readying:bg-brand/50 rounded-card border border-dashed border-line bg-surface px-4 py-6"
                content={{
                    label: "Seret foto ke sini atau klik untuk memilih",
                    "allowedContent": "JPG/PNG maksimal 4 MB",
                    button: ({ isUploading }) => (isUploading ? "Mengunggah…" : "Pilih foto"),
                }}
            />
            <p className="mt-1.5 flex items-center gap-1.5 text-sm text-subtle">
                <UploadCloud className="size-4" /> Foto tersimpan di UploadThing; URL-nya otomatis mengisi kolom di
                bawah.
            </p>
        </div>
    );
}
