export const PRODUCT_TYPES = [
    "BOARD_FLOWER",
    "BOARD_RUSTIC",
    "BOARD_ACRYLIC",
    "BOUQUET",
    "BOUQUET_ARTIFICIAL",
    "BOUQUET_GRADUATION",
    "BOUQUET_MONEY",
    "BOUQUET_SNACK",
    "BOUQUET_DOLL",
    "TABLE_FLOWER",
    "BUNGA_BOX",
    "STANDING_FLOWER",
    "HAND_BOUQUET",
    "DECORATION",
    "BALLOON_DECORATION",
    "CROSS_ARTIFICIAL",
    "CROSS_FRESH",
    "CUSTOM",
] as const;

export type ProductTypeValue = (typeof PRODUCT_TYPES)[number];

export const PRODUCT_TYPE_LABELS: Record<ProductTypeValue, string> = {
    BOARD_FLOWER: "Papan Bunga",
    BOARD_RUSTIC: "Papan Bunga Rustik",
    BOARD_ACRYLIC: "Papan Bunga Akrilik",
    BOUQUET: "Buket Bunga Segar",
    BOUQUET_ARTIFICIAL: "Buket Bunga Artifisial",
    BOUQUET_GRADUATION: "Buket Wisuda",
    BOUQUET_MONEY: "Buket Uang",
    BOUQUET_SNACK: "Buket Snack",
    BOUQUET_DOLL: "Buket Boneka",
    TABLE_FLOWER: "Bunga Meja",
    BUNGA_BOX: "Bunga Box",
    STANDING_FLOWER: "Standing Flower",
    HAND_BOUQUET: "Hand Bouquet Pengantin",
    DECORATION: "Dekorasi Bunga",
    BALLOON_DECORATION: "Dekorasi Bunga Balon",
    CROSS_ARTIFICIAL: "Salib Bunga Artifisial",
    CROSS_FRESH: "Salib Bunga Segar",
    CUSTOM: "Custom",
};

export const BOARD_TYPES: ProductTypeValue[] = ["BOARD_FLOWER", "BOARD_RUSTIC", "BOARD_ACRYLIC"];

/** Urutan filter katalog dan galeri: papan bunga, lalu buket, lalu lainnya. */
export const CATEGORY_ORDER: ProductTypeValue[] = [
    "BOARD_FLOWER",
    "BOARD_RUSTIC",
    "BOARD_ACRYLIC",
    "BOUQUET",
    "BOUQUET_ARTIFICIAL",
    "BOUQUET_GRADUATION",
    "BOUQUET_MONEY",
    "BOUQUET_SNACK",
    "BOUQUET_DOLL",
    "TABLE_FLOWER",
    "BUNGA_BOX",
    "STANDING_FLOWER",
    "HAND_BOUQUET",
    "DECORATION",
    "BALLOON_DECORATION",
    "CROSS_ARTIFICIAL",
    "CROSS_FRESH",
    "CUSTOM",
];

/** Urutan default produk: papan bunga dulu, lalu buket, lalu lainnya. */
export function productTypeRank(type: string): number {
    const index = CATEGORY_ORDER.indexOf(type as ProductTypeValue);
    return index === -1 ? CATEGORY_ORDER.length : index;
}

/** Ongkir: judul dan catatan kecil. Antar ke seluruh Batam. */
export const DELIVERY_TITLE = "Kami antar, gratis di Batam*";
export const DELIVERY_TERMS = "*S&K berlaku";
export const DELIVERY_NOTE = `${DELIVERY_TITLE} ${DELIVERY_TERMS}`;

/** DP 50%: hangus bila pembeli membatalkan, kembali penuh bila toko yang membatalkan. */
export const DP_PERCENT = 50;
export const DP_NOTE =
    "Bisa DP 50%. DP hangus jika pembeli membatalkan; DP dikembalikan penuh jika toko yang membatalkan (misalnya stok habis).";
