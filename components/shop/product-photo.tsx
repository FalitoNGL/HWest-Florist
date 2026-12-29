"use client";

import { motion } from "framer-motion";
import { BlurImage } from "@/components/ui/blur-image";
import { SmartImage } from "@/components/ui/smart-image";

/**
 * Foto utama halaman detail produk. Dipisah ke komponen client karena memakai
 * motion (layoutId yang sama dengan foto kartu katalog) — motion tidak bisa
 * dirender langsung dari server component.
 */
export function ProductPhoto({
    productId,
    imageSrc,
    alt,
    isSamplePhoto,
}: {
    productId: string;
    imageSrc: string;
    alt: string;
    isSamplePhoto: boolean;
}) {
    const local = imageSrc.startsWith("/");
    return (
        <motion.div
            layoutId={`katalog-foto-${productId}`}
            transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
            className="relative aspect-[4/5] max-h-[44vh] w-full overflow-hidden rounded-card border border-line bg-surface sm:max-h-[52vh] md:max-h-none"
        >
            {local ? (
                <BlurImage
                    src={imageSrc}
                    alt={alt}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 560px"
                    className="object-cover"
                />
            ) : (
                <SmartImage
                    src={imageSrc}
                    alt={alt}
                    priority
                    sizes="(max-width: 1024px) 100vw, 560px"
                    className="object-cover"
                />
            )}
            {isSamplePhoto && <span className="sample-badge absolute left-3 top-3">Foto contoh</span>}
        </motion.div>
    );
}
