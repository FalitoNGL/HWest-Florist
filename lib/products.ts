import type { Product } from "@prisma/client";
import { prisma } from "./prisma";
import { productTypeRank, type ProductTypeValue } from "./constants";
import type { PublicProduct } from "./types";

/** Foto contoh (Unsplash/placeholder) wajib diberi label di tampilan. */
export function isSamplePhotoUrl(url: string | null | undefined): boolean {
    if (!url) return false;
    return (
        url.includes("/sementara/") ||
        url.includes("images.unsplash.com") ||
        url.includes("placehold.co")
    );
}

export function serializeProduct(product: Product): PublicProduct {
    return {
        id: product.id,
        name: product.name,
        description: product.description,
        price: Number(product.price),
        image: product.image,
        type: product.type as ProductTypeValue,
        isAvailable: product.isAvailable,
        stock: product.stock,
        outOfStock: product.outOfStock,
        createdAt: product.createdAt.toISOString(),
        isSamplePhoto: isSamplePhotoUrl(product.image),
    };
}

/** Urutan default: papan bunga dulu, lalu buket, lalu lainnya. */
function sortByCategory(rows: PublicProduct[]): PublicProduct[] {
    return [...rows].sort((a, b) => productTypeRank(a.type) - productTypeRank(b.type));
}

export async function getPublicProducts(): Promise<PublicProduct[]> {
    const rows = await prisma.product.findMany({
        where: { isAvailable: true },
        orderBy: [{ createdAt: "desc" }, { name: "asc" }],
    });
    return sortByCategory(rows.map(serializeProduct));
}

export async function getAllProducts(): Promise<PublicProduct[]> {
    const rows = await prisma.product.findMany({
        orderBy: [{ createdAt: "desc" }, { name: "asc" }],
    });
    return rows.map(serializeProduct);
}

export async function getProductById(id: string): Promise<PublicProduct | null> {
    try {
        const product = await prisma.product.findUnique({ where: { id } });
        return product ? serializeProduct(product) : null;
    } catch (error) {
        console.error("Gagal membaca produk:", error);
        return null;
    }
}
