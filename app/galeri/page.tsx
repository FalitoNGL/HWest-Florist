import type { Metadata } from "next";
import Link from "next/link";
import { MarqueeGallery } from "@/components/home/marquee-gallery";
import { GaleriClient } from "@/components/galeri/galeri-client";
import { getPublicProducts } from "@/lib/products";
import { getKarya, KARYA_KATEGORI } from "@/lib/karya";
import { PRODUCT_TYPE_LABELS } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
    title: "Galeri",
    description: "Galeri foto papan bunga, buket, dan dekorasi HWest Florist Sagulung, Batam.",
};

export default async function GaleriPage() {
    const karya = getKarya();
    const isSample = karya.length === 0;
    const products = (await getPublicProducts()).filter((p) => Boolean(p.image));

    // Selama public/karya/ kosong: pakai foto produk berlabel "Foto contoh" (bukan testimoni).
    const items = isSample
        ? products.map((product) => ({
              file: product.image as string,
              src: product.image as string,
              kategori: (PRODUCT_TYPE_LABELS[product.type] ?? product.type) as string,
              keterangan: product.name,
              isSample: true,
              productId: product.id,
          }))
        : karya.map((entry) => ({ ...entry, isSample: false }));

    const categories = isSample
        ? Array.from(new Set(items.map((item) => item.kategori)))
        : KARYA_KATEGORI.filter((name) => karya.some((entry) => entry.kategori === name));

    return (
        <>
            <div className="container-page py-8 md:py-12">
                <header className="max-w-2xl">
                    <h1 className="text-[32px] font-bold leading-tight md:text-5xl">Galeri karya</h1>
                    <p className="mt-2 text-base text-subtle">
                        {isSample
                            ? "Foto karya HWest Florist belum diunggah. Sementara ini, foto contoh di bawah ini adalah foto produk."
                            : "Kumpulan karya HWest Florist. Klik foto untuk melihat lebih besar."}
                    </p>
                </header>

                {isSample && (
                    <p className="mt-4 rounded-card border border-amber-200 bg-amber-50 px-4 py-3 text-base text-amber-900">
                        Semua foto di halaman ini berlabel <strong>Foto contoh</strong> — bukan karya
                        HWest Florist dan bukan testimoni pelanggan.
                    </p>
                )}

                <div className="mt-6">
                    <GaleriClient items={items} categories={categories} isSample={isSample} />
                </div>

                {isSample && (
                    <div className="mt-8 flex flex-wrap gap-3">
                        <Link
                            href="/shop"
                            className="inline-flex min-h-[44px] items-center rounded-btn bg-brand px-5 font-semibold text-white hover:bg-brand-dark"
                        >
                            Buka katalog
                        </Link>
                    </div>
                )}
            </div>

            <div className="mt-6">
                <MarqueeGallery />
            </div>
        </>
    );
}
