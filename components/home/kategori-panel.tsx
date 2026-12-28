"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PRODUCT_TYPE_LABELS } from "@/lib/constants";
import type { Panel } from "@/lib/home-content";

/**
 * Tiga panel foto tinggi (Papan Bunga, Buket, Dekorasi) menggantikan kartu kategori lama.
 * Di desktop panel melebar saat dipilih atau difokus; di HP bertumpuk dan selalu terbuka
 * agar subkategori tetap bisa disentuh. Tombol transparan menutupi panel (klik, sentuh,
 * keyboard, aria-pressed); tautan subkategori dan "Lihat semua" duduk di lapisan atasnya.
 */
export function KategoriPanel({ panels }: { panels: Panel[] }) {
    const [aktif, setAktif] = useState<number | null>(0);

    return (
        <section className="container-page section pt-0">
            <h2 className="font-display text-3xl font-medium text-ink md:text-4xl">Pilih jenis bunga</h2>
            <div className="mt-6 flex flex-col gap-3 md:flex-row md:gap-4">
                {panels.map((panel, index) => {
                    const expanded = aktif === index;
                    return (
                        <div
                            key={panel.type}
                            onPointerEnter={(event) => {
                                if (event.pointerType === "mouse") setAktif(index);
                            }}
                            className={`relative overflow-hidden rounded-card border border-line bg-ink transition-[flex-grow] duration-500 ease-out md:basis-0 md:min-h-[520px] ${
                                expanded ? "md:grow-[2.4]" : "md:grow"
                            }`}
                        >
                            <button
                                type="button"
                                aria-pressed={expanded}
                                aria-label={`${panel.label}: ${expanded ? "tampilkan lebih ringkas" : "lebarkan panel"}`}
                                onClick={() => setAktif(expanded ? null : index)}
                                onFocus={() => setAktif(index)}
                                className="absolute inset-0 z-[1] cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
                            />
                            <img
                                aria-hidden
                                src={panel.photo}
                                alt=""
                                loading="lazy"
                                decoding="async"
                                className="photo-zoom-target absolute inset-0 h-full w-full object-cover"
                            />
                            <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                            <span className="sample-badge absolute left-3 top-3 z-[2]">Foto contoh</span>

                            <div className="pointer-events-none relative z-[2] flex min-h-[320px] flex-col justify-end p-5 pt-24 md:min-h-[520px] md:p-6">
                                <p className="font-display text-[32px] font-medium leading-none text-white md:text-[40px]">
                                    {panel.label}
                                </p>
                                {panel.subTypes.length > 0 ? (
                                    <div className="pointer-events-auto mt-4 flex flex-wrap gap-2">
                                        {panel.subTypes.map((sub) => (
                                            <Link
                                                key={sub}
                                                href={`/shop?kategori=${sub}`}
                                                className="inline-flex min-h-[44px] items-center rounded-chip border border-white/50 bg-black/30 px-3.5 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-ink"
                                            >
                                                {PRODUCT_TYPE_LABELS[sub]}
                                            </Link>
                                        ))}
                                    </div>
                                ) : null}
                                <Link
                                    href={`/shop?kategori=${panel.type}`}
                                    className="pointer-events-auto mt-3 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-white hover:underline"
                                >
                                    Lihat semua {panel.label.toLowerCase()}
                                    <ArrowRight aria-hidden className="size-4" />
                                </Link>
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
