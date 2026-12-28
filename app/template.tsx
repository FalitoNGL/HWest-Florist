"use client";

import { usePathname } from "next/navigation";
import { AnimatePresence } from "framer-motion"
import { motion, useReducedMotion } from "framer-motion";

/**
 * Transisi halaman: fade + naik halus 200ms setiap pindah rute.
 * Halaman admin/login tidak dianimasikan (tanpa animasi dekoratif).
 */
export default function Template({ children }: { children: React.ReactNode }) {
    const reduce = useReducedMotion();
    const pathname = usePathname();
    const isAdmin = pathname?.startsWith("/admin") || pathname === "/login";

    if (reduce || isAdmin) return <>{children}</>;

    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ease: [0.23, 1, 0.32, 1], duration: 0.2 }}
        >
            <AnimatePresence initial={false}>{children}</AnimatePresence>
        </motion.div>
    );
}
