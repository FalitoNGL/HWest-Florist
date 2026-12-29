"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Clock, Instagram, MapPin, MessageCircle, Phone } from "lucide-react";
import type { StoreSettings } from "@/lib/settings";

export function SiteFooter({ settings }: { settings: StoreSettings }) {
    const pathname = usePathname();
    if (pathname.startsWith("/admin") || pathname === "/login") return null;

    const wa = settings.WHATSAPP_NUMBER;
    const waDisplay = `+${wa.replace(/^(\d{2})(\d{3})(\d{4})(\d+)$/, "$1 $2-$3-$4")}`;
    const year = new Date().getFullYear();

    return (
        <footer className="border-t-2 border-gold/70 bg-surface pb-[calc(4.5rem+env(safe-area-inset-bottom,0px))] md:pb-0">
            <div className="container-page grid gap-10 py-12 md:grid-cols-4">
                <div className="md:col-span-1">
                    <Image
                        src="/brand/logo-mawar-lengkap.png"
                        alt="HWest Florist"
                        width={860}
                        height={568}
                        className="h-auto w-44 object-contain"
                    />
                    <p className="mt-3 text-base text-subtle">
                        Toko bunga di Sagulung, Batam. Papan bunga, buket, dan dekorasi bunga untuk setiap acara.
                    </p>
                </div>

                <div>
                    <h2 className="text-sm font-bold uppercase tracking-wider text-ink">Jelajahi</h2>
                    <ul className="mt-3 space-y-1 text-base">
                        {[
                            { href: "/shop", label: "Belanja" },
                            { href: "/galeri", label: "Galeri" },
                            { href: "/order", label: "Pesan" },
                            { href: "/track", label: "Lacak Pesanan" },
                            { href: "/about", label: "Tentang" },
                            { href: "/contact", label: "Kontak" },
                        ].map((item) => (
                            <li key={item.href}>
                                <Link
                                    href={item.href}
                                    className="inline-flex min-h-[44px] items-center text-subtle transition-colors hover:text-ink"
                                >
                                    {item.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>

                <div>
                    <h2 className="text-sm font-bold uppercase tracking-wider text-ink">Kontak</h2>
                    <ul className="mt-3 space-y-3 text-base text-subtle">
                        <li className="flex gap-2.5">
                            <MapPin className="mt-1 size-5 shrink-0 text-brand" />
                            <span>{settings.STORE_ADDRESS}</span>
                        </li>
                        <li className="flex gap-2.5">
                            <Clock className="mt-1 size-5 shrink-0 text-brand" />
                            <span>{settings.OPERATING_HOURS}</span>
                        </li>
                        <li>
                            <a
                                href={`https://wa.me/${wa}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-[44px] items-center gap-2.5 text-ink hover:text-brand"
                            >
                                <MessageCircle className="size-5 shrink-0 text-brand" />
                                {waDisplay}
                            </a>
                        </li>
                    </ul>
                </div>

                <div>
                    <h2 className="text-sm font-bold uppercase tracking-wider text-ink">Ikuti</h2>
                    <ul className="mt-3 space-y-2 text-base">
                        {settings.INSTAGRAM_URL && (
                            <li>
                                <a
                                    href={settings.INSTAGRAM_URL}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex min-h-[44px] items-center gap-2.5 text-subtle transition-colors hover:text-ink"
                                >
                                    <Instagram className="size-5 text-brand" />
                                    Instagram
                                </a>
                            </li>
                        )}
                        {settings.TIKTOK_URL && (
                            <li>
                                <a
                                    href={settings.TIKTOK_URL}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex min-h-[44px] items-center gap-2.5 text-subtle transition-colors hover:text-ink"
                                >
                                    <Phone className="size-5 text-brand" />
                                    TikTok
                                </a>
                            </li>
                        )}
                        {settings.FACEBOOK_URL && (
                            <li>
                                <a
                                    href={settings.FACEBOOK_URL}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex min-h-[44px] items-center gap-2.5 text-subtle transition-colors hover:text-ink"
                                >
                                    <Phone className="size-5 text-brand" />
                                    Facebook
                                </a>
                            </li>
                        )}
                    </ul>
                    <p className="mt-6 text-sm text-subtle">
                        Pesanan dan pembayaran dikonfirmasi lewat WhatsApp.
                    </p>
                </div>
            </div>

            <div className="border-t border-line">
                <div className="container-page flex flex-col gap-2 py-5 pr-20 text-sm text-subtle sm:flex-row sm:items-center sm:justify-between sm:pr-0">
                    <p>
                        © {year} {settings.STORE_NAME}. {settings.STORE_ADDRESS}
                    </p>
                    <Link href="/track" className="inline-flex min-h-[44px] items-center hover:text-ink">
                        Punya kode pesanan? Lacak di sini.
                    </Link>
                </div>
            </div>
        </footer>
    );
}
