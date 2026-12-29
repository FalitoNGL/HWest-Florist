import Link from "next/link";
import { ArrowRight, Clock, MapPin, MessageCircle } from "lucide-react";
import { HomeHero } from "@/components/home/home-hero";
import { UntukAcara } from "@/components/home/untuk-acara";
import { KategoriPanel } from "@/components/home/kategori-panel";
import { TiltHighlight } from "@/components/home/tilt-highlight";
import { ProductCard, SAMPLE_FALLBACK_IMAGE } from "@/components/shop/product-card";
import { Reveal } from "@/components/ui/reveal";
import { getPublicProducts } from "@/lib/products";
import { getSettings } from "@/lib/settings";
import { MAP_EMBED_URL, MAP_LINK_URL } from "@/lib/constants";
import { ACARA, HERO_PHOTO, PANELS } from "@/lib/home-content";

export const dynamic = "force-dynamic";

const LANGKAH = [
    {
        nomor: "01",
        title: "Pilih produk",
        text: "Buka katalog, pilih jenis bunga yang paling mendekati keinginan Anda.",
    },
    {
        nomor: "02",
        title: "Isi form pesanan",
        text: "Tulis data pemesan, penerima, jadwal kirim, dan ucapan. Anda langsung dapat kode pesanan.",
    },
    {
        nomor: "03",
        title: "Konfirmasi lewat WhatsApp",
        text: "Kirim pesan berisi kode pesanan lewat WhatsApp. Kami kabari ketersediaan dan harga akhir.",
    },
];

export default async function HomePage() {
    const [products, settings] = await Promise.all([getPublicProducts(), getSettings()]);

    // Foto yang sudah tampil di hero, acara, atau panel tidak diulang di produk pilihan.
    const fotoDipakai = new Set<string>([HERO_PHOTO, ...ACARA.map((a) => a.photo), ...PANELS.map((p) => p.photo)]);
    const belumDipakai = products.filter((product) => !fotoDipakai.has(product.image || SAMPLE_FALLBACK_IMAGE));
    const featured = [...belumDipakai, ...products.filter((p) => !belumDipakai.includes(p))].slice(0, 4);

    const waDisplay = `+${settings.WHATSAPP_NUMBER.replace(/^(\d{2})(\d{3})(\d{4})(\d+)$/, "$1 $2-$3-$4")}`;
    const waHref = `https://wa.me/${settings.WHATSAPP_NUMBER}?text=${encodeURIComponent(
        "Halo HWest Florist, saya mau tanya tentang produk bunga."
    )}`;

    return (
        <>
            <HomeHero waPhone={settings.WHATSAPP_NUMBER} />

            <UntukAcara />

            <KategoriPanel panels={PANELS} />

            {/* Produk pilihan: empat kartu, kartu pertama lebih besar */}
            <section className="container-page section pt-0">
                <Reveal>
                    <div className="flex items-end justify-between gap-4">
                        <h2 className="font-display text-3xl font-medium text-ink md:text-4xl">Produk pilihan</h2>
                        <Link
                            href="/shop"
                            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 text-base font-semibold text-brand hover:text-brand-dark"
                        >
                            Semua produk <ArrowRight className="size-4" />
                        </Link>
                    </div>
                </Reveal>

                {featured.length > 0 ? (
                    <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 md:flex md:h-[380px] md:items-stretch">
                        {featured.map((product, index) => (
                            <div
                                key={product.id}
                                className={`${index === 0 ? "col-span-2 md:flex-[1.7]" : "col-span-1 md:flex-1"} flex h-full min-w-0 flex-col max-md:h-auto`}
                            >
                                <ProductCard
                                    product={product}
                                    index={index}
                                    ratio={
                                        index === 0
                                            ? "aspect-[16/11] md:aspect-auto md:flex-1 md:min-h-0"
                                            : "aspect-[4/5] md:aspect-auto md:flex-1 md:min-h-0"
                                    }
                                />
                            </div>
                        ))}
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
                    Foto bertanda “Foto contoh” adalah foto sementara. Harga adalah harga contoh dan belum final;
                    harga akhir dikonfirmasi toko lewat WhatsApp.
                </p>
            </section>

            {/* Cara pesan: tiga langkah + kartu miring */}
            <section className="container-page section pt-0">
                <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
                    <div>
                        <Reveal>
                            <h2 className="font-display text-3xl font-medium text-ink md:text-4xl">Cara pesan</h2>
                        </Reveal>
                        <ol className="mt-6 space-y-5">
                            {LANGKAH.map((langkah, index) => (
                                <Reveal key={langkah.nomor} delay={index * 0.06}>
                                    <li className="flex gap-4 border-b border-line pb-5 last:border-b-0 last:pb-0">
                                        <span className="font-display text-3xl leading-none text-brand">{langkah.nomor}</span>
                                        <div>
                                            <h3 className="text-base font-bold text-ink">{langkah.title}</h3>
                                            <p className="mt-0.5 text-base text-subtle">{langkah.text}</p>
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
                    <Reveal delay={0.08}>
                        <TiltHighlight waPhone={settings.WHATSAPP_NUMBER} />
                    </Reveal>
                </div>
            </section>

            {/* Lokasi, jam buka, WhatsApp */}
            <section className="border-t border-line bg-surface">
                <div className="container-page section grid gap-8 lg:grid-cols-2 lg:items-center">
                    <Reveal>
                        <div className="rule-gold mb-5" aria-hidden="true" />
                        <h2 className="font-display text-3xl font-medium text-ink md:text-4xl">Kunjungi toko kami</h2>
                        <div className="mt-6 space-y-4 text-base">
                            <p className="flex gap-3">
                                <MapPin className="mt-1 size-5 shrink-0 text-brand" />
                                <span>{settings.STORE_ADDRESS}</span>
                            </p>
                            <p className="flex gap-3">
                                <Clock className="mt-1 size-5 shrink-0 text-brand" />
                                <span>{settings.OPERATING_HOURS}</span>
                            </p>
                            <p className="flex gap-3">
                                <MessageCircle className="mt-1 size-5 shrink-0 text-brand" />
                                <a href={waHref} target="_blank" rel="noopener noreferrer" className="font-semibold text-ink hover:text-brand">
                                    {waDisplay}
                                </a>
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
