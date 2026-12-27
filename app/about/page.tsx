import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Clock, Flower2, HeartHandshake, MapPin, Truck } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = {
    title: "Tentang Kami",
    description: "Tentang HWest Florist, toko bunga di Sagulung, Batam: layanan papan bunga, buket, dan dekorasi.",
};

const SERVICES = [
    {
        icon: Flower2,
        title: "Papan bunga",
        text: "Papan bunga ucapan untuk pernikahan, duka cita, grand opening, dan ucapan selamat lainnya.",
    },
    {
        icon: HeartHandshake,
        title: "Buket bunga",
        text: "Buket bunga segar, termasuk buket uang dan buket snack sesuai permintaan.",
    },
    {
        icon: Truck,
        title: "Dekorasi & bunga meja",
        text: "Dekorasi bunga untuk acara dan bunga meja untuk ruangan atau meja tamu.",
    },
];

export default async function AboutPage() {
    const settings = await getSettings();

    return (
        <div className="container-page py-8 md:py-12">
            <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
                <div>
                    <p className="eyebrow">Tentang</p>
                    <h1 className="mt-1 text-[32px] font-bold leading-tight md:text-5xl">{settings.STORE_NAME}</h1>
                    <p className="mt-4 text-base text-subtle">
                        {settings.STORE_NAME} adalah toko bunga di Sagulung, Batam. Kami melayani pembuatan papan bunga,
                        buket, dan dekorasi bunga untuk berbagai acara. Setiap pesanan dari website dikonfirmasi langsung
                        lewat WhatsApp sebelum dikerjakan.
                    </p>
                    <div className="mt-6 space-y-3 text-base">
                        <p className="flex gap-3">
                            <MapPin className="mt-1 size-5 shrink-0 text-brand" />
                            <span>{settings.STORE_ADDRESS}</span>
                        </p>
                        <p className="flex gap-3">
                            <Clock className="mt-1 size-5 shrink-0 text-brand" />
                            <span>{settings.OPERATING_HOURS}</span>
                        </p>
                    </div>
                    <div className="mt-7 flex flex-wrap gap-3">
                        <Link
                            href="/shop"
                            className="inline-flex min-h-[44px] items-center rounded-btn bg-brand px-5 font-semibold text-white hover:bg-brand-dark"
                        >
                            Lihat katalog
                        </Link>
                        <Link
                            href="/contact"
                            className="inline-flex min-h-[44px] items-center rounded-btn border border-line bg-white px-5 font-semibold text-ink hover:border-ink"
                        >
                            Kontak & peta
                        </Link>
                    </div>
                </div>

                <Reveal className="relative aspect-[4/3] overflow-hidden rounded-card border border-line bg-surface">
                    <Image
                        src="/sementara/bunga-02.jpg"
                        alt="Foto contoh rangkaian bunga"
                        fill
                        sizes="(max-width: 1024px) 100vw, 560px"
                        className="object-cover"
                    />
                    <span className="sample-badge absolute left-3 top-3">Foto contoh</span>
                </Reveal>
            </div>

            <section className="section">
                <h2 className="text-2xl font-bold md:text-3xl">Layanan</h2>
                <div className="mt-6 grid gap-4 md:grid-cols-3">
                    {SERVICES.map((service, index) => (
                        <Reveal key={service.title} delay={index * 0.06} className="surface-card p-5 md:p-6">
                            <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-brand/10 text-brand">
                                <service.icon className="size-5" />
                            </span>
                            <h3 className="mt-4 text-xl font-bold">{service.title}</h3>
                            <p className="mt-2 text-base text-subtle">{service.text}</p>
                        </Reveal>
                    ))}
                </div>
            </section>
        </div>
    );
}
