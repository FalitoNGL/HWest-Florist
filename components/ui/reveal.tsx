"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Muncul saat scroll: fade-in + naik sedikit ketika elemen masuk viewport.
 * Mode `clip`: elemen dibuka dengan clip-path dari atas ke bawah (untuk foto galeri).
 * Memakai IntersectionObserver bawaan framer-motion (whileInView), sekali saja,
 * dan otomatis mati bila pengguna memilih prefers-reduced-motion.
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

    return (
        <motion.div
            className={cn(className)}
            initial={clip ? { clipPath: "inset(100% 0% 0% 0%)" } : { opacity: 0, y }}
            whileInView={clip ? { clipPath: "inset(0% 0% 0% 0%)" } : { opacity: 1, y: 0 }}
            viewport={{ once, amount: 0.15 }}
            transition={clip ? { duration: 0.7, ease, delay } : { duration: 0.5, ease, delay }}
        >
            {children}
        </motion.div>
    );
}
