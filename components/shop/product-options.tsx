"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/social";
import { Button } from "@/components/ui/button";
import { formatRupiah } from "@/lib/format";
import {
    computeUnitPrice,
    getPriceOptions,
    hasPriceOptions,
    PRICE_OPTIONS_DISCLAIMER,
    PRICE_CONFIRMED_NOTE,
} from "@/lib/price-options";
import { OptionButtons } from "@/components/shop/option-buttons";
import type { PublicProduct } from "@/lib/types";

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
    // Deskripsi dari seed sudah menyebut "harga contoh"; jangan diulang dua kali di halaman.
    const descriptionHasSampleNote = /harga (dan foto )?masih contoh|harga contoh/i.test(product.description ?? "");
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
                {hasPriceOptions(product.type) && `Harga dasar ${formatRupiah(product.price)} + tambahan pilihan. `}
                {descriptionHasSampleNote ? PRICE_CONFIRMED_NOTE : PRICE_OPTIONS_DISCLAIMER}
            </p>

            <OptionButtons
                title="Jenis"
                name="optionJenis"
                options={options.jenis}
                value={jenisId}
                onChange={setJenisId}
            />
            <OptionButtons
                title="Ukuran"
                name="optionUkuran"
                options={options.ukuran}
                value={ukuranId}
                onChange={setUkuranId}
            />

            <div className="mt-6 flex flex-col gap-3 lg:flex-row">
                {product.isAvailable ? (
                    <Button asChild size="lg" className="flex-1 min-w-0">
                        <Link href={orderHref}>
                            Pesan Sekarang <ArrowRight className="size-5" />
                        </Link>
                    </Button>
                ) : (
                    <Button size="lg" className="flex-1" disabled>
                        Sedang tidak tersedia
                    </Button>
                )}
                <Button asChild size="lg" variant="outline" className="flex-1 min-w-0">
                    <a href={waHref} target="_blank" rel="noopener noreferrer">
                        <WhatsAppIcon className="size-5 shrink-0" /> Tanya via WhatsApp
                    </a>
                </Button>
            </div>
        </div>
    );
}