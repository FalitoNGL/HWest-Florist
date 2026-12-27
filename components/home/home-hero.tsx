"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { MessageCircle, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Hero beranda: foto latar zoom perlahan, judul Playfair, CTA di layar pertama (juga 375px). */
export function HomeHero({ waPhone }: { waPhone: string }) {
    const reduce = useReducedMotion();
    const waHref = `https://wa.me/${waPhone}?text=${encodeURIComponent(
        "Halo HWest Florist, saya mau tanya tentang produk bunga."
    )}`;

    return (
        <section className="relative isolate overflow-hidden bg-ink">
            <div className="absolute inset-0 -z-10">
                <div
                    className={`absolute inset-0 bg-cover bg-center ${reduce ? "" : "animate-slow-zoom"}`}
                    style={{ backgroundImage: "url('/sementara/bunga-04.jpg')" }}
                    role="img"
                    aria-label="Foto contoh rangkaian bunga"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/65 to-black/80" />
                <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/30 to-transparent" />
            </div>

            <div className="container-page flex min-h-[420px] flex-col justify-center py-10 text-white sm:min-h-[480px] md:min-h-[560px] md:py-16">
                <motion.div
                    initial={reduce ? false : { opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                    className="max-w-2xl"
                >
                    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-white/95">
                        Sagulung, Batam
                    </p>
                    <h1 className="mt-3 font-display text-[32px] font-semibold leading-tight text-white text-shadow-hero sm:text-5xl">
                        Bunga untuk setiap momen di Batam
                    </h1>
                    <p className="mt-3 max-w-xl text-base text-white sm:text-lg">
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
                            className="w-full border-white/70 bg-white/10 text-white hover:border-white hover:bg-white/20 hover:text-white sm:w-auto"
                        >
                            <a href={waHref} target="_blank" rel="noopener noreferrer">
                                <MessageCircle className="size-5" />
                                Pesan via WhatsApp
                            </a>
                        </Button>
                    </div>
                </motion.div>
            </div>

            <span className="sample-badge absolute bottom-3 right-3">Foto contoh</span>
        </section>
    );
}
