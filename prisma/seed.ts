import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { CATALOG_PRODUCTS, DEFAULT_SETTINGS } from "./catalog";
import { seedCatalog } from "@/lib/catalog-sync";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
    throw new Error("DATABASE_URL belum diisi. Seed hanya untuk PostgreSQL development lokal.");
}
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

/**
 * Seed database kosong:
 * - Menambah produk katalog yang belum ada (19 produk).
 * - Produk yang SUDAH ADA tidak diubah sama sekali: perubahan admin (harga, nama,
 *   deskripsi, foto, stok habis, tersedia) aman saat seed dijalankan ulang.
 * - Pembaruan katalog satu kali lewat `npm run db:update-catalog` (skrip manual).
 * - Pengaturan bawaan hanya diisi bila belum ada.
 */
async function main() {
    console.log("Mulai seed katalog HWest Florist...");

    const catalog = await seedCatalog(prisma, CATALOG_PRODUCTS);
    for (const name of catalog.created) console.log(`Dibuat: ${name}`);
    console.log(
        `Produk dibuat: ${catalog.created.length}, dilewati (sudah ada, tidak diubah): ${catalog.skipped.length}`
    );

    for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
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
