"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { BlurImage } from "@/components/ui/blur-image";
import { SmartImage } from "@/components/ui/smart-image";
import { formatRupiah } from "@/lib/format";
import { isPriceFrom } from "@/lib/price-options";
import { PRODUCT_TYPE_LABELS, type ProductTypeValue } from "@/lib/constants";
import type { PublicProduct } from "@/lib/types";

export const SAMPLE_FALLBACK_IMAGE = "/sementara/bunga-01.jpg";

export function statusLabel(type: ProductTypeValue): string {
    return PRODUCT_TYPE_LABELS[type] ?? type;
}

/** Kartu produk: foto 4:5, nama, "mulai Rp…", seluruh kartu bisa diklik. */
export function ProductCard({
    product,
    index = 0,
    ratio = "aspect-[4/5]",
}: {
    product: PublicProduct;
    index?: number;
    ratio?: string;
}) {
    const reduce = useReducedMotion();
    const imageSrc = product.image || SAMPLE_FALLBACK_IMAGE;
    const local = imageSrc.startsWith("/");

    return (
        <motion.div
            layout
            initial={reduce ? false : { opacity: 0, y: 18 }}
            whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.45, delay: Math.min(index, 8) * 0.05, ease: [0.23, 1, 0.32, 1] }}
            className="group h-full"
        >
            <Link
                href={`/product/${product.id}`}
                className="card-lift photo-zoom flex h-full flex-col overflow-hidden rounded-card border border-line bg-white"
            >
                <motion.div
                    layoutId={`katalog-foto-${product.id}`}
                    transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
                    className={`relative ${ratio} w-full overflow-hidden bg-surface`}>
                    {local ? (
                        <BlurImage
                            src={imageSrc}
                            alt={product.name}
                            fill
                            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 300px"
                            className="photo-zoom-target object-cover"
                        />
                    ) : (
                        <SmartImage
                            src={imageSrc}
                            alt={product.name}
                            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 300px"
                            className="photo-zoom-target object-cover"
                        />
                    )}
                    {product.isSamplePhoto && (
                        <span className="sample-badge absolute left-2.5 top-2.5">Foto contoh</span>
                    )}
                    {!product.isAvailable && (
                        <span className="absolute inset-x-0 bottom-0 bg-black/70 px-3 py-1.5 text-center text-sm font-semibold text-white">
                            Sedang tidak tersedia
                        </span>
                    )}
                </motion.div>

                <div className="flex shrink-0 flex-col gap-1 p-3.5">
                    {/* Label kategori kecil ada di semua kartu, termasuk yang namanya sama dengan kategorinya */}
                    <p className="text-sm font-semibold uppercase tracking-wide text-subtle">
                        {PRODUCT_TYPE_LABELS[product.type] ?? product.type}
                    </p>
                    <h3 className="line-clamp-2 text-base font-semibold leading-snug text-ink">{product.name}</h3>
                    <p className="mt-auto flex items-center justify-between gap-2 pt-2 text-base font-bold text-ink">
                        <span className="flex flex-col md:block">
                            {isPriceFrom(product.type) && (
                                <span className="text-sm font-medium text-subtle">Mulai </span>
                            )}
                            <span className="whitespace-nowrap">{formatRupiah(product.price)}</span>
                        </span>
                        <ArrowUpRight className="hidden size-4 shrink-0 text-brand transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:block" />
                    </p>
                </div>
            </Link>
        </motion.div>
    );
}

/** Grid kartu produk yang responsif. */
export function ProductGrid({ products }: { products: PublicProduct[] }) {
    return (
        <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
            ))}
        </div>
    );
}
