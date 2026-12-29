"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search, X } from "lucide-react";
import { ProductCard } from "@/components/shop/product-card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { CATEGORY_ORDER, PRODUCT_TYPE_LABELS, productTypeRank, type ProductTypeValue } from "@/lib/constants";
import type { PublicProduct } from "@/lib/types";

type SortKey = "terbaru" | "harga-naik" | "harga-turun";

export function ShopClient({
    products,
    initialCategory = "",
}: {
    products: PublicProduct[];
    initialCategory?: string;
}) {
    const validCategory = products.some((p) => p.type === initialCategory) ? initialCategory : "";
    const [category, setCategory] = useState<string>(validCategory);
    const [query, setQuery] = useState("");
    const [sort, setSort] = useState<SortKey>("terbaru");

    const categories = useMemo(() => {
        const set = new Set<ProductTypeValue>();
        products.forEach((p) => set.add(p.type));
        // Urutan tetap: papan bunga, papan rustik, papan akrilik, buket, lalu lainnya.
        return CATEGORY_ORDER.filter((type) => set.has(type));
    }, [products]);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        const list = products.filter((product) => {
            const matchCategory = !category || product.type === category;
            const matchQuery =
                !q ||
                product.name.toLowerCase().includes(q) ||
                (product.description ?? "").toLowerCase().includes(q);
            return matchCategory && matchQuery;
        });
        const sorted = [...list];
        if (sort === "harga-naik") sorted.sort((a, b) => a.price - b.price);
        else if (sort === "harga-turun") sorted.sort((a, b) => b.price - a.price);
        else sorted.sort((a, b) => productTypeRank(a.type) - productTypeRank(b.type));
        return sorted;
    }, [products, category, query, sort]);

    return (
        <div>
            {/* Filter kategori (chip horizontal) */}
            <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
                <button
                    type="button"
                    onClick={() => setCategory("")}
                    className={cn("chip shrink-0", category === "" && "chip-active")}
                    aria-pressed={category === ""}
                >
                    Semua
                </button>
                {categories.map((type) => (
                    <button
                        key={type}
                        type="button"
                        onClick={() => setCategory(type)}
                        className={cn("chip shrink-0", category === type && "chip-active")}
                        aria-pressed={category === type}
                    >
                        {PRODUCT_TYPE_LABELS[type] ?? type}
                    </button>
                ))}
            </div>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative w-full sm:max-w-sm">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-subtle" />
                    <Input
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Cari papan bunga, buket…"
                        aria-label="Cari produk"
                        className="pl-11 pr-10"
                    />
                    {query && (
                        <button
                            type="button"
                            onClick={() => setQuery("")}
                            aria-label="Hapus pencarian"
                            className="absolute right-2 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-subtle hover:bg-surface hover:text-ink"
                        >
                            <X className="size-4" />
                        </button>
                    )}
                </div>

                <label className="flex items-center gap-2 text-sm font-medium text-subtle">
                    Urutkan
                    <select
                        value={sort}
                        onChange={(e) => setSort(e.target.value as SortKey)}
                        className="h-11 rounded-btn border border-line bg-white px-3 text-base text-ink outline-none focus-visible:border-brand"
                    >
                        <option value="terbaru">Terbaru</option>
                        <option value="harga-naik">Harga terendah</option>
                        <option value="harga-turun">Harga tertinggi</option>
                    </select>
                </label>
            </div>

            <p className="mt-4 text-sm text-subtle" aria-live="polite">
                {filtered.length} produk ditemukan
                {query ? ` untuk “${query}”` : ""}.
            </p>

            {filtered.length > 0 ? (
                <motion.div layout className="mt-6 grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
                    <AnimatePresence mode="popLayout">
                        {filtered.map((product, index) => (
                            <motion.div
                                key={product.id}
                                layout
                                initial={{ opacity: 0, scale: 0.96 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.96 }}
                                transition={{ duration: 0.25 }}
                            >
                                <ProductCard product={product} index={index} />
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </motion.div>
            ) : (
                <div className="mt-6 rounded-card border-2 border-dashed border-line bg-surface p-10 text-center">
                    <p className="text-base font-semibold text-ink">Tidak ada produk yang cocok</p>
                    <p className="mt-1 text-base text-subtle">
                        Coba kata kunci lain atau pilih kategori Semua.
                    </p>
                    <button
                        type="button"
                        onClick={() => {
                            setQuery("");
                            setCategory("");
                        }}
                        className="mt-4 inline-flex min-h-[44px] items-center rounded-btn border border-line bg-white px-5 font-semibold text-ink hover:border-ink"
                    >
                        Reset filter
                    </button>
                </div>
            )}
        </div>
    );
}
