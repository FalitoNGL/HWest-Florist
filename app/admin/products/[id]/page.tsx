import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ProductForm } from "@/components/admin/product-form";
import { getProductById } from "@/lib/products";

export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const product = await getProductById(id);
    if (!product) notFound();
    const uploadEnabled = Boolean(process.env.UPLOADTHING_TOKEN?.trim());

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
                <h1 className="mt-1 text-[28px] font-bold md:text-3xl">Ubah produk</h1>
                <p className="mt-1 text-base text-subtle">{product.name}</p>
            </header>
            <div className="mt-6">
                <ProductForm initial={product} uploadEnabled={uploadEnabled} />
            </div>
        </div>
    );
}
