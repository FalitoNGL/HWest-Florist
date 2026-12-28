"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatRupiah } from "@/lib/format";
import {
    computeUnitPrice,
    getPriceOptions,
    hasPriceOptions,
    PRICE_OPTIONS_DISCLAIMER,
    type PriceOption,
} from "@/lib/price-options";
import type { PublicProduct } from "@/lib/types";

function OptionGroup({
    title,
    options,
    value,
    onChange,
    name,
}: {
    title: string;
    options: PriceOption[];
    value: string;
    onChange: (id: string) => void;
    name: string;
}) {
    if (options.length === 0) return null;
    return (
        <div className="mt-4">
            <p className="field-label">{title}</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label={title}>
                {options.map((option) => {
                    const active = value === option.id;
                    return (
                        <button
                            key={option.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => onChange(option.id)}
                            className={`inline-flex min-h-[44px] items-center rounded-chip border px-4 text-base font-medium transition-colors ${
                                active
                                    ? "border-brand bg-brand text-white"
                                    : "border-line bg-white text-ink hover:border-ink"
                            }`}
                        >
                            <span>{option.label}</span>
                            {option.addPrice > 0 && (
                                <span className={`ml-1.5 text-sm ${active ? "text-white/80" : "text-subtle"}`}>
                                    +{formatRupiah(option.addPrice)}
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>
            <input type="hidden" name={name} value={value} />
        </div>
    );
}

/**
 * Panel pembelian halaman produk: pilih jenis dan ukuran, harga berubah.
 * Semua angka berasal dari lib/price-options.ts (contoh, bukan harga pasti).
 * Pilihan dibawa ke form pesanan lewat query string dan dihitung ulang di server.
 */
export function ProductOptions({
    product,
    waPhone,
    initialJenis = "",
    initialUkuran = "",
}: {
    product: PublicProduct;
    waPhone: string;
    initialJenis?: string;
    initialUkuran?: string;
}) {
    const options = getPriceOptions(product.type);
    const [jenisId, setJenisId] = useState(() =>
        options.jenis.some((o) => o.id === initialJenis) ? initialJenis : options.jenis[0]?.id ?? ""
    );
    const [ukuranId, setUkuranId] = useState(() =>
        options.ukuran.some((o) => o.id === initialUkuran) ? initialUkuran : options.ukuran[0]?.id ?? ""
    );

    const unitPrice = computeUnitPrice(product.price, product.type, jenisId, ukuranId);
    const selectedJenis = options.jenis.find((o) => o.id === jenisId) ?? null;
    const selectedUkuran = options.ukuran.find((o) => o.id === ukuranId) ?? null;
    const waHref = `https://wa.me/${waPhone}?text=${encodeURIComponent(
        `Halo HWest Florist, saya mau tanya tentang ${product.name}.`
    )}`;
    const orderHref = `/order?produk=${encodeURIComponent(product.id)}${jenisId ? `&jenis=${encodeURIComponent(jenisId)}` : ""}${
        ukuranId ? `&ukuran=${encodeURIComponent(ukuranId)}` : ""
    }`;

    return (
        <div className="mt-4">
            <p className="flex flex-wrap items-baseline gap-x-2 text-2xl font-bold text-ink">
                <span className="whitespace-nowrap">{formatRupiah(unitPrice)}</span>
                {hasPriceOptions(product.type) && (
                    <span className="text-sm font-medium text-subtle">sesuai pilihan</span>
                )}
            </p>
            <p className="mt-1 text-sm text-subtle">
                {hasPriceOptions(product.type)
                    ? `Harga dasar ${formatRupiah(product.price)} + tambahan pilihan. ${PRICE_OPTIONS_DISCLAIMER}`
                    : PRICE_OPTIONS_DISCLAIMER}
            </p>

            <OptionGroup
                title="Jenis"
                name="optionJenis"
                options={options.jenis}
                value={jenisId}
                onChange={setJenisId}
            />
            <OptionGroup
                title="Ukuran"
                name="optionUkuran"
                options={options.ukuran}
                value={ukuranId}
                onChange={setUkuranId}
            />

            {(selectedJenis || selectedUkuran) && (
                <p className="mt-3 text-sm text-subtle" aria-live="polite">
                    Pilihan: {[selectedJenis?.label, selectedUkuran?.label].filter(Boolean).join(", ")}.
                </p>
            )}

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                {product.isAvailable ? (
                    <Button asChild size="lg" className="flex-1">
                        <Link href={orderHref}>
                            Pesan Sekarang <ArrowRight className="size-5" />
                        </Link>
                    </Button>
                ) : (
                    <Button size="lg" className="flex-1" disabled>
                        Sedang tidak tersedia
                    </Button>
                )}
                <Button asChild size="lg" variant="outline" className="flex-1">
                    <a href={waHref} target="_blank" rel="noopener noreferrer">
                        <MessageCircle className="size-5" /> Tanya via WhatsApp
                    </a>
                </Button>
            </div>
        </div>
    );
}
