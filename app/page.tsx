import Link from "next/link";
import { ArrowRight, Clock, MapPin, MessageCircle, PackageSearch, Send } from "lucide-react";
import { HomeHero } from "@/components/home/home-hero";
import { MarqueeGallery } from "@/components/home/marquee-gallery";
import { TiltHighlight } from "@/components/home/tilt-highlight";
import { ProductGrid } from "@/components/shop/product-card";
import { Reveal } from "@/components/ui/reveal";
import { getPublicProducts } from "@/lib/products";
import { getSettings } from "@/lib/settings";
import { PRODUCT_TYPES, PRODUCT_TYPE_LABELS, MAP_EMBED_URL, MAP_LINK_URL } from "@/lib/constants";

export const dynamic = "force-dynamic";

const STEPS = [
    {
        icon: PackageSearch,
        title: "1. Pilih produk",
        text: "Lihat katalog atau galeri, pilih yang paling mendekati keinginan Anda.",
    },
    {
        icon: Send,
        title: "2. Isi form pesanan",
        text: "Tulis data pemesan, penerima, jadwal kirim, dan ucapan. Data langsung tersimpan dan Anda dapat kode pesanan.",
    },
    {
        icon: MessageCircle,
        title: "3. Lanjut ke WhatsApp",
        text: "Klik tombol WhatsApp yang muncul. Pesan sudah terisi lengkap dengan kode pesanan, tinggal kirim.",
    },
    {
        icon: PackageSearch,
        title: "4. Lacak pesanan",
        text: "Pantau status dan lihat foto bukti kirim lewat halaman Lacak Pesanan dengan kode Anda.",
    },
];

export default async function HomePage() {
    const [products, settings] = await Promise.all([getPublicProducts(), getSettings()]);
    const featured = products.slice(0, 8);
    const availableTypes = PRODUCT_TYPES.filter((type) => products.some((p) => p.type === type));

    return (
        <>
            <HomeHero waPhone={settings.WHATSAPP_NUMBER} />

            {/* Kategori */}
            <section className="container-page pt-10 md:pt-14">
                <Reveal className="flex items-end justify-between gap-4">
                    <div>
                        <p className="eyebrow">Kategori</p>
                        <h2 className="mt-1 text-2xl font-bold md:text-3xl">Mau cari bunga apa?</h2>
                    </div>
                    <Link
                        href="/shop"
                        className="hidden min-h-[44px] items-center gap-1.5 text-base font-semibold text-brand hover:text-brand-dark sm:inline-flex"
                    >
                        Semua produk <ArrowRight className="size-4" />
                    </Link>
                </Reveal>

                <div className="no-scrollbar -mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
                    {(availableTypes.length ? availableTypes : PRODUCT_TYPES).map((type) => (
                        <Link key={type} href={`/shop?kategori=${type}`} className="chip shrink-0">
                            {PRODUCT_TYPE_LABELS[type]}
                        </Link>
                    ))}
                </div>
            </section>

            {/* Produk pilihan */}
            <section className="container-page section">
                <Reveal>
                    <div className="flex items-end justify-between gap-4">
                        <div>
                            <p className="eyebrow">Katalog</p>
                            <h2 className="mt-1 text-2xl font-bold md:text-3xl">Produk pilihan</h2>
                        </div>
                        <Link
                            href="/shop"
                            className="inline-flex min-h-[44px] items-center gap-1.5 text-base font-semibold text-brand hover:text-brand-dark"
                        >
                            Lihat semua <ArrowRight className="size-4" />
                        </Link>
                    </div>
                </Reveal>

                {featured.length > 0 ? (
                    <div className="mt-6">
                        <ProductGrid products={featured} />
                    </div>
                ) : (
                    <div className="mt-6 rounded-card border-2 border-dashed border-line bg-surface p-8 text-center">
                        <p className="text-base font-semibold text-ink">Produk belum tersedia</p>
                        <p className="mt-1 text-base text-subtle">
                            Data produk belum diisi. Hubungi kami lewat WhatsApp untuk pemesanan.
                        </p>
                    </div>
                )}

                <p className="mt-4 text-sm text-subtle">
                    Harga adalah harga contoh untuk development dan belum final; konfirmasi harga lewat WhatsApp.
                </p>
            </section>

            <MarqueeGallery />

            {/* Tilt + cara pesan */}
            <section className="container-page section">
                <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
                    <Reveal>
                        <TiltHighlight waPhone={settings.WHATSAPP_NUMBER} />
                    </Reveal>
                    <div>
                        <Reveal>
                            <p className="eyebrow">Cara pesan</p>
                            <h2 className="mt-1 text-2xl font-bold md:text-3xl">Empat langkah, selesai</h2>
                        </Reveal>
                        <ol className="mt-6 space-y-5">
                            {STEPS.map((step, index) => (
                                <Reveal key={step.title} delay={index * 0.06}>
                                    <li className="flex gap-4">
                                        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
                                            <step.icon className="size-5" />
                                        </span>
                                        <div>
                                            <h3 className="text-base font-bold text-ink">{step.title}</h3>
                                            <p className="mt-0.5 text-base text-subtle">{step.text}</p>
                                        </div>
                                    </li>
                                </Reveal>
                            ))}
                        </ol>
                        <Reveal delay={0.2}>
                            <Link
                                href="/order"
                                className="mt-7 inline-flex min-h-[48px] items-center gap-2 rounded-btn bg-brand px-6 text-base font-semibold text-white transition-colors hover:bg-brand-dark"
                            >
                                Mulai pesan sekarang <ArrowRight className="size-5" />
                            </Link>
                        </Reveal>
                    </div>
                </div>
            </section>

            {/* Lokasi & jam buka */}
            <section className="border-t border-line bg-surface">
                <div className="container-page section grid gap-8 lg:grid-cols-2 lg:items-center">
                    <Reveal>
                        <p className="eyebrow">Lokasi</p>
                        <h2 className="mt-1 text-2xl font-bold md:text-3xl">Kunjungi toko kami</h2>
                        <div className="mt-6 space-y-4 text-base">
                            <p className="flex gap-3">
                                <MapPin className="mt-1 size-5 shrink-0 text-brand" />
                                <span>{settings.STORE_ADDRESS}</span>
                            </p>
                            <p className="flex gap-3">
                                <Clock className="mt-1 size-5 shrink-0 text-brand" />
                                <span>{settings.OPERATING_HOURS}</span>
                            </p>
                        </div>
                        <a
                            href={MAP_LINK_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-6 inline-flex min-h-[44px] items-center gap-2 font-semibold text-brand hover:text-brand-dark"
                        >
                            Buka di Google Maps <ArrowRight className="size-4" />
                        </a>
                    </Reveal>
                    <Reveal delay={0.08}>
                        <div className="overflow-hidden rounded-card border border-line bg-white">
                            <iframe
                                src={MAP_EMBED_URL}
                                title="Peta lokasi HWest Florist"
                                className="h-[300px] w-full md:h-[340px]"
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                allowFullScreen
                            />
                        </div>
                    </Reveal>
                </div>
            </section>
        </>
    );
}
