import "dotenv/config";
import { PrismaClient, ProductType } from "@prisma/client";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
    throw new Error("DATABASE_URL belum diisi. Seed hanya untuk PostgreSQL development lokal.");
}
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

/**
 * Data katalog HWest Florist (harga dari pemilik).
 * - Foto: public/sementara (Unsplash, lihat SUMBER.md) — berlabel "Foto contoh" di UI.
 * - Produk yang sudah ada di database dicocokkan lewat nama lalu diperbarui.
 * - Produk contoh (isSample = true) yang tidak ada di daftar ini disembunyikan
 *   (isAvailable = false), tidak dihapus.
 */
const FOTO_NOTE = "Foto contoh, bukan hasil karya kami.";

const products: {
    name: string;
    /** Nama lama di database yang diganti nama (dicocokkan agar tidak dobel). */
    aliases?: string[];
    type: ProductType;
    price: number;
    image: string;
    stock: number;
    description: string;
    outOfStock?: boolean;
}[] = [
    // --- Papan bunga ---
    {
        name: "Papan Bunga Ucapan Selamat",
        type: ProductType.BOARD_FLOWER,
        price: 150000,
        image: "/sementara/bunga-01.jpg",
        stock: 10,
        description: `${FOTO_NOTE} Papan bunga untuk ucapan selamat. 1 papan Rp150.000, 1 gandeng (2 papan) Rp250.000.`,
    },
    {
        name: "Papan Bunga Duka Cita",
        type: ProductType.BOARD_FLOWER,
        price: 150000,
        image: "/sementara/bunga-02.jpg",
        stock: 10,
        description: `${FOTO_NOTE} Papan bunga duka cita. 1 papan Rp150.000, 1 gandeng (2 papan) Rp250.000.`,
    },
    {
        name: "Papan Bunga Grand Opening",
        type: ProductType.BOARD_FLOWER,
        price: 150000,
        image: "/sementara/bunga-03.jpg",
        stock: 10,
        description: `${FOTO_NOTE} Papan bunga untuk pembukaan usaha atau acara resmi. 1 papan Rp150.000, 1 gandeng (2 papan) Rp250.000.`,
    },
    {
        name: "Papan Bunga Rustik",
        type: ProductType.BOARD_RUSTIC,
        price: 180000,
        image: "/sementara/bunga-04.jpg",
        stock: 8,
        description: `${FOTO_NOTE} Papan bunga bergaya rustik dengan rangka kayu. 1 papan Rp180.000, 2 papan Rp280.000.`,
    },
    {
        name: "Papan Bunga Akrilik",
        type: ProductType.BOARD_ACRYLIC,
        price: 160000,
        image: "/sementara/bunga-05.jpg",
        stock: 6,
        description: `${FOTO_NOTE} Papan bunga dengan tulisan akrilik.`,
    },
    // --- Standing flower ---
    {
        name: "Standing Flower",
        type: ProductType.STANDING_FLOWER,
        price: 500000,
        image: "/sementara/bunga-11.jpg",
        stock: 5,
        description: `${FOTO_NOTE} Standing flower untuk acara pernikahan atau duka cita.`,
    },
    // --- Buket ---
    {
        name: "Buket Bunga Segar",
        type: ProductType.BOUQUET,
        price: 100000,
        image: "/sementara/bunga-12.jpg",
        stock: 15,
        description: `${FOTO_NOTE} Buket bunga segar. Kecil Rp100.000, sedang Rp150.000, besar Rp200.000.`,
    },
    {
        name: "Buket Bunga Artifisial",
        type: ProductType.BOUQUET_ARTIFICIAL,
        price: 65000,
        image: "/sementara/bunga-09.jpg",
        stock: 20,
        description: `${FOTO_NOTE} Buket bunga artifisial.`,
    },
    {
        name: "Buket Wisuda",
        aliases: ["Buket Bunga Wisuda"],
        type: ProductType.BOUQUET_GRADUATION,
        price: 85000,
        image: "/sementara/bunga-07.jpg",
        stock: 20,
        description: `${FOTO_NOTE} Buket wisuda artifisial untuk ucapan kelulusan.`,
    },
    {
        name: "Buket Uang",
        type: ProductType.BOUQUET_MONEY,
        price: 80000,
        image: "/sementara/bunga-07.jpg",
        stock: 10,
        description: `${FOTO_NOTE} Jasa rangkai buket uang, mulai Rp80.000. Harga belum termasuk uang yang dirangkai.`,
    },
    {
        name: "Buket Snack",
        type: ProductType.BOUQUET_SNACK,
        price: 80000,
        image: "/sementara/bunga-09.jpg",
        stock: 15,
        description: `${FOTO_NOTE} Buket berisi camilan.`,
    },
    {
        name: "Buket Boneka",
        type: ProductType.BOUQUET_DOLL,
        price: 100000,
        image: "/sementara/bunga-09.jpg",
        stock: 10,
        description: `${FOTO_NOTE} Buket berisi boneka.`,
    },
    {
        name: "Hand Bouquet Pengantin",
        type: ProductType.HAND_BOUQUET,
        price: 350000,
        image: "/sementara/bunga-08.jpg",
        stock: 5,
        description: `${FOTO_NOTE} Hand bouquet pengantin artifisial.`,
    },
    // --- Bunga meja & box ---
    {
        name: "Bunga Meja",
        type: ProductType.TABLE_FLOWER,
        price: 200000,
        image: "/sementara/bunga-10.jpg",
        stock: 10,
        description: `${FOTO_NOTE} Rangkaian bunga meja.`,
    },
    {
        name: "Bunga Box",
        type: ProductType.BUNGA_BOX,
        price: 200000,
        image: "/sementara/bunga-10.jpg",
        stock: 10,
        description: `${FOTO_NOTE} Rangkaian bunga dalam kotak.`,
    },
    // --- Dekorasi ---
    {
        name: "Dekorasi Bunga",
        type: ProductType.DECORATION,
        price: 1500000,
        image: "/sementara/bunga-08.jpg",
        stock: 3,
        description: `${FOTO_NOTE} Dekorasi bunga untuk acara. Rincian kebutuhan dikonfirmasi lewat WhatsApp.`,
    },
    {
        name: "Dekorasi Bunga Balon",
        type: ProductType.BALLOON_DECORATION,
        price: 500000,
        image: "/sementara/bunga-08.jpg",
        stock: 3,
        description: `${FOTO_NOTE} Dekorasi bunga dengan balon, mulai Rp500.000. Rincian kebutuhan dikonfirmasi lewat WhatsApp.`,
    },
    // --- Salib ---
    {
        name: "Salib Bunga Artifisial",
        type: ProductType.CROSS_ARTIFICIAL,
        price: 200000,
        image: "/sementara/bunga-06.jpg",
        stock: 8,
        description: `${FOTO_NOTE} Salib bunga artifisial.`,
    },
    {
        name: "Salib Bunga Segar",
        type: ProductType.CROSS_FRESH,
        price: 500000,
        image: "/sementara/bunga-06.jpg",
        stock: 5,
        description: `${FOTO_NOTE} Salib bunga segar.`,
    },
];

