"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Muncul saat scroll: fade-in + naik sedikit ketika elemen masuk viewport.
 * Mode `clip`: elemen dibuka dengan clip-path dari atas ke bawah (untuk foto galeri).
 * Pengamat (IntersectionObserver) dipasang di pembungkus luar yang tidak terpotong,
 * sedangkan clip-path ada di lapisan dalam — elemen yang ter-clip penuh dianggap
 * tidak terlihat oleh observer sehingga animasinya tidak akan pernah jalan.
 * Sekali saja; mati otomatis bila preferensi pengguna prefers-reduced-motion.
 */
export function Reveal({
    children,
    className,
    delay = 0,
    y = 24,
    once = true,
    clip = false,
}: {
    children: ReactNode;
    className?: string;
    delay?: number;
    y?: number;
    once?: boolean;
    clip?: boolean;
}) {
    const reduce = useReducedMotion();

    if (reduce) {
        return <div className={className}>{children}</div>;
    }

    const ease: [number, number, number, number] = [0.23, 1, 0.32, 1];

    if (clip) {
        return (
            <motion.div
                className={cn(className)}
                initial="hidden"
                whileInView="show"
                viewport={{ once, amount: 0.15 }}
            >
                <motion.div
                    variants={{
                        hidden: { clipPath: "inset(100% 0% 0% 0%)" },
                        show: {
                            clipPath: "inset(0% 0% 0% 0%)",
                            transition: { duration: 0.7, ease, delay },
                        },
                    }}
                >
                    {children}
                </motion.div>
            </motion.div>
        );
    }

    return (
        <motion.div
            className={cn(className)}
            initial={{ opacity: 0, y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once, amount: 0.15 }}
            transition={{ duration: 0.5, ease, delay }}
        >
            {children}
        </motion.div>
    );
}
