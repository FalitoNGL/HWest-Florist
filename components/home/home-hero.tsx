"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { MessageCircle, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";

const PHOTO = "/sementara/bunga-04.jpg";

/**
 * Hero beranda. Tanpa lapisan gelap dan tanpa foto yang menutupi teks:
 * - HP: foto penuh lebar di atas, teks terang di bawahnya.
 * - Desktop: foto di kiri, panel teks terang di kanan.
 * Zoom tetap ada (`animate-slow-zoom`), mati bila prefers-reduced-motion.
 */
export function HomeHero({ waPhone }: { waPhone: string }) {
    const reduce = useReducedMotion();
    const zoom = reduce ? "" : "animate-slow-zoom";
    const waHref = `https://wa.me/${waPhone}?text=${encodeURIComponent(
        "Halo HWest Florist, saya mau tanya tentang produk bunga."
    )}`;

    return (
        <section className="relative isolate overflow-hidden bg-surface">
            <div className="container-page">
                <div className="grid gap-0 md:grid-cols-2 md:items-center">
                    <motion.div
                        initial={reduce ? false : { opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                        className="order-2 min-w-0 py-10 md:order-1 md:py-16"
                    >
                        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-subtle">
                            Sagulung, Batam
                        </p>
                        <h1 className="mt-3 font-display text-[32px] font-semibold leading-tight text-ink sm:text-5xl">
                            Bunga untuk setiap momen di Batam
                        </h1>
                        <p className="mt-3 max-w-xl text-base text-ink sm:text-lg">
                            Papan bunga, buket, dan dekorasi bunga dari HWest Florist. Pilih produk, isi form,
                            lalu lanjutkan pemesanan lewat WhatsApp.
                        </p>
                        <div className="mt-6 flex flex-wrap gap-3">
                            <Button asChild size="lg" className="w-full sm:w-auto">
                                <Link href="/shop">
                                    <ShoppingBag className="size-5" />
                                    Lihat Katalog
                                </Link>
                            </Button>
                            <Button
                                asChild
                                size="lg"
                                variant="outline"
                                className="w-full border-line bg-white text-ink hover:border-ink hover:bg-surface hover:text-ink sm:w-auto"
                            >
                                <a href={waHref} target="_blank" rel="noopener noreferrer">
                                    <MessageCircle className="size-5" />
                                    Pesan via WhatsApp
                                </a>
                            </Button>
                        </div>
                    </motion.div>

                    <div className="order-1 relative h-[40vh] w-full overflow-hidden md:order-2 md:h-[420px]">
                        <img
                            src={PHOTO}
                            alt="Foto contoh rangkaian bunga HWest Florist"
                            fetchPriority="high"
                            decoding="async"
                            className={`h-full w-full object-cover ${zoom}`}
                        />
                        <span className="sample-badge absolute left-3 top-3">Foto contoh</span>
                    </div>
                </div>
            </div>
        </section>
    );
}
