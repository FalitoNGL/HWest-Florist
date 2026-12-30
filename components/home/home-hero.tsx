"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import { ShoppingBag } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/social";
import { Button } from "@/components/ui/button";
import { HERO_PHOTO } from "@/lib/home-content";

/**
 * Hero beranda: tinggi hampir satu layar, foto dominan, judul serif besar.
 * Urutan masuk memakai CSS (tanpa menunggu JavaScript):
 * foto membuka dengan clip-path + zoom turun halus (0-800ms),
 * judul naik per baris (150-710ms), teks (520-880ms), tombol (700-1020ms).
 * Tombol tetap bisa diklik sejak awal karena hanya opacity/transform yang bergerak.
 * Parallax ringan saat scroll hanya untuk desktop; mati bila prefers-reduced-motion.
 * Judul dijaga dua baris di desktop: tiap baris nowrap dan ukuran huruf naik per
 * breakpoint (28/38/44/46px di 768/1024/1280/1536) agar "Papan bunga dan buket"
 * selalu muat dengan jarak kanan, tidak terpotong di 1024 dan tidak mentok di 1280.
 */
export function HomeHero({ waPhone }: { waPhone: string }) {
    const reduce = useReducedMotion();
    const { scrollY } = useScroll();
    const parallaxY = useTransform(scrollY, [0, 900], [0, 64]);
    const [isDesktop, setIsDesktop] = useState(false);

    useEffect(() => {
        const mq = window.matchMedia("(min-width: 768px)");
        const sync = () => setIsDesktop(mq.matches);
        sync();
        mq.addEventListener("change", sync);
        return () => mq.removeEventListener("change", sync);
    }, []);

    const parallax = reduce || !isDesktop ? undefined : parallaxY;
    const waHref = `https://wa.me/${waPhone}?text=${encodeURIComponent(
        "Halo HWest Florist, saya mau tanya tentang produk bunga."
    )}`;

    return (
        <section className="relative isolate overflow-hidden bg-ivory">
            <div className="grid min-h-[calc(100svh-4rem)] grid-cols-1 md:grid-cols-[minmax(0,50%)_minmax(0,50%)] xl:grid-cols-[minmax(0,54%)_minmax(0,46%)]">
                <div className="hero-photo-open relative order-1 h-[32svh] min-h-[220px] overflow-hidden md:h-auto md:min-h-[560px]">
                    <motion.div
                        style={{ y: parallax }}
                        className="relative absolute inset-x-0 -top-[10%] h-[120%]"
                    >
                        <Image
                            src={HERO_PHOTO}
                            alt="Foto contoh rangkaian bunga HWest Florist"
                            fill
                            priority
                            sizes="(min-width: 1280px) 46vw, (min-width: 768px) 50vw, 100vw"
                            className="hero-photo-zoom object-cover"
                        />
                    </motion.div>
                    <span className="sample-badge absolute left-4 top-4">Foto contoh</span>
                </div>

                <div className="order-2 flex min-w-0 items-center bg-ivory px-5 pb-28 pt-5 sm:px-8 md:py-14 lg:pl-10 lg:pr-6">
                    <div className="mx-auto w-full max-w-[560px] md:mx-0">
                        <h1 className="font-display text-[30px] font-medium leading-[1.06] tracking-tight text-ink md:text-[28px] lg:text-[38px] xl:text-[44px] 2xl:text-[46px]">
                            <span className="hero-line block md:whitespace-nowrap" style={{ animationDelay: "150ms" }}>
                                Papan bunga dan buket
                            </span>
                            <span className="hero-line block md:whitespace-nowrap" style={{ animationDelay: "220ms" }}>
                                di Sagulung
                            </span>
                        </h1>
                        <p
                            className="hero-support mt-4 max-w-md text-base text-ink sm:text-lg"
                            style={{ animationDelay: "520ms" }}
                        >
                            Pilih produk, isi form, lalu lanjutkan lewat WhatsApp.
                        </p>
                        <div
                            className="hero-support mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3"
                            style={{ animationDelay: "700ms" }}
                        >
                            <Button asChild size="lg" className="w-full sm:w-auto">
                                <Link href="/shop">
                                    <ShoppingBag className="size-5" />
                                    Lihat Katalog
                                </Link>
                            </Button>
                            <Button
                                asChild
                                size="lg"
                                variant="wa"
                                className="w-full sm:w-auto"
                            >
                                <a href={waHref} target="_blank" rel="noopener noreferrer">
                                    <WhatsAppIcon className="size-5" />
                                    Pesan via WhatsApp
                                </a>
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}