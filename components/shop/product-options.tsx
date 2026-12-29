"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/social";
import { Button } from "@/components/ui/button";
import { formatRupiah } from "@/lib/format";
import { computeUnitPrice, getPriceOptions, hasPriceOptions, isPriceFrom } from "@/lib/price-options";
import { OptionButtons } from "@/components/shop/option-buttons";
import { BOARD_PICKUP_NOTE, BOARD_TYPES } from "@/lib/constants";
import { leadGroupOf, leadMessage, STOCK_NOTE, URGENT_NOTE } from "@/lib/schedule";
import { freeGandengFor, GANDENG_PROMO_LABEL, isGandengPromoItem } from "@/lib/promo";
import { WhatsAppIcon as WaIcon } from "@/components/icons/social";
import type { PublicProduct } from "@/lib/types";

/**
 * Panel pembelian halaman produk: pilih ukuran (bila ada), harga berubah.
 * Harga tetap dari lib/price-options.ts, dihitung ulang di server.
 * Pilihan dibawa ke form pesanan lewat query string.
 */
export function ProductOptions({
    product,
    waPhone,
    initialUkuran = "",
}: {
    product: PublicProduct;
    waPhone: string;
    initialUkuran?: string;
}) {
    const options = getPriceOptions(product.type);
    const [ukuranId, setUkuranId] = useState(() =>
        options.ukuran.some((o) => o.id === initialUkuran) ? initialUkuran : options.ukuran[0]?.id ?? ""
    );

    const unitPrice = computeUnitPrice(product.price, product.type, ukuranId);
    const waHref = `https://wa.me/${waPhone}?text=${encodeURIComponent(
        `Halo HWest Florist, saya mau tanya tentang ${product.name}.`
    )}`;
    const orderHref = `/order?produk=${encodeURIComponent(product.id)}${
        ukuranId ? `&ukuran=${encodeURIComponent(ukuranId)}` : ""
    }`;

    return (
        <div className="mt-4">
            <p className="flex flex-wrap items-baseline gap-x-2 text-2xl font-bold text-ink">
                {isPriceFrom(product.type) && (
                    <span className="text-sm font-medium text-subtle">Mulai</span>
                )}
                <span className="whitespace-nowrap">{formatRupiah(unitPrice)}</span>
            </p>

            <OptionButtons
                title="Ukuran"
                name="optionUkuran"
                options={options.ukuran}
                value={ukuranId}
                onChange={setUkuranId}
            />

            {hasPriceOptions(product.type) && (
                <p className="mt-3 text-sm text-subtle">
                    Harga {formatRupiah(options.ukuran[0].price)} untuk {options.ukuran[0].label.toLowerCase()}.
                </p>
            )}
            {product.outOfStock && (
                <p className="mt-3 rounded-btn border border-amber-200 bg-amber-50 px-4 py-3 text-base text-amber-900">
                    Stok sedang habis. Tergantung stok, kami pastikan lewat WhatsApp.
                </p>
            )}
            {!hasPriceOptions(product.type) && product.type === "BOUQUET_MONEY" && (
                <p className="mt-1 text-sm text-subtle">Belum termasuk uang yang dirangkai.</p>
            )}
            {isGandengPromoItem(product.type, ukuranId) && (
                <p className="mt-3 text-sm font-semibold text-brand">{GANDENG_PROMO_LABEL}.</p>
            )}
            {BOARD_TYPES.includes(product.type) && (
                <p className="mt-3 text-sm text-subtle">{BOARD_PICKUP_NOTE}</p>
            )}
            <p className="mt-2 text-sm text-subtle">{leadMessage(leadGroupOf(product.type) ?? "H1")}</p>
            <p className="mt-2 text-sm text-subtle">
                {URGENT_NOTE}{" "}
                <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[32px] items-center gap-1 font-semibold text-wa underline-offset-2 hover:underline"
                >
                    <WaIcon className="size-4" /> Chat sekarang
                </a>
            </p>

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
                <Button asChild size="lg" variant="wa" className="flex-1 min-w-0">
                    <a href={waHref} target="_blank" rel="noopener noreferrer">
                        <WhatsAppIcon className="size-5 shrink-0" /> Tanya via WhatsApp
                    </a>
                </Button>
            </div>
        </div>
    );
}
