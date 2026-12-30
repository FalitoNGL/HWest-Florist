import type { PrismaClient } from "@prisma/client";
import type { CatalogProduct } from "@/prisma/catalog";

type ProductClient = Pick<PrismaClient, "product">;

export type CatalogSyncResult = {
    created: string[];
    skipped: string[];
};

/**
 * Cari produk yang sudah ada: utamakan kunci katalog stabil (`catalogKey`, tidak ikut
 * berubah walau admin mengganti nama), lalu nama persis, lalu nama lama (alias).
 * Dengan begitu produk yang sudah disunting admin tetap dikenali dan tidak diduplikasi.
 */
async function findExisting(client: ProductClient, product: CatalogProduct) {
    const byKey = await client.product.findUnique({
        where: { catalogKey: product.key },
        select: { id: true },
    });
    if (byKey) return byKey;
    const byName = await client.product.findFirst({
        where: { name: product.name },
        select: { id: true },
    });
    if (byName) return byName;
    const aliases = product.aliases ?? [];
    if (aliases.length === 0) return null;
    return client.product.findFirst({
        where: { name: { in: aliases } },
        select: { id: true },
    });
}

function newProductData(product: CatalogProduct) {
    return {
        catalogKey: product.key,
        name: product.name,
        description: product.description,
        type: product.type,
        price: product.price,
        image: product.image,
        stock: product.stock,
        isAvailable: true,
        isSample: true,
        outOfStock: product.outOfStock ?? false,
    };
}

/**
 * Seed: hanya MENAMBAH produk katalog yang belum ada (dicocokkan lewat kunci katalog,
 * nama, atau nama lama/alias). Produk yang sudah ada tidak diubah sama sekali — harga,
 * nama, deskripsi, foto, stok, dan ketersediaan yang disunting admin tetap utuh.
 */
export async function seedCatalog(client: ProductClient, products: CatalogProduct[]): Promise<CatalogSyncResult> {
    const result: CatalogSyncResult = { created: [], skipped: [] };

    for (const product of products) {
        const existing = await findExisting(client, product);
        if (existing) {
            result.skipped.push(product.name);
            continue;
        }
        await client.product.create({ data: newProductData(product) });
        result.created.push(product.name);
    }

    return result;
}

export type CatalogUpdateResult = CatalogSyncResult & {
    updated: string[];
    hidden: number;
};

/**
 * Pembaruan katalog manual (satu kali, dijalankan pemilik lewat `npm run db:update-catalog`):
 * - produk yang sudah ada (kunci katalog, nama, atau alias) diperbarui ke data katalog;
 * - produk katalog yang belum ada ditambahkan;
 * - produk contoh lama (isSample) yang tidak ada di daftar disembunyikan, tidak dihapus.
 * Seed tidak memanggil fungsi ini.
 */
export async function updateCatalog(client: ProductClient, products: CatalogProduct[]): Promise<CatalogUpdateResult> {
    const result: CatalogUpdateResult = { created: [], updated: [], skipped: [], hidden: 0 };
    const keptKeys = new Set(products.map((product) => product.key));

    for (const product of products) {
        const existing = await findExisting(client, product);
        if (existing) {
            await client.product.update({
                where: { id: existing.id },
                data: {
                    catalogKey: product.key,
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
            result.updated.push(product.name);
            continue;
        }
        await client.product.create({ data: newProductData(product) });
        result.created.push(product.name);
    }

    // Produk contoh lama yang tidak ada di daftar katalog: sembunyikan, jangan dihapus.
    const hidden = await client.product.updateMany({
        where: {
            isSample: true,
            isAvailable: true,
            OR: [{ catalogKey: null }, { catalogKey: { notIn: [...keptKeys] } }],
        },
        data: { isAvailable: false },
    });
    result.hidden = hidden.count;

    return result;
}
