"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Muncul saat scroll: fade-in + naik sedikit ketika elemen masuk viewport.
 * Memakai IntersectionObserver bawaan framer-motion (whileInView) dan
 * otomatis mati bila pengguna memilih prefers-reduced-motion.
 */
export function Reveal({
    children,
    className,
    delay = 0,
    y = 24,
    once = true,
}: {
    children: ReactNode;
    className?: string;
    delay?: number;
    y?: number;
    once?: boolean;
}) {
    const reduce = useReducedMotion();

    if (reduce) {
        return <div className={className}>{children}</div>;
    }

    return (
        <motion.div
            className={cn(className)}
            initial={{ opacity: 0, y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once, amount: 0.15 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1], delay }}
        >
            {children}
        </motion.div>
    );
}
