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
 * Data contoh untuk development.
 * - Foto: public/sementara (Unsplash, lihat SUMBER.md) — berlabel "Foto contoh" di UI.
 * - Harga & deskripsi: CONTOH, harus diganti pemilik sebelum produksi.
 */
const SAMPLE_NOTE = "Harga dan foto contoh; harga akhir dikonfirmasi lewat WhatsApp. ";

const products: {
    name: string;
    type: ProductType;
    price: number;
    image: string;
    stock: number;
    description: string;
}[] = [
    {
        name: "Papan Bunga Ucapan Selamat",
        type: ProductType.BOARD_FLOWER,
        price: 150000,
        image: "/sementara/bunga-01.jpg",
        stock: 10,
        description: `${SAMPLE_NOTE}Papan bunga untuk ucapan selamat seperti pernikahan atau kelulusan. 1 papan Rp150.000, 1 gandeng (2 papan) Rp250.000.`,
    },
    {
        name: "Papan Bunga Duka Cita",
        type: ProductType.BOARD_FLOWER,
        price: 150000,
        image: "/sementara/bunga-02.jpg",
        stock: 10,
        description: `${SAMPLE_NOTE}Papan bunga duka cita. Warna dan susunan dapat dibicarakan lewat WhatsApp. 1 papan Rp150.000, 1 gandeng (2 papan) Rp250.000.`,
    },
    {
        name: "Papan Bunga Grand Opening",
        type: ProductType.BOARD_FLOWER,
        price: 150000,
        image: "/sementara/bunga-03.jpg",
        stock: 10,
        description: `${SAMPLE_NOTE}Papan bunga untuk pembukaan usaha atau acara resmi. 1 papan Rp150.000, 1 gandeng (2 papan) Rp250.000.`,
    },
    {
        name: "Papan Bunga Rustik",
        type: ProductType.BOARD_RUSTIC,
        price: 550000,
        image: "/sementara/bunga-04.jpg",
        stock: 8,
        description: `${SAMPLE_NOTE}Papan bunga bergaya rustik dengan rangka kayu.`,
    },
    {
        name: "Papan Bunga Akrilik",
        type: ProductType.BOARD_ACRYLIC,
        price: 750000,
        image: "/sementara/bunga-05.jpg",
        stock: 6,
        description: `${SAMPLE_NOTE}Papan bunga dengan tulisan akrilik.`,
    },
    {
        name: "Buket Bunga Segar",
        type: ProductType.BOUQUET,
        price: 250000,
        image: "/sementara/bunga-12.jpg",
        stock: 15,
        description: `${SAMPLE_NOTE}Buket bunga campur untuk hadiah atau ucapan.`,
    },
    {
        name: "Buket Bunga Wisuda",
        type: ProductType.BOUQUET,
        price: 300000,
        image: "/sementara/bunga-07.jpg",
        stock: 12,
        description: `${SAMPLE_NOTE}Buket bunga untuk ucapan wisuda.`,
    },
    {
        name: "Buket Uang",
        type: ProductType.BOUQUET_MONEY,
        price: 350000,
        image: "/sementara/bunga-07.jpg",
        stock: 10,
        description: `${SAMPLE_NOTE}Buket uang (nominal uang diisi pemesan). Harga di atas belum termasuk uang.`,
    },
    {
        name: "Buket Snack",
        type: ProductType.BOUQUET_SNACK,
        price: 200000,
        image: "/sementara/bunga-09.jpg",
        stock: 15,
        description: `${SAMPLE_NOTE}Buket berisi camilan, cocok untuk ucapan ulang tahun atau perayaan.`,
    },
    {
        name: "Bunga Meja",
        type: ProductType.TABLE_FLOWER,
        price: 350000,
        image: "/sementara/bunga-10.jpg",
        stock: 10,
        description: `${SAMPLE_NOTE}Rangkaian bunga meja untuk hadiah atau dekorasi ruangan.`,
    },
    {
        name: "Standing Flower",
        type: ProductType.STANDING_FLOWER,
        price: 850000,
        image: "/sementara/bunga-11.jpg",
        stock: 5,
        description: `${SAMPLE_NOTE}Standing flower untuk acara pernikahan atau duka cita.`,
    },
    {
        name: "Dekorasi Bunga",
        type: ProductType.DECORATION,
        price: 1500000,
        image: "/sementara/bunga-08.jpg",
        stock: 3,
        description: `${SAMPLE_NOTE}Dekorasi bunga untuk acara. Rincian kebutuhan dikonfirmasi lewat WhatsApp.`,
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
    console.log("Mulai seed (data contoh development)...");

    for (const product of products) {
        const existing = await prisma.product.findFirst({ where: { name: product.name } });
        if (existing) {
            await prisma.product.update({
                where: { id: existing.id },
                data: {
                    description: product.description,
                    type: product.type,
                    price: product.price,
                    image: product.image,
                    stock: product.stock,
                    isAvailable: true,
                },
            });
            console.log(`Diperbarui: ${product.name}`);
        } else {
            await prisma.product.create({ data: product });
            console.log(`Dibuat: ${product.name}`);
        }
    }

    // Hanya isi pengaturan bawaan jika belum ada, agar suntingan pemilik tidak tertimpa.
    for (const [key, value] of Object.entries(defaultSettings)) {
        const existing = await prisma.storeConfig.findUnique({ where: { key } });
        if (!existing) {
            await prisma.storeConfig.create({ data: { key, value } });
            console.log(`Pengaturan dibuat: ${key}`);
        }
    }

    console.log("Seed selesai. Catatan: foto & harga masih contoh; ADMIN_PASSWORD_HASH tidak diisi oleh seed.");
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
