import type { ProductTypeValue } from "./constants";

/**
 * Promo papan bunga: setiap 10 papan bunga biasa gandeng (Rp250.000) dalam satu
 * pesanan, gratis 1 gandeng. Bayar 10, diantar 11.
 *
 * Yang dihitung adalah jumlah gandeng yang DIBAYAR (quantity); bonus diantar
 * mengikuti kelipatan 10.
 */
export const GANDENG_PROMO_THRESHOLD = 10;
export const GANDENG_PROMO_LABEL = "Gratis 1 gandeng setiap 10 gandeng (bayar 10, diantar 11)";

/** Apakah baris ini papan bunga biasa ukuran 1 gandeng? */
export function isGandengPromoItem(type: ProductTypeValue | null | undefined, ukuranId: string | null | undefined): boolean {
    return type === "BOARD_FLOWER" && ukuranId === "1-gandeng";
}

/** Jumlah gandeng gratis untuk sejumlah gandeng yang dibayar. */
export function freeGandengFor(paidQuantity: number): number {
    if (!Number.isFinite(paidQuantity) || paidQuantity < GANDENG_PROMO_THRESHOLD) return 0;
    return Math.floor(paidQuantity / GANDENG_PROMO_THRESHOLD);
}

/** Total gandeng yang diantar (dibayar + bonus). */
export function deliveredGandengFor(paidQuantity: number): number {
    const qty = Number.isFinite(paidQuantity) && paidQuantity > 0 ? Math.floor(paidQuantity) : 0;
    return qty + freeGandengFor(qty);
}

/** Keterangan promo untuk pesan WhatsApp, invoice, dan admin. */
export function promoText(paidQuantity: number): string {
    const free = freeGandengFor(paidQuantity);
    if (free === 0) return "";
    return `Promo papan bunga: gratis ${free} gandeng (bayar ${paidQuantity}, diantar ${deliveredGandengFor(paidQuantity)})`;
}
