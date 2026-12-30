import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProductForm } from "@/components/admin/product-form";
import { isUploadConfigured } from "@/lib/uploads";

export const dynamic = "force-dynamic";

export default function NewProductPage() {
    const uploadEnabled = isUploadConfigured();

    return (
        <div>
            <Link
                href="/admin/products"
                className="inline-flex min-h-[44px] items-center gap-1.5 text-base font-medium text-subtle hover:text-ink"
            >
                <ArrowLeft className="size-4" /> Kembali ke produk
            </Link>
            <header className="mt-2">
                <h1 className="text-[28px] font-bold md:text-3xl">Tambah produk</h1>
            </header>
            <div className="mt-6">
                <ProductForm uploadEnabled={uploadEnabled} />
            </div>
        </div>
    );
}
