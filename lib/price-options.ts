import { formatRupiah } from "./format";
import type { ProductTypeValue } from "./constants";

/**
 * Harga tetap dan pilihan ukuran per jenis produk (rupiah).
 *
 * Harga produk di katalog (Product.price) = harga pilihan pertama. Bila produk
 * punya beberapa ukuran, harga tiap pilihan mengikuti daftar di sini dengan
 * selisih tetap terhadap harga dasar, sehingga mengubah harga dasar di admin
 * menggeser semua ukuran dengan selisih yang sama.
 *
 * Dipakai halaman produk, form pesanan, dan perhitungan server agar konsisten.
 */
export type PriceOption = {
    id: string;
    label: string;
    /** Harga tetap pilihan ini dalam rupiah. */
    price: number;
};

export type ProductPriceOptions = {
    ukuran: PriceOption[];
    /** true bila harga katalog adalah "mulai dari" (harga akhir bisa lebih tinggi). */
    mulai: boolean;
};

const BOARD_FLOWER_SIZES: PriceOption[] = [
    { id: "1-papan", label: "1 papan", price: 150_000 },
    { id: "1-gandeng", label: "1 gandeng (2 papan)", price: 250_000 },
];

const BOARD_RUSTIC_SIZES: PriceOption[] = [
    { id: "1-papan", label: "1 papan", price: 180_000 },
    { id: "2-papan", label: "2 papan", price: 280_000 },
];

const BOUQUET_SIZES: PriceOption[] = [
    { id: "kecil", label: "Kecil", price: 100_000 },
    { id: "sedang", label: "Sedang", price: 150_000 },
    { id: "besar", label: "Besar", price: 200_000 },
];

export const PRICE_OPTIONS: Record<ProductTypeValue, ProductPriceOptions> = {
    BOARD_FLOWER: { ukuran: BOARD_FLOWER_SIZES, mulai: false },
    BOARD_RUSTIC: { ukuran: BOARD_RUSTIC_SIZES, mulai: false },
    BOARD_ACRYLIC: { ukuran: [], mulai: false },
    BOUQUET: { ukuran: BOUQUET_SIZES, mulai: false },
    BOUQUET_ARTIFICIAL: { ukuran: [], mulai: false },
    BOUQUET_GRADUATION: { ukuran: [], mulai: false },
    BOUQUET_MONEY: { ukuran: [], mulai: true },
    BOUQUET_SNACK: { ukuran: [], mulai: false },
    BOUQUET_DOLL: { ukuran: [], mulai: false },
    TABLE_FLOWER: { ukuran: [], mulai: false },
    BUNGA_BOX: { ukuran: [], mulai: false },
    STANDING_FLOWER: { ukuran: [], mulai: false },
    HAND_BOUQUET: { ukuran: [], mulai: false },
    DECORATION: { ukuran: [], mulai: true },
    BALLOON_DECORATION: { ukuran: [], mulai: true },
    CROSS_ARTIFICIAL: { ukuran: [], mulai: false },
    CROSS_FRESH: { ukuran: [], mulai: false },
    // Permintaan custom memakai budget, bukan pilihan ukuran.
    CUSTOM: { ukuran: [], mulai: true },
};

export function getPriceOptions(type: ProductTypeValue): ProductPriceOptions {
    return PRICE_OPTIONS[type] ?? { ukuran: [], mulai: false };
}

export function hasPriceOptions(type: ProductTypeValue): boolean {
    return getPriceOptions(type).ukuran.length > 0;
}

export type SelectionResult =
    | { ok: true; ukuran: PriceOption | null }
    | { ok: false; field: "ukuran"; error: string };

/**
 * Cocokkan id ukuran dengan daftar milik jenis produk.
 * Kosong = pilihan pertama. Id yang tidak dikenal ditolak.
 */
export function resolveSelection(
    type: ProductTypeValue,
    ukuranId: string | null | undefined
): SelectionResult {
    const options = getPriceOptions(type);
    if (options.ukuran.length === 0) return { ok: true, ukuran: null };
    if (!ukuranId) return { ok: true, ukuran: options.ukuran[0] };
    const ukuran = options.ukuran.find((option) => option.id === ukuranId) ?? null;
    if (!ukuran) return { ok: false, field: "ukuran", error: "Pilihan ukuran tidak dikenal" };
    return { ok: true, ukuran };
}

/**
 * Harga satuan = harga dasar produk + selisih ukuran terhadap pilihan pertama.
 * Produk tanpa pilihan ukuran memakai harga dasarnya.
 */
/**
 * Label pilihan produk di dropdown: produk berukuran menampilkan
 * "Nama — mulai RpX" (harga ukuran TERKECIL); produk lain "Nama (RpX)".
 */
export function productOptionLabel(name: string, type: ProductTypeValue, price: number): string {
    const options = getPriceOptions(type);
    if (options.ukuran.length === 0) return `${name} (${formatRupiah(price)})`;
    const cheapest = options.ukuran.reduce((min, o) => (o.price < min.price ? o : min), options.ukuran[0]);
    return `${name} — mulai ${formatRupiah(cheapest.price)}`;
}

export function computeUnitPrice(
    basePrice: number,
    type: ProductTypeValue,
    ukuranId?: string | null
): number {
    const base = Number.isFinite(basePrice) && basePrice > 0 ? basePrice : 0;
    const options = getPriceOptions(type);
    if (options.ukuran.length === 0) return base;
    const selection = resolveSelection(type, ukuranId);
    if (!selection.ok || !selection.ukuran) return base;
    return base + (selection.ukuran.price - options.ukuran[0].price);
}

/** Label harga di kartu katalog: "Mulai" hanya untuk produk yang harganya mulai dari. */
export function isPriceFrom(type: ProductTypeValue): boolean {
    return getPriceOptions(type).mulai;
}
