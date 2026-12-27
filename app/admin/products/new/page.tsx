import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProductForm } from "@/components/admin/product-form";

export default function NewProductPage() {
    return (
        <div>
            <Link
                href="/admin/products"
                className="inline-flex min-h-[44px] items-center gap-1.5 text-base font-medium text-subtle hover:text-ink"
            >
                <ArrowLeft className="size-4" /> Kembali ke produk
            </Link>
            <header className="mt-2">
                <p className="eyebrow">Produk</p>
                <h1 className="mt-1 text-[28px] font-bold md:text-3xl">Tambah produk</h1>
            </header>
            <div className="mt-6">
                <ProductForm />
            </div>
        </div>
    );
}