const defaultSettings: Record<string, string> = {
    STORE_NAME: "HWest Florist",
    STORE_ADDRESS: "Pasar STC Blk. E, Jl. Kav. Baru Nato No. 10, Sagulung, Batam",
    OPERATING_HOURS: "08.00–22.00 setiap hari",
    WHATSAPP_NUMBER: "6282169512800",
    INSTAGRAM_URL: "https://www.instagram.com/hwest_florist/",
    TIKTOK_URL: "https://www.tiktok.com/@hwest_florist",
    BUSINESS_EMAIL: "",
};

async function main() {
    console.log("Mulai seed katalog HWest Florist...");

    const keptNames = new Set(products.map((product) => product.name));

    for (const product of products) {
        const names = [product.name, ...(product.aliases ?? [])];
        const existing =
            (await prisma.product.findFirst({ where: { name: { in: names } } })) ?? null;
        if (existing) {
            await prisma.product.update({
                where: { id: existing.id },
                data: {
                    name: product.name,
                    description: product.description,
                    type: product.type,
                    price: product.price,
                    image: product.image,
                    stock: product.stock,
                    isAvailable: true,
                    isSample: true,
                    outOfStock: product.outOfStock ?? false,
                },
            });
            console.log(`Diperbarui: ${product.name}`);
        } else {
            const { aliases: _aliases, ...createData } = product;
            await prisma.product.create({ data: { ...createData, isSample: true } });
            console.log(`Dibuat: ${product.name}`);
        }
    }

    // Produk contoh lama yang tidak ada di daftar: sembunyikan, jangan dihapus.
    const hidden = await prisma.product.updateMany({
        where: { isSample: true, name: { notIn: [...keptNames] }, isAvailable: true },
        data: { isAvailable: false },
    });
    if (hidden.count > 0) console.log(`Disembunyikan (produk contoh lama): ${hidden.count}`);

    // Hanya isi pengaturan bawaan jika belum ada, agar suntingan pemilik tidak tertimpa.
    for (const [key, value] of Object.entries(defaultSettings)) {
        const existing = await prisma.storeConfig.findUnique({ where: { key } });
        if (!existing) {
            await prisma.storeConfig.create({ data: { key, value } });
            console.log(`Pengaturan dibuat: ${key}`);
        }
    }

    console.log("Seed selesai.");
}

main()
    .then(async () => {
        await prisma.$disconnect();
        await pool.end();
    })
    .catch(async (error) => {
        console.error(error);
        await prisma.$disconnect();
        await pool.end();
        process.exit(1);
    });
