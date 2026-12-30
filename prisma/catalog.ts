import { ProductType } from "@prisma/client";

/**
 * Data katalog HWest Florist (harga dari pemilik).
 * Dipakai seed (membuat produk baru) dan skrip pembaruan katalog (manual).
 * Foto: public/sementara (Unsplash, lihat SUMBER.md) — berlabel "Foto contoh" di UI.
 */
export const FOTO_NOTE = "Foto contoh, bukan hasil karya kami.";

export type CatalogProduct = {
    /** Kunci stabil di database (tidak berubah walau admin mengganti nama). */
    key: string;
    name: string;
    /** Nama lama di database yang diganti nama (dicocokkan agar tidak dobel). */
    aliases?: string[];
    type: ProductType;
    price: number;
    image: string;
    stock: number;
    description: string;
    outOfStock?: boolean;
};

export const CATALOG_PRODUCTS: CatalogProduct[] = [
    // --- Papan bunga ---
    {
        key: "papan-ucapan-selamat",
        name: "Papan Bunga Ucapan Selamat",
        type: ProductType.BOARD_FLOWER,
        price: 150000,
        image: "/sementara/bunga-01.jpg",
        stock: 10,
        description: `${FOTO_NOTE} Papan bunga untuk ucapan selamat. 1 papan Rp150.000, 1 gandeng (2 papan) Rp250.000.`,
    },
    {
        key: "papan-duka-cita",
        name: "Papan Bunga Duka Cita",
        type: ProductType.BOARD_FLOWER,
        price: 150000,
        image: "/sementara/bunga-02.jpg",
        stock: 10,
        description: `${FOTO_NOTE} Papan bunga duka cita. 1 papan Rp150.000, 1 gandeng (2 papan) Rp250.000.`,
    },
    {
        key: "papan-grand-opening",
        name: "Papan Bunga Grand Opening",
        type: ProductType.BOARD_FLOWER,
        price: 150000,
        image: "/sementara/bunga-03.jpg",
        stock: 10,
        description: `${FOTO_NOTE} Papan bunga untuk pembukaan usaha atau acara resmi. 1 papan Rp150.000, 1 gandeng (2 papan) Rp250.000.`,
    },
    {
        key: "papan-rustik",
        name: "Papan Bunga Rustik",
        type: ProductType.BOARD_RUSTIC,
        price: 180000,
        image: "/sementara/bunga-04.jpg",
        stock: 8,
        description: `${FOTO_NOTE} Papan bunga bergaya rustik dengan rangka kayu. 1 papan Rp180.000, 2 papan Rp280.000.`,
    },
    {
        key: "papan-akrilik",
        name: "Papan Bunga Akrilik",
        type: ProductType.BOARD_ACRYLIC,
        price: 160000,
        image: "/sementara/bunga-05.jpg",
        stock: 6,
        description: `${FOTO_NOTE} Papan bunga dengan tulisan akrilik.`,
    },
    // --- Standing flower ---
    {
        key: "standing-flower",
        name: "Standing Flower",
        type: ProductType.STANDING_FLOWER,
        price: 500000,
        image: "/sementara/bunga-11.jpg",
        stock: 5,
        description: `${FOTO_NOTE} Standing flower untuk acara pernikahan atau duka cita.`,
    },
    // --- Buket ---
    {
        key: "buket-segar",
        name: "Buket Bunga Segar",
        type: ProductType.BOUQUET,
        price: 100000,
        image: "/sementara/bunga-12.jpg",
        stock: 15,
        description: `${FOTO_NOTE} Buket bunga segar. Kecil Rp100.000, sedang Rp150.000, besar Rp200.000.`,
    },
    {
        key: "buket-artifisial",
        name: "Buket Bunga Artifisial",
        type: ProductType.BOUQUET_ARTIFICIAL,
        price: 65000,
        image: "/sementara/bunga-09.jpg",
        stock: 20,
        description: `${FOTO_NOTE} Buket bunga artifisial.`,
    },
    {
        key: "buket-wisuda",
        name: "Buket Wisuda",
        aliases: ["Buket Bunga Wisuda"],
        type: ProductType.BOUQUET_GRADUATION,
        price: 85000,
        image: "/sementara/bunga-07.jpg",
        stock: 20,
        description: `${FOTO_NOTE} Buket wisuda artifisial untuk ucapan kelulusan.`,
    },
    {
        key: "buket-uang",
        name: "Buket Uang",
        type: ProductType.BOUQUET_MONEY,
        price: 80000,
        image: "/sementara/bunga-07.jpg",
        stock: 10,
        description: `${FOTO_NOTE} Jasa rangkai buket uang, mulai Rp80.000. Harga belum termasuk uang yang dirangkai.`,
    },
    {
        key: "buket-snack",
        name: "Buket Snack",
        type: ProductType.BOUQUET_SNACK,
        price: 80000,
        image: "/sementara/bunga-09.jpg",
        stock: 15,
        description: `${FOTO_NOTE} Buket berisi camilan.`,
    },
    {
        key: "buket-boneka",
        name: "Buket Boneka",
        type: ProductType.BOUQUET_DOLL,
        price: 100000,
        image: "/sementara/bunga-09.jpg",
        stock: 10,
        description: `${FOTO_NOTE} Buket berisi boneka.`,
    },
    {
        key: "hand-bouquet",
        name: "Hand Bouquet Pengantin",
        type: ProductType.HAND_BOUQUET,
        price: 350000,
        image: "/sementara/bunga-08.jpg",
        stock: 5,
        description: `${FOTO_NOTE} Hand bouquet pengantin artifisial.`,
    },
    // --- Bunga meja & box ---
    {
        key: "bunga-meja",
        name: "Bunga Meja",
        type: ProductType.TABLE_FLOWER,
        price: 200000,
        image: "/sementara/bunga-10.jpg",
        stock: 10,
        description: `${FOTO_NOTE} Rangkaian bunga meja.`,
    },
    {
        key: "bunga-box",
        name: "Bunga Box",
        type: ProductType.BUNGA_BOX,
        price: 200000,
        image: "/sementara/bunga-10.jpg",
        stock: 10,
        description: `${FOTO_NOTE} Rangkaian bunga dalam kotak.`,
    },
    // --- Dekorasi ---
    {
        key: "dekorasi-bunga",
        name: "Dekorasi Bunga",
        type: ProductType.DECORATION,
        price: 1500000,
        image: "/sementara/bunga-08.jpg",
        stock: 3,
        description: `${FOTO_NOTE} Dekorasi bunga untuk acara. Rincian kebutuhan dikonfirmasi lewat WhatsApp.`,
    },
    {
        key: "dekorasi-balon",
        name: "Dekorasi Bunga Balon",
        type: ProductType.BALLOON_DECORATION,
        price: 500000,
        image: "/sementara/bunga-08.jpg",
        stock: 3,
        description: `${FOTO_NOTE} Dekorasi bunga dengan balon, mulai Rp500.000. Rincian kebutuhan dikonfirmasi lewat WhatsApp.`,
    },
    // --- Salib ---
    {
        key: "salib-artifisial",
        name: "Salib Bunga Artifisial",
        type: ProductType.CROSS_ARTIFICIAL,
        price: 200000,
        image: "/sementara/bunga-06.jpg",
        stock: 8,
        description: `${FOTO_NOTE} Salib bunga artifisial.`,
    },
    {
        key: "salib-segar",
        name: "Salib Bunga Segar",
        type: ProductType.CROSS_FRESH,
        price: 500000,
        image: "/sementara/bunga-06.jpg",
        stock: 5,
        description: `${FOTO_NOTE} Salib bunga segar.`,
    },
];

export const DEFAULT_SETTINGS: Record<string, string> = {
    STORE_NAME: "HWest Florist",
    STORE_ADDRESS: "Pasar STC Blk. E, Jl. Kav. Baru Nato No. 10, Sagulung, Batam",
    OPERATING_HOURS: "08.00–22.00 setiap hari",
    WHATSAPP_NUMBER: "6282169512800",
    INSTAGRAM_URL: "https://www.instagram.com/hwest_florist/",
    TIKTOK_URL: "https://www.tiktok.com/@hwest_florist",
    BUSINESS_EMAIL: "",
};