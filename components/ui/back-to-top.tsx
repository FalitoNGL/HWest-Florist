"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { FAB_SIDE_EVENT, type FabSide } from "@/components/layout/fab-side";

/** Tombol kembali ke atas, muncul setelah halaman digulir 500px.
 * Di HP diperkecil dan dinaikkan, dengan ruang bawah agar tidak menutupi tombol WhatsApp. */
export function BackToTop() {
    const [visible, setVisible] = useState(false);
    // Bila tombol WhatsApp menempel di kiri, tombol ini naik agar tidak menumpuk.
    const [fabLeft, setFabLeft] = useState(false);

    useEffect(() => {
        const onScroll = () => setVisible(window.scrollY > 500);
        window.addEventListener("scroll", onScroll, { passive: true });
        onScroll();
        const onFabSide = (event: Event) => {
            const detail = (event as CustomEvent<FabSide>).detail;
            setFabLeft(detail === "left");
        };
        window.addEventListener(FAB_SIDE_EVENT, onFabSide);
        return () => {
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener(FAB_SIDE_EVENT, onFabSide);
        };
    }, []);

    return (
        <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Kembali ke atas"
            className={cn(
                "pointer-events-auto fixed left-4 z-40 inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-ink shadow-lift transition-all duration-300 hover:border-ink",
                fabLeft
                    ? "bottom-[calc(56px+env(safe-area-inset-bottom,0px)+4.5rem)] md:bottom-[5rem]"
                    : "bottom-[calc(56px+env(safe-area-inset-bottom,0px)+0.75rem)] md:bottom-6",
                visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"
            )}
        >
            <ArrowUp className="size-5" />
        </button>
    );
}
