import { DELIVERY_TERMS, DELIVERY_TITLE } from "@/lib/constants";

/**
 * Teks ongkir: judul "Kami antar, gratis di Batam*" dengan catatan kecil "*S&K berlaku".
 * Dipakai beranda, detail produk, dan ringkasan form pesanan.
 */
export function DeliveryNote({ className = "" }: { className?: string }) {
    return (
        <p className={`flex flex-wrap items-baseline gap-x-1.5 ${className}`}>
            <span className="font-semibold text-ink">{DELIVERY_TITLE}</span>
            <span className="text-xs text-subtle">{DELIVERY_TERMS}</span>
        </p>
    );
}
