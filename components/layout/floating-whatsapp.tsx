"use client";

import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";

/** Tombol WhatsApp melayang; area sentuh 44px. */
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
                "fixed right-4 z-40 inline-flex h-13 w-13 items-center justify-center rounded-full bg-[#1FA855] text-white shadow-lift transition-transform duration-200 hover:scale-105 active:scale-95 bottom-[calc(5.25rem+env(safe-area-inset-bottom,0px))] md:bottom-6 md:right-6"
            )}
        >
            <MessageCircle className="size-6" />
        </a>
    );
}
