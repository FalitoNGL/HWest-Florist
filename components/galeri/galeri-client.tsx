"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import { BlurImage } from "@/components/ui/blur-image";
import { SmartImage } from "@/components/ui/smart-image";
import { cn } from "@/lib/utils";

type GalleryItem = {
    file: string;
    src: string;
    kategori: string;
    keterangan: string;
    isSample?: boolean;
    productId?: string;
};

const RATIOS = ["aspect-[3/4]", "aspect-square", "aspect-[4/5]", "aspect-[5/6]"];

/**
 * Galeri karya: filter kategori, grid bertingkat, dan tampilan foto besar.
 * Lightbox bisa ditutup dengan Esc atau tombol, digeser dengan panah/klik, dan fokus kembali ke pemicu.
 */
export function GaleriClient({
    items,
    categories,
    isSample,
}: {
    items: GalleryItem[];
    categories: string[];
    isSample: boolean;
}) {
    const [kategori, setKategori] = useState("");
    const [aktif, setAktif] = useState<number | null>(null);
    const reduce = useReducedMotion();
    const pemicuRef = useRef<HTMLElement | null>(null);
    const dialogRef = useRef<HTMLDivElement>(null);

    const filtered = useMemo(
        () => (kategori ? items.filter((item) => item.kategori === kategori) : items),
        [items, kategori]
    );

    const tutup = useCallback(() => {
        setAktif(null);
        pemicuRef.current?.focus();
    }, []);

    const geser = useCallback(
        (arah: number) => {
            setAktif((current) => {
                if (current === null) return current;
                const next = (current + arah + filtered.length) % filtered.length;
                return next;
            });
        },
        [filtered.length]
    );

    useEffect(() => {
        if (aktif === null) return;
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                event.preventDefault();
                tutup();
            } else if (event.key === "ArrowRight") {
                event.preventDefault();
                geser(1);
            } else if (event.key === "ArrowLeft") {
                event.preventDefault();
                geser(-1);
            } else if (event.key === "Tab") {
                // Fokus tetap di dalam dialog.
                const focusables = dialogRef.current?.querySelectorAll<HTMLElement>("button, a[href]");
                if (!focusables || focusables.length === 0) return;
                const first = focusables[0];
                const last = focusables[focusables.length - 1];
                if (event.shiftKey && document.activeElement === first) {
                    event.preventDefault();
                    last.focus();
                } else if (!event.shiftKey && document.activeElement === last) {
                    event.preventDefault();
                    first.focus();
                }
            }
        };
        document.addEventListener("keydown", onKey);
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        dialogRef.current?.focus();
        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = prevOverflow;
        };
    }, [aktif, geser, tutup]);

    const item = aktif !== null ? filtered[aktif] : null;

    return (
        <div>
            {/* Filter kategori */}
            <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
                <button
                    type="button"
                    onClick={() => setKategori("")}
                    className={cn("chip shrink-0", kategori === "" && "chip-active")}
                    aria-pressed={kategori === ""}
                >
                    Semua
                </button>
                {categories.map((name) => (
                    <button
                        key={name}
                        type="button"
                        onClick={() => setKategori(name)}
                        className={cn("chip shrink-0", kategori === name && "chip-active")}
                        aria-pressed={kategori === name}
                    >
                        {name}
                    </button>
                ))}
            </div>

            <p className="mt-4 text-sm text-subtle" aria-live="polite">
                {filtered.length} foto{isSample ? " contoh" : ""}.
            </p>

            {filtered.length > 0 ? (
                <div className="mt-4 columns-2 gap-3 md:columns-3 md:gap-4 lg:columns-4">
                    {filtered.map((entry, index) => {
                        const local = entry.src.startsWith("/");
                        return (
                            <div key={entry.src} className="mb-3 break-inside-avoid md:mb-4">
                                <button
                                    type="button"
                                    onClick={(event) => {
                                        pemicuRef.current = event.currentTarget;
                                        setAktif(index);
                                    }}
                                    className="photo-zoom group relative block w-full overflow-hidden rounded-card border border-line bg-surface text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
                                    aria-label={`Perbesar foto: ${entry.keterangan}`}
                                >
                                    <div className={`relative ${RATIOS[index % RATIOS.length]}`}>
                                        {local ? (
                                            <BlurImage
                                                src={entry.src}
                                                alt={entry.keterangan}
                                                fill
                                                sizes="(max-width: 768px) 50vw, 25vw"
                                                className="photo-zoom-target object-cover"
                                            />
                                        ) : (
                                            <SmartImage
                                                src={entry.src}
                                                alt={entry.keterangan}
                                                sizes="(max-width: 768px) 50vw, 25vw"
                                                className="photo-zoom-target object-cover"
                                            />
                                        )}
                                        {entry.isSample && (
                                            <span className="sample-badge absolute left-2 top-2">Foto contoh</span>
                                        )}
                                    </div>
                                    <div className="p-3">
                                        <p className="text-sm font-semibold leading-snug text-ink">
                                            {entry.keterangan}
                                        </p>
                                        <p className="mt-0.5 text-sm text-subtle">{entry.kategori}</p>
                                    </div>
                                </button>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="mt-6 rounded-card border-2 border-dashed border-line bg-surface p-10 text-center">
                    <p className="text-base font-semibold text-ink">Belum ada foto di kategori ini</p>
                    <button
                        type="button"
                        onClick={() => setKategori("")}
                        className="mt-4 inline-flex min-h-[44px] items-center rounded-btn border border-line bg-white px-5 font-semibold text-ink hover:border-ink"
                    >
                        Lihat semua foto
                    </button>
                </div>
            )}

            <AnimatePresence>
                {item && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: reduce ? 0 : 0.2 }}
                        className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 md:p-8"
                        role="dialog"
                        aria-modal="true"
                        aria-label={`Foto ${aktif !== null ? aktif + 1 : 1} dari ${filtered.length}`}
                        onClick={(event) => {
                            if (event.target === event.currentTarget) tutup();
                        }}
                    >
                        <div
                            ref={dialogRef}
                            tabIndex={-1}
                            className="relative w-full max-w-4xl outline-none"
                        >
                            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-card bg-black">
                                {item.src.startsWith("/") ? (
                                    <BlurImage
                                        src={item.src}
                                        alt={item.keterangan}
                                        fill
                                        sizes="(max-width: 1024px) 100vw, 900px"
                                        className="object-contain"
                                    />
                                ) : (
                                    <SmartImage
                                        src={item.src}
                                        alt={item.keterangan}
                                        sizes="(max-width: 1024px) 100vw, 900px"
                                        className="object-contain"
                                    />
                                )}
                                {item.isSample && (
                                    <span className="sample-badge absolute left-3 top-3">Foto contoh</span>
                                )}
                            </div>

                            <div className="mt-4 flex flex-wrap items-start justify-between gap-3 text-white">
                                <div className="min-w-0">
                                    <p className="text-base font-semibold">{item.keterangan}</p>
                                    <p className="text-sm text-white/75">
                                        {item.kategori} · {aktif !== null ? aktif + 1 : 1} / {filtered.length}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    {item.productId && (
                                        <Link
                                            href={`/product/${item.productId}`}
                                            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-btn bg-white px-4 text-sm font-semibold text-ink hover:bg-surface"
                                        >
                                            Pesan yang seperti ini <ArrowRight className="size-4" />
                                        </Link>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => geser(-1)}
                                        aria-label="Foto sebelumnya"
                                        className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                                    >
                                        <ChevronLeft className="size-5" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => geser(1)}
                                        aria-label="Foto berikutnya"
                                        className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                                    >
                                        <ChevronRight className="size-5" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={tutup}
                                        aria-label="Tutup tampilan foto"
                                        className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                                    >
                                        <X className="size-5" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
