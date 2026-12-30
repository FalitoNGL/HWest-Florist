import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { CATALOG_PRODUCTS } from "./catalog";
import { updateCatalog } from "@/lib/catalog-sync";

/**
 * Pembaruan katalog SATU KALI, dijalankan manual oleh pemilik:
 *   npm run db:update-catalog
 *
 * - Produk yang sudah ada (dicocokkan lewat nama/alias) diperbarui ke data katalog.
 * - Produk katalog yang belum ada ditambahkan.
 * - Produk contoh lama (isSample) yang tidak ada di daftar disembunyikan, tidak dihapus.
 * Seed biasa (`npm run db:seed`) TIDAK memanggil ini agar perubahan admin aman.
 */
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
    throw new Error("DATABASE_URL belum diisi. Skrip ini hanya untuk PostgreSQL development lokal.");
}
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log("Mulai pembaruan katalog (manual)...");
    const result = await updateCatalog(prisma, CATALOG_PRODUCTS);
    for (const name of result.updated) console.log(`Diperbarui: ${name}`);
    for (const name of result.created) console.log(`Dibuat: ${name}`);
    console.log(
        `Diperbarui: ${result.updated.length}, dibuat: ${result.created.length}, disembunyikan (produk contoh lama): ${result.hidden}`
    );
    console.log("Pembaruan katalog selesai.");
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
