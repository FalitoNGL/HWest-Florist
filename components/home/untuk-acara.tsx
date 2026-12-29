"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { ACARA } from "@/lib/home-content";

/**
 * "Untuk acara apa?": daftar acara ditulis serif besar; saat di-hover,
 * difokus, atau dipilih, foto di sebelahnya berganti dengan crossfade 300ms.
 * Di HP foto tampil di atas daftar. Mati saat prefers-reduced-motion.
 */
export function UntukAcara() {
    const reduce = useReducedMotion();
    const [aktif, setAktif] = useState(0);
    const acara = ACARA[aktif];

    const pilih = (index: number) => setAktif(index);

    return (
        <section className="container-page section">
            <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] md:items-center md:gap-12">
                <div className="order-2 md:order-1">
                    <h2 className="font-display text-4xl font-medium leading-[1.05] text-ink md:text-[52px]">
                        Untuk acara apa?
                    </h2>
                    {/* HP: 2 kolom agar delapan acara tidak terlalu panjang; desktop: satu kolom serif besar */}
                    <ul className="mt-6 grid grid-cols-2 items-stretch gap-x-3 md:flex md:flex-col">
                        {ACARA.map((item, index) => {
                            const aktifItem = aktif === index;
                            return (
                                <li key={item.label} className="min-w-0">
                                    <button
                                        type="button"
                                        aria-pressed={aktifItem}
                                        className={`flex h-full min-h-[56px] w-full items-center gap-2 border-b border-line py-3 text-left font-display text-lg leading-tight transition-colors duration-200 md:min-h-[72px] md:gap-4 md:text-[52px] md:leading-none ${
                                            aktifItem ? "text-brand" : "text-ink/55 hover:text-ink"
                                        }`}
                                        onPointerEnter={() => pilih(index)}
                                        onFocus={() => pilih(index)}
                                        onClick={() => pilih(index)}
                                    >
                                        <span className="min-w-0">{item.label}</span>
                                        <ArrowRight
                                            aria-hidden
                                            className={`ml-auto hidden size-6 shrink-0 transition-opacity duration-200 md:block ${
                                                aktifItem ? "opacity-100" : "opacity-0"
                                            }`}
                                        />
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                    <div className="mt-5 min-h-[92px]" aria-live="polite">
                        <p className="max-w-md text-base text-subtle">{acara.caption}</p>
                        <Link
                            href={`/shop?kategori=${acara.kategori}`}
                            className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 text-base font-semibold text-brand hover:text-brand-dark"
                        >
                            {acara.cta} <ArrowRight className="size-4" />
                        </Link>
                    </div>
                </div>

                <div className="order-1 md:order-2">
                    <div className="relative aspect-[4/3] overflow-hidden rounded-card border border-line bg-surface md:aspect-[4/5]">
                        <AnimatePresence initial={false}>
                            <motion.img
                                key={acara.photo}
                                src={acara.photo}
                                alt={`Foto contoh ${acara.label}`}
                                loading="lazy"
                                decoding="async"
                                className="absolute inset-0 h-full w-full object-cover"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: reduce ? 0 : 0.3, ease: [0.23, 1, 0.32, 1] }}
                            />
                        </AnimatePresence>
                        <span className="sample-badge absolute left-4 top-4">Foto contoh</span>
                    </div>
                </div>
            </div>
        </section>
    );
}