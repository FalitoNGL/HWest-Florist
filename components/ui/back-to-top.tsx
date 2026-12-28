"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/** Tombol kembali ke atas, muncul setelah halaman digulir 500px.
 * Di HP diperkecil dan dinaikkan, dengan ruang bawah agar tidak menutupi tombol WhatsApp. */
export function BackToTop() {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const onScroll = () => setVisible(window.scrollY > 500);
        window.addEventListener("scroll", onScroll, { passive: true });
        onScroll();
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return (
        <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Kembali ke atas"
            className={cn(
                "pointer-events-auto fixed bottom-[calc(56px+env(safe-area-inset-bottom,0px)+0.75rem)] left-4 z-40 inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-ink shadow-lift transition-all duration-300 hover:border-ink md:bottom-6",
                visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"
            )}
        >
            <ArrowUp className="size-5" />
        </button>
    );
}
