import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "@/lib/prisma";
import { seedCatalog, updateCatalog } from "@/lib/catalog-sync";
import { CATALOG_PRODUCTS, type CatalogProduct } from "@/prisma/catalog";

const suffix = randomUUID().slice(0, 8);
const products: CatalogProduct[] = [
    {
        key: `tes-a-${suffix}`,
        name: `Tes Katalog A ${suffix}`,
        type: "BOUQUET",
        price: 100000,
        image: "/sementara/bunga-01.jpg",
        stock: 5,
        description: "Deskripsi katalog A",
    },
    {
        key: `tes-b-${suffix}`,
        name: `Tes Katalog B ${suffix}`,
        aliases: [`Tes Katalog B Lama ${suffix}`],
        type: "BOUQUET_GRADUATION",
        price: 85000,
        image: "/sementara/bunga-02.jpg",
        stock: 3,
        description: "Deskripsi katalog B",
    },
];

const keys = products.map((p) => p.key);
// updateCatalog juga menyembunyikan produk contoh yang tidak ada di daftar, jadi
// tes memakai katalog lengkap + produk tes agar produk asli tidak ikut tersembunyi.
const allProducts = [...CATALOG_PRODUCTS, ...products];
let aId = "";

beforeAll(async () => {
    await prisma.product.deleteMany({ where: { OR: [{ catalogKey: { in: keys } }, { name: { contains: suffix } }] } });
});

afterAll(async () => {
    await prisma.product.deleteMany({ where: { OR: [{ catalogKey: { in: keys } }, { name: { contains: suffix } }] } });
    await prisma.$disconnect();
});

describe("seed tidak menimpa perubahan admin", () => {
    it("seed pertama menambah produk katalog yang belum ada", async () => {
        const result = await seedCatalog(prisma, products);
        expect(result.created).toEqual([products[0].name, products[1].name]);
        expect(result.skipped).toEqual([]);

        const saved = await prisma.product.findUniqueOrThrow({ where: { catalogKey: products[0].key } });
        aId = saved.id;
        expect(saved.name).toBe(products[0].name);
        expect(Number(saved.price)).toBe(100000);
        expect(saved.isSample).toBe(true);
        expect(saved.isAvailable).toBe(true);
    });

    it("seed dijalankan ulang tidak mengubah harga, nama, deskripsi, foto, stok, stok habis, tersedia", async () => {
        await prisma.product.update({
            where: { id: aId },
            data: {
                name: `Tes Katalog A Diubah ${suffix}`,
                description: "Deskripsi dari admin",
                price: 175000,
                image: "/sementara/bunga-12.jpg",
                stock: 1,
                outOfStock: true,
                isAvailable: false,
            },
        });

        const result = await seedCatalog(prisma, products);
        expect(result.skipped).toEqual([products[0].name, products[1].name]);
        expect(result.created).toEqual([]);

        // Produk tetap dikenali lewat catalogKey walau namanya diganti admin.
        const after = await prisma.product.findUniqueOrThrow({ where: { id: aId } });
        expect(after.name).toBe(`Tes Katalog A Diubah ${suffix}`);
        expect(after.description).toBe("Deskripsi dari admin");
        expect(Number(after.price)).toBe(175000);
        expect(after.image).toBe("/sementara/bunga-12.jpg");
        expect(after.stock).toBe(1);
        expect(after.outOfStock).toBe(true);
        expect(after.isAvailable).toBe(false);
        expect(after.catalogKey).toBe(products[0].key);

        // Tidak ada baris kedua yang dibuat.
        const count = await prisma.product.count({ where: { catalogKey: products[0].key } });
        expect(count).toBe(1);
    });

    it("seed tidak menyembunyikan atau menghapus produk contoh yang sudah ada", async () => {
        const b = await prisma.product.findUniqueOrThrow({ where: { catalogKey: products[1].key } });
        await prisma.product.update({ where: { id: b.id }, data: { isAvailable: false, outOfStock: true } });
        await seedCatalog(prisma, products);
        const after = await prisma.product.findUniqueOrThrow({ where: { id: b.id } });
        expect(after.isAvailable).toBe(false);
        expect(after.outOfStock).toBe(true);
    });

    it("alias: produk bernama lama tidak dibuat dobel", async () => {
        const legacy = await prisma.product.create({
            data: {
                name: `Tes Katalog B Lama ${suffix}`,
                type: "BOUQUET",
                price: 50000,
                image: "/sementara/bunga-03.jpg",
                stock: 1,
                description: "nama lama",
                isSample: true,
            },
        });
        const result = await seedCatalog(prisma, products);
        expect(result.created).toEqual([]);
        expect(result.skipped).toContain(products[1].name);
        const rows = await prisma.product.findMany({
            where: { OR: [{ name: { contains: suffix } }] },
            select: { id: true },
        });
        expect(rows.some((row) => row.id === legacy.id)).toBe(true);
        const still = await prisma.product.findUniqueOrThrow({ where: { id: legacy.id } });
        expect(still.name).toBe(`Tes Katalog B Lama ${suffix}`);
        expect(Number(still.price)).toBe(50000);
    });
});

describe("pembaruan katalog manual (updateCatalog)", () => {
    it("memperbarui produk yang ada ke data katalog dan mengisi catalogKey", async () => {
        const b = await prisma.product.findUniqueOrThrow({ where: { catalogKey: products[1].key } });
        await prisma.product.update({
            where: { id: b.id },
            data: { name: `Tes Katalog B Lama ${suffix}`, price: 50000, description: "lama" },
        });
        const result = await updateCatalog(prisma, allProducts);
        expect(result.updated).toContain(products[1].name);
        const after = await prisma.product.findUniqueOrThrow({ where: { id: b.id } });
        expect(after.name).toBe(products[1].name);
        expect(Number(after.price)).toBe(85000);
        expect(after.description).toBe("Deskripsi katalog B");
        expect(after.catalogKey).toBe(products[1].key);
    });

    it("menyembunyikan produk contoh lama yang tidak ada di daftar katalog", async () => {
        const orphan = await prisma.product.create({
            data: {
                name: `Tes Katalog Lama Hilang ${suffix}`,
                type: "BOUQUET",
                price: 40000,
                image: "/sementara/bunga-04.jpg",
                stock: 1,
                description: "produk lama",
                isSample: true,
                isAvailable: true,
            },
        });
        const result = await updateCatalog(prisma, allProducts);
        expect(result.hidden).toBeGreaterThan(0);
        const after = await prisma.product.findUniqueOrThrow({ where: { id: orphan.id } });
        expect(after.isAvailable).toBe(false);
        // Tidak dihapus.
        expect(after.id).toBe(orphan.id);
    });
});
