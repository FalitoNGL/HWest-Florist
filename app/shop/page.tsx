import type { Metadata } from "next";
import { ShopClient } from "@/components/shop/shop-client";
import { getPublicProducts } from "@/lib/products";
import { PRODUCT_TYPE_LABELS, PRODUCT_TYPES } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
    title: "Katalog Bunga",
    description:
        "Daftar papan bunga, buket, dan dekorasi bunga HWest Florist di Sagulung, Batam. Harga mulai dari, konfirmasi lewat WhatsApp.",
};

export default async function ShopPage({
    searchParams,
}: {
    searchParams: Promise<{ kategori?: string }>;
}) {
    const [products, params] = await Promise.all([getPublicProducts(), searchParams]);
    const requested = params.kategori ?? "";
    const initialCategory = (PRODUCT_TYPES as readonly string[]).includes(requested) ? requested : "";

    return (
        <div className="container-page py-8 md:py-12">
            <header className="max-w-2xl">
                <p className="eyebrow">Katalog</p>
                <h1 className="mt-1 text-[32px] font-bold leading-tight md:text-5xl">Belanja bunga</h1>
                <p className="mt-2 text-base text-subtle">
                    {initialCategory
                        ? `Menampilkan kategori ${PRODUCT_TYPE_LABELS[initialCategory as keyof typeof PRODUCT_TYPE_LABELS]}.`
                        : "Pilih kategori dan produk yang cocok. Semua kartu bisa diklik untuk melihat detail."}
                </p>
            </header>

            <div className="mt-6">
                {products.length > 0 ? (
                    <ShopClient products={products} initialCategory={initialCategory} />
                ) : (
                    <div className="rounded-card border-2 border-dashed border-line bg-surface p-10 text-center">
                        <p className="text-base font-semibold text-ink">Belum ada produk tersedia</p>
                        <p className="mt-1 text-base text-subtle">
                            Data produk belum diisi. Silakan hubungi kami lewat WhatsApp untuk pemesanan.
                        </p>
                    </div>
                )}
            </div>

            <p className="mt-8 text-sm text-subtle">
                Foto bertanda “Foto contoh” adalah foto sementara untuk development, bukan karya HWest Florist.
                Harga bertanda contoh belum final.
            </p>
        </div>
    );
}
