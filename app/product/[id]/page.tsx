import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, ShieldCheck } from "lucide-react";
import { ProductGrid } from "@/components/shop/product-card";
import { ProductOptions } from "@/components/shop/product-options";
import { ProductPhoto } from "@/components/shop/product-photo";
import { getProductById, getPublicProducts } from "@/lib/products";
import { getSettings } from "@/lib/settings";
import { PRODUCT_TYPE_LABELS } from "@/lib/constants";
import { SAMPLE_FALLBACK_IMAGE } from "@/components/shop/product-card";

export const dynamic = "force-dynamic";

type Params = {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ jenis?: string; ukuran?: string }>;
};

export async function generateMetadata({ params }: Params): Promise<Metadata> {
    const { id } = await params;
    const product = await getProductById(id);
    if (!product) return { title: "Produk tidak ditemukan" };
    return {
        title: product.name,
        description: product.description || `${product.name} dari HWest Florist, Sagulung, Batam.`,
    };
}

export default async function ProductPage({ params, searchParams }: Params) {
    const { id } = await params;
    const [product, allProducts, settings, query] = await Promise.all([
        getProductById(id),
        getPublicProducts(),
        getSettings(),
        searchParams,
    ]);

    if (!product) notFound();

    const related = allProducts.filter((p) => p.id !== product.id && p.type === product.type).slice(0, 4);
    const imageSrc = product.image || SAMPLE_FALLBACK_IMAGE;
    return (
        <div className="container-page py-6 md:py-10">
            <Link
                href="/shop"
                className="inline-flex min-h-[44px] items-center gap-1.5 text-base font-medium text-subtle hover:text-ink"
            >
                <ArrowLeft className="size-4" /> Kembali ke katalog
            </Link>

            <div className="mt-4 grid gap-8 md:grid-cols-2 md:gap-8 lg:gap-12">
                <ProductPhoto
                    productId={product.id}
                    imageSrc={imageSrc}
                    alt={product.name}
                    isSamplePhoto={product.isSamplePhoto}
                />

                <div>
                    <p className="text-sm font-semibold uppercase tracking-wide text-brand">
                        {PRODUCT_TYPE_LABELS[product.type] ?? product.type}
                    </p>
                    <h1 className="mt-2 text-[32px] font-bold leading-tight md:text-5xl">{product.name}</h1>

                    <ProductOptions
                        product={product}
                        waPhone={settings.WHATSAPP_NUMBER}
                        initialJenis={query.jenis ?? ""}
                        initialUkuran={query.ukuran ?? ""}
                    />

                    {product.description && (
                        <p className="mt-5 whitespace-pre-line text-base text-ink">{product.description}</p>
                    )}

                    {!product.isAvailable && (
                        <p className="mt-4 rounded-btn border border-amber-200 bg-amber-50 px-4 py-3 text-base text-amber-900">
                            Produk ini sedang tidak tersedia. Hubungi kami untuk alternatif lain.
                        </p>
                    )}

                    <ul className="mt-8 space-y-3 border-t border-line pt-6 text-base text-subtle">
                        <li className="flex gap-3">
                            <Clock className="mt-0.5 size-5 shrink-0 text-brand" />
                            <span>
                                Jadwal kirim dipilih sendiri saat mengisi form. Jam toko {settings.OPERATING_HOURS}.
                            </span>
                        </li>
                        <li className="flex gap-3">
                            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-brand" />
                            <span>
                                Setelah form dikirim, Anda mendapat kode pesanan untuk melacak status dan foto
                                bukti kirim di halaman Lacak Pesanan.
                            </span>
                        </li>
                    </ul>
                </div>
            </div>

            {related.length > 0 && (
                <section className="mt-14">
                    <h2 className="text-2xl font-bold">Produk sejenis</h2>
                    <div className="mt-5">
                        <ProductGrid products={related} />
                    </div>
                </section>
            )}
        </div>
    );
}
