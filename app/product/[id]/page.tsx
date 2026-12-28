import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, MessageCircle, Clock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion";
import { BlurImage } from "@/components/ui/blur-image";
import { SmartImage } from "@/components/ui/smart-image";
import { ProductGrid } from "@/components/shop/product-card";
import { getProductById, getPublicProducts } from "@/lib/products";
import { getSettings } from "@/lib/settings";
import { formatRupiah } from "@/lib/format";
import { PRODUCT_TYPE_LABELS } from "@/lib/constants";
import { SAMPLE_FALLBACK_IMAGE } from "@/components/shop/product-card";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
    const { id } = await params;
    const product = await getProductById(id);
    if (!product) return { title: "Produk tidak ditemukan" };
    return {
        title: product.name,
        description: product.description || `${product.name} dari HWest Florist, Sagulung, Batam.`,
    };
}

export default async function ProductPage({ params }: Params) {
    const { id } = await params;
    const [product, allProducts, settings] = await Promise.all([
        getProductById(id),
        getPublicProducts(),
        getSettings(),
    ]);

    if (!product) notFound();

    const related = allProducts.filter((p) => p.id !== product.id && p.type === product.type).slice(0, 4);
    const imageSrc = product.image || SAMPLE_FALLBACK_IMAGE;
    const local = imageSrc.startsWith("/");
    const waHref = `https://wa.me/${settings.WHATSAPP_NUMBER}?text=${encodeURIComponent(
        `Halo HWest Florist, saya mau tanya tentang ${product.name}.`
    )}`;

    return (
        <div className="container-page py-6 md:py-10">
            <Link
                href="/shop"
                className="inline-flex min-h-[44px] items-center gap-1.5 text-base font-medium text-subtle hover:text-ink"
            >
                <ArrowLeft className="size-4" /> Kembali ke katalog
            </Link>

            <div className="mt-4 grid gap-8 lg:grid-cols-2 lg:gap-12">
                <motion.div
                    layoutId={`katalog-foto-${product.id}`}
                    transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
                    className="relative aspect-[4/5] w-full overflow-hidden rounded-card border border-line bg-surface">
                    {local ? (
                        <BlurImage
                            src={imageSrc}
                            alt={product.name}
                            fill
                            priority
                            sizes="(max-width: 1024px) 100vw, 560px"
                            className="object-cover"
                        />
                    ) : (
                        <SmartImage
                            src={imageSrc}
                            alt={product.name}
                            priority
                            sizes="(max-width: 1024px) 100vw, 560px"
                            className="object-cover"
                        />
                    )}
                    {product.isSamplePhoto && <span className="sample-badge absolute left-3 top-3">Foto contoh</span>}
                </motion.div>

                <div>
                    <p className="text-sm font-semibold uppercase tracking-wide text-brand">
                        {PRODUCT_TYPE_LABELS[product.type] ?? product.type}
                    </p>
                    <h1 className="mt-2 text-[32px] font-bold leading-tight md:text-5xl">{product.name}</h1>

                    <p className="mt-4 text-2xl font-bold text-ink">
                        <span className="text-base font-medium text-subtle">Mulai </span>
                        {formatRupiah(product.price)}
                    </p>
                    <p className="mt-1 text-sm text-subtle">
                        Harga contoh untuk development. Harga final dikonfirmasi lewat WhatsApp.
                    </p>

                    {product.description && (
                        <p className="mt-5 whitespace-pre-line text-base text-ink">{product.description}</p>
                    )}

                    {!product.isAvailable && (
                        <p className="mt-4 rounded-btn border border-amber-200 bg-amber-50 px-4 py-3 text-base text-amber-900">
                            Produk ini sedang tidak tersedia. Hubungi kami untuk alternatif lain.
                        </p>
                    )}

                    <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                        <Button asChild size="lg" className="flex-1" disabled={!product.isAvailable}>
                            <Link href={`/order?produk=${product.id}`}>
                                Pesan Sekarang <ArrowRight className="size-5" />
                            </Link>
                        </Button>
                        <Button asChild size="lg" variant="outline" className="flex-1">
                            <a href={waHref} target="_blank" rel="noopener noreferrer">
                                <MessageCircle className="size-5" /> Tanya via WhatsApp
                            </a>
                        </Button>
                    </div>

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
