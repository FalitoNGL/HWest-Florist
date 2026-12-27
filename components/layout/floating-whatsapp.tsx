"use client";

import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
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
                "pointer-events-auto inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#1FA855] text-white shadow-lift transition-transform duration-200 hover:scale-105 active:scale-95"
            )}
        >
            <MessageCircle className="size-6" />
        </a>
    );
}
