"use client";

import { usePathname } from "next/navigation";
import { WhatsAppIcon } from "@/components/icons/social";
import { cn } from "@/lib/utils";

/** Tombol WhatsApp melayang; di HP diperkecil dan dinaikkan agar tidak menutupi tombol kembali ke atas. */
export function FloatingWhatsapp({ phone }: { phone: string }) {
    const pathname = usePathname();
    if (pathname.startsWith("/admin") || pathname === "/login") return null;

    const text = encodeURIComponent("Halo HWest Florist, saya mau tanya tentang produk bunga.");
    return (
        <a
            href={`https://wa.me/${phone}?text=${text}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat WhatsApp HWest Florist"
            className={cn(
                "pointer-events-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#1FA855] text-white shadow-lift transition-transform duration-200 active:scale-[0.97]"
            )}
        >
            <WhatsAppIcon className="size-6" />
        </a>
    );
}