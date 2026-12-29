"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
    { href: "/shop", label: "Belanja" },
    { href: "/galeri", label: "Galeri" },
    { href: "/track", label: "Lacak Pesanan" },
    { href: "/about", label: "Tentang" },
    { href: "/contact", label: "Kontak" },
];

export function SiteHeader() {
    const pathname = usePathname();
    const [open, setOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        window.addEventListener("scroll", onScroll, { passive: true });
        onScroll();
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    if (pathname.startsWith("/admin") || pathname === "/login") return null;

    const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

    return (
        <header
            className={cn(
                "sticky top-0 z-40 border-b bg-ivory/90 backdrop-blur transition-[border-color,box-shadow,background-color] duration-200",
                scrolled ? "border-line shadow-card" : "border-transparent"
            )}
        >
            <div
                className={cn(
                    "container-page flex items-center justify-between gap-4 transition-[height] duration-200",
                    scrolled ? "h-14" : "h-16"
                )}
            >
                <Link
                    href="/"
                    className="flex min-h-[44px] shrink-0 items-center gap-2"
                    aria-label="HWest Florist, ke beranda"
                >
                    <Image
                        src="/brand/logo-mawar-lambang.png"
                        alt=""
                        width={497}
                        height={260}
                        priority
                        className="h-10 w-auto object-contain md:h-11"
                    />
                    <span className="whitespace-nowrap font-display text-base font-semibold leading-none text-brand md:text-xl">
                        HWest Florist
                    </span>
                </Link>

                <nav className="hidden min-w-0 items-center md:flex md:gap-0.5 lg:gap-1" aria-label="Navigasi utama">
                    {NAV_ITEMS.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap rounded-chip px-2.5 text-sm font-medium transition-colors lg:px-3.5 lg:text-[15px]",
                                isActive(item.href) ? "bg-surface text-ink" : "text-subtle hover:bg-surface hover:text-ink"
                            )}
                        >
                            {item.label}
                        </Link>
                    ))}
                </nav>

                <div className="flex shrink-0 items-center gap-2">
                    <Button asChild size="sm" className="hidden md:inline-flex">
                        <Link href="/order">
                            <span className="lg:hidden">Pesan</span>
                            <span className="hidden lg:inline">Pesan Sekarang</span>
                        </Link>
                    </Button>
                    <button
                        type="button"
                        onClick={() => setOpen((v) => !v)}
                        aria-label={open ? "Tutup menu" : "Buka menu"}
                        aria-expanded={open}
                        className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-ink md:hidden"
                    >
                        {open ? <X className="size-5" /> : <Menu className="size-5" />}
                    </button>
                </div>
            </div>

            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                        className="overflow-hidden border-t border-line bg-white md:hidden"
                    >
                        <nav className="container-page flex flex-col gap-1 py-3" aria-label="Navigasi seluler">
                            {NAV_ITEMS.map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setOpen(false)}
                                    className={cn(
                                        "flex min-h-[48px] items-center rounded-btn px-3 text-base font-medium",
                                        isActive(item.href) ? "bg-surface text-ink" : "text-ink hover:bg-surface"
                                    )}
                                >
                                    {item.label}
                                </Link>
                            ))}
                            <Button asChild className="mt-2 w-full">
                                <Link href="/order" onClick={() => setOpen(false)}>
                                    Pesan Sekarang
                                </Link>
                            </Button>
                        </nav>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
}
