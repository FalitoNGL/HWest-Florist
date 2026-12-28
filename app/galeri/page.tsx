import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { BlurImage } from "@/components/ui/blur-image";
import { SmartImage } from "@/components/ui/smart-image";
import { MarqueeGallery } from "@/components/home/marquee-gallery";
import { getPublicProducts } from "@/lib/products";
import { PRODUCT_TYPE_LABELS } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
    title: "Galeri",
    description: "Galeri foto papan bunga, buket, dan dekorasi HWest Florist Sagulung, Batam.",
};

// Variasi rasio agar susunan bertingkat (gaya Pinterest).
const RATIOS = ["aspect-[3/4]", "aspect-square", "aspect-[4/5]", "aspect-[5/6]"];

export default async function GaleriPage() {
    const products = (await getPublicProducts()).filter((p) => Boolean(p.image));

    return (
        <>
        <div className="container-page py-8 md:py-12">
            <header className="max-w-2xl">
                <p className="eyebrow">Galeri</p>
                <h1 className="mt-1 text-[32px] font-bold leading-tight md:text-5xl">Galeri karya</h1>
                <p className="mt-2 text-base text-subtle">
                    Susunan foto produk HWest Florist. Klik “Pesan yang seperti ini” untuk membuka produk terkait.
                </p>
            </header>

            {products.length > 0 ? (
                <>
                    <div className="mt-6 columns-2 gap-3 md:columns-4 md:gap-4">
                        {products.map((product, index) => {
                            const src = product.image as string;
                            const local = src.startsWith("/");
                            return (
                                <Reveal
                                    key={product.id}
                                    className="mb-3 break-inside-avoid md:mb-4"
                                    delay={(index % 4) * 0.05}
                                    clip
                                >
                                    <Link
                                        href={`/product/${product.id}`}
                                        className="photo-zoom group relative block overflow-hidden rounded-card border border-line bg-surface"
                                        aria-label={product.name}
                                    >
                                        <div className={`relative ${RATIOS[index % RATIOS.length]}`}>
                                            {local ? (
                                                <BlurImage
                                                    src={src}
                                                    alt={product.name}
                                                    fill
                                                    sizes="(max-width: 768px) 50vw, 25vw"
                                                    className="photo-zoom-target object-cover"
                                                />
                                            ) : (
                                                <SmartImage
                                                    src={src}
                                                    alt={product.name}
                                                    sizes="(max-width: 768px) 50vw, 25vw"
                                                    className="photo-zoom-target object-cover"
                                                />
                                            )}
                                            {product.isSamplePhoto && (
                                                <span className="sample-badge absolute left-2 top-2">Foto contoh</span>
                                            )}
                                        </div>
                                        <div className="absolute inset-x-0 bottom-0 hidden bg-gradient-to-t from-black/75 via-black/30 to-transparent p-3 pt-10 opacity-0 transition-opacity duration-200 md:block md:group-hover:opacity-100 md:group-focus-visible:opacity-100">
                                            <p className="text-sm font-semibold leading-snug text-white">
                                                {product.name}
                                            </p>
                                            <p className="mt-0.5 text-sm text-white/80">
                                                {PRODUCT_TYPE_LABELS[product.type] ?? product.type}
                                            </p>
                                            <span className="mt-2 inline-flex items-center gap-1 rounded-chip bg-white px-3 py-1.5 text-sm font-bold text-ink">
                                                Pesan yang seperti ini <ArrowRight className="size-3.5" />
                                            </span>
                                        </div>
                                        <div className="p-3 md:hidden">
                                            <p className="line-clamp-2 text-sm font-semibold leading-snug text-ink">
                                                {product.name}
                                            </p>
                                            {/* HP: foto bersih, nama di bawah foto, tombol diganti tautan kecil */}
                                            <span className="mt-2 inline-flex text-sm font-semibold text-brand underline underline-offset-2">
                                                Pesan seperti ini
                                            </span>
                                        </div>
                                    </Link>
                                </Reveal>
                            );
                        })}
                    </div>
                </>
            ) : (
                <div className="mt-8 rounded-card border-2 border-dashed border-line bg-surface p-10 text-center">
                    <p className="text-base font-semibold text-ink">Galeri belum berisi foto</p>
                    <p className="mt-1 text-base text-subtle">
                        Foto karya HWest Florist belum diunggah. Sementara ini, lihat katalog produk kami.
                    </p>
                    <Link
                        href="/shop"
                        className="mt-4 inline-flex min-h-[44px] items-center rounded-btn bg-brand px-5 font-semibold text-white hover:bg-brand-dark"
                    >
                        Buka katalog
                    </Link>
                </div>
            )}

            <p className="mt-8 text-sm text-subtle">
                Foto bertanda “Foto contoh” adalah foto sementara untuk development, bukan karya HWest Florist.
            </p>
        </div>

        <div className="mt-6">
            <MarqueeGallery />
        </div>
        </>
    );
}