export const PAYMENT_METHODS = ["Transfer bank", "QRIS", "Tunai"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];
export const PAYMENT_NOTE = "Bayar: transfer bank, QRIS, atau tunai.";

/** Papan bunga diambil kembali setelah acara selesai, paling lambat H+1. */
export const BOARD_PICKUP_NOTE = "Papan bunga diambil kembali setelah acara selesai, paling lambat H+1.";

export const ORDER_STATUSES = [
    "PENDING_PAYMENT",
    "PAID",
    "DESIGN_DRAFT",
    "WAITING_APPROVAL",
    "IN_PRODUCTION",
    "READY_TO_SHIP",
    "ON_DELIVERY",
    "COMPLETED",
    "CANCELLED",
] as const;

export type OrderStatusValue = (typeof ORDER_STATUSES)[number];

/**
 * Status yang dianggap sudah dibayar: PAID dan status sesudahnya, tanpa CANCELLED.
 * Dipakai untuk omzet dan best seller di dasbor.
 */
export const PAID_STATUSES: OrderStatusValue[] = [
    "PAID",
    "DESIGN_DRAFT",
    "WAITING_APPROVAL",
    "IN_PRODUCTION",
    "READY_TO_SHIP",
    "ON_DELIVERY",
    "COMPLETED",
];

export const ORDER_STATUS_LABELS: Record<OrderStatusValue, string> = {
    PENDING_PAYMENT: "Menunggu konfirmasi",
    PAID: "Sudah dibayar",
    DESIGN_DRAFT: "Konsep desain",
    WAITING_APPROVAL: "Menunggu persetujuan",
    IN_PRODUCTION: "Diproses",
    READY_TO_SHIP: "Siap diantar",
    ON_DELIVERY: "Sedang diantar",
    COMPLETED: "Selesai",
    CANCELLED: "Dibatalkan",
};

export const ORDER_STATUS_STYLES: Record<OrderStatusValue, string> = {
    PENDING_PAYMENT: "bg-amber-50 text-amber-800 border-amber-200",
    PAID: "bg-sky-50 text-sky-800 border-sky-200",
    DESIGN_DRAFT: "bg-violet-50 text-violet-800 border-violet-200",
    WAITING_APPROVAL: "bg-orange-50 text-orange-800 border-orange-200",
    IN_PRODUCTION: "bg-indigo-50 text-indigo-800 border-indigo-200",
    READY_TO_SHIP: "bg-teal-50 text-teal-800 border-teal-200",
    ON_DELIVERY: "bg-blue-50 text-blue-800 border-blue-200",
    COMPLETED: "bg-emerald-50 text-emerald-800 border-emerald-200",
    CANCELLED: "bg-neutral-100 text-neutral-600 border-neutral-200",
};

/** Urutan langkah untuk halaman lacak pesanan. */
export const TRACK_STEPS: { label: string; statuses: OrderStatusValue[] }[] = [
    { label: "Pesanan diterima", statuses: ["PENDING_PAYMENT", "PAID"] },
    { label: "Konsep & persetujuan", statuses: ["DESIGN_DRAFT", "WAITING_APPROVAL"] },
    { label: "Diproses", statuses: ["IN_PRODUCTION", "READY_TO_SHIP"] },
    { label: "Diantar", statuses: ["ON_DELIVERY"] },
    { label: "Selesai", statuses: ["COMPLETED"] },
];

export const DEFAULT_WA_NUMBER = "6282169512800";
export const STORE_NAME = "HWest Florist";
export const STORE_ADDRESS = "Pasar STC Blk. E, Jl. Kav. Baru Nato No. 10, Sagulung, Batam";
export const STORE_HOURS = "08.00–22.00 setiap hari";
export const SITE_URL = "https://hwestflorist.shop";
export const MAP_EMBED_URL =
    "https://www.google.com/maps?q=1.0368035989532196,103.96205267482874&z=16&output=embed";
export const MAP_LINK_URL = "https://www.google.com/maps/search/?api=1&query=HWest+Florist+Sagulung+Batam";
