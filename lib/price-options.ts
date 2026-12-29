import type { ProductTypeValue } from "./constants";

/**
 * Daftar pilihan jenis dan ukuran beserta tambahan harga.
 * SEMUA ANGKA DI FILE INI CONTOH (bukan harga pasti). Harga asli belum ada;
 * harga akhir selalu dikonfirmasi toko lewat WhatsApp. Ganti angka di sini saja
 * agar halaman produk, form pesanan, dan perhitungan server tetap konsisten.
 */
export const PRICE_OPTIONS_DISCLAIMER =
    "Harga contoh, belum harga pasti. Harga akhir dikonfirmasi toko lewat WhatsApp.";

/** Versi pendek bila keterangan "harga contoh" sudah tertulis di deskripsi produk. */
export const PRICE_CONFIRMED_NOTE = "Harga akhir dikonfirmasi toko lewat WhatsApp.";

export type PriceOption = {
    id: string;
    label: string;
    /** Tambahan harga contoh dalam rupiah; 0 berarti harga dasar produk. */
    addPrice: number;
};

export type ProductPriceOptions = {
    jenis: PriceOption[];
    ukuran: PriceOption[];
};

const BOARD_SIZES: PriceOption[] = [
    { id: "100x150", label: "1 × 1,5 m", addPrice: 0 },
    { id: "150x200", label: "1,5 × 2 m", addPrice: 150_000 },
    { id: "200x250", label: "2 × 2,5 m", addPrice: 350_000 },
];

/**
 * Papan bunga biasa (Ucapan Selamat, Duka Cita, Grand Opening):
 * 1 papan Rp150.000, 1 gandeng (2 papan) Rp250.000. Tanpa pilihan jenis.
 */
const BOARD_FLOWER_SIZES: PriceOption[] = [
    { id: "1-papan", label: "1 papan", addPrice: 0 },
    { id: "1-gandeng", label: "1 gandeng (2 papan)", addPrice: 100_000 },
];

const BOARD_JENIS: PriceOption[] = [
    { id: "standar", label: "Rangkaian standar", addPrice: 0 },
    { id: "premium", label: "Rangkaian premium", addPrice: 200_000 },
    { id: "mewah", label: "Rangkaian mewah", addPrice: 450_000 },
];

const BOUQUET_SIZES: PriceOption[] = [
    { id: "kecil", label: "Kecil", addPrice: 0 },
    { id: "sedang", label: "Sedang", addPrice: 100_000 },
    { id: "besar", label: "Besar", addPrice: 200_000 },
];

export const PRICE_OPTIONS: Record<ProductTypeValue, ProductPriceOptions> = {
    BOARD_FLOWER: { jenis: [], ukuran: BOARD_FLOWER_SIZES },
    BOARD_RUSTIC: { jenis: BOARD_JENIS, ukuran: BOARD_SIZES },
    BOARD_ACRYLIC: { jenis: BOARD_JENIS, ukuran: BOARD_SIZES },
    BOUQUET: {
        jenis: [
            { id: "campur", label: "Bunga campur", addPrice: 0 },
            { id: "mawar", label: "Mawar", addPrice: 75_000 },
            { id: "premium", label: "Campur premium", addPrice: 150_000 },
        ],
        ukuran: BOUQUET_SIZES,
    },
    BOUQUET_MONEY: {
        jenis: [
            { id: "lipat", label: "Lipatan standar", addPrice: 0 },
            { id: "hati", label: "Bentuk hati", addPrice: 50_000 },
        ],
        ukuran: BOUQUET_SIZES,
    },
    BOUQUET_SNACK: {
        jenis: [
            { id: "cokelat", label: "Cokelat", addPrice: 0 },
            { id: "campur", label: "Cokelat & snack campur", addPrice: 50_000 },
        ],
        ukuran: BOUQUET_SIZES,
    },
    TABLE_FLOWER: {
        jenis: [
            { id: "standar", label: "Rangkaian standar", addPrice: 0 },
            { id: "premium", label: "Rangkaian premium", addPrice: 150_000 },
        ],
        ukuran: BOUQUET_SIZES,
    },
    STANDING_FLOWER: {
        jenis: [
            { id: "standar", label: "Rangkaian standar", addPrice: 0 },
            { id: "premium", label: "Rangkaian premium", addPrice: 250_000 },
        ],
        ukuran: [
            { id: "1-lapis", label: "1 lapis", addPrice: 0 },
            { id: "2-lapis", label: "2 lapis", addPrice: 200_000 },
            { id: "3-lapis", label: "3 lapis", addPrice: 400_000 },
        ],
    },
    DECORATION: {
        jenis: [
            { id: "standar", label: "Dekorasi standar", addPrice: 0 },
            { id: "premium", label: "Dekorasi premium", addPrice: 500_000 },
        ],
        ukuran: [
            { id: "meja", label: "Meja", addPrice: 0 },
            { id: "panggung", label: "Panggung", addPrice: 750_000 },
        ],
    },
    // Permintaan custom memakai budget, bukan pilihan jenis/ukuran.
    CUSTOM: { jenis: [], ukuran: [] },
};

export function getPriceOptions(type: ProductTypeValue): ProductPriceOptions {
    return PRICE_OPTIONS[type] ?? { jenis: [], ukuran: [] };
}

export function hasPriceOptions(type: ProductTypeValue): boolean {
    const options = getPriceOptions(type);
    return options.jenis.length > 0 || options.ukuran.length > 0;
}

export type SelectionResult =
    | { ok: true; jenis: PriceOption | null; ukuran: PriceOption | null }
    | { ok: false; field: "jenis" | "ukuran"; error: string };

/**
 * Cocokkan id pilihan dengan daftar milik jenis produk.
 * Kosong = pilihan pertama (tambahan 0). Id yang tidak dikenal ditolak.
 */
export function resolveSelection(
    type: ProductTypeValue,
    jenisId: string | null | undefined,
    ukuranId: string | null | undefined
): SelectionResult {
    const options = getPriceOptions(type);
    let jenis: PriceOption | null = null;
    let ukuran: PriceOption | null = null;

    if (options.jenis.length > 0) {
        if (!jenisId) jenis = options.jenis[0];
        else {
            jenis = options.jenis.find((option) => option.id === jenisId) ?? null;
            if (!jenis) return { ok: false, field: "jenis", error: "Pilihan jenis tidak dikenal" };
        }
    }
    if (options.ukuran.length > 0) {
        if (!ukuranId) ukuran = options.ukuran[0];
        else {
            ukuran = options.ukuran.find((option) => option.id === ukuranId) ?? null;
            if (!ukuran) return { ok: false, field: "ukuran", error: "Pilihan ukuran tidak dikenal" };
        }
    }
    return { ok: true, jenis, ukuran };
}

/** Harga satuan = harga dasar produk + tambahan jenis + tambahan ukuran (contoh). */
export function computeUnitPrice(
    basePrice: number,
    type: ProductTypeValue,
    jenisId?: string | null,
    ukuranId?: string | null
): number {
    const base = Number.isFinite(basePrice) && basePrice > 0 ? basePrice : 0;
    const selection = resolveSelection(type, jenisId, ukuranId);
    if (!selection.ok) return base;
    return base + (selection.jenis?.addPrice ?? 0) + (selection.ukuran?.addPrice ?? 0);
}
