import Link from "next/link";
import { Plus } from "lucide-react";
import { ProductTable } from "@/components/admin/product-table";
import { getAllProducts } from "@/lib/products";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
    const products = await getAllProducts();

    return (
        <div>
            <header className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <p className="eyebrow">Produk</p>
                    <h1 className="mt-1 text-[28px] font-bold md:text-3xl">Kelola produk</h1>
                    <p className="mt-1 text-base text-subtle">
                        Tambah, ubah, duplikat, atau hapus produk. Harga yang diisi adalah harga mulai.
                    </p>
                </div>
                <Link
                    href="/admin/products/new"
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-btn bg-brand px-5 text-base font-semibold text-white hover:bg-brand-dark"
                >
                    <Plus className="size-5" /> Tambah produk
                </Link>
            </header>
            <div className="mt-6">
                <ProductTable products={products} />
            </div>
        </div>
    );
}
