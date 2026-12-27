import type { Metadata } from "next";
import { Clock, Instagram, MapPin, MessageCircle, Phone } from "lucide-react";
import { getSettings } from "@/lib/settings";
import { MAP_EMBED_URL, MAP_LINK_URL } from "@/lib/constants";

export const metadata: Metadata = {
    title: "Kontak",
    description: "Kontak, alamat, jam buka, dan peta lokasi HWest Florist di Sagulung, Batam.",
};

export default async function ContactPage() {
    const settings = await getSettings();
    const wa = settings.WHATSAPP_NUMBER;
    const waDisplay = `+${wa.replace(/^(\d{2})(\d{3})(\d{4})(\d+)$/, "$1 $2-$3-$4")}`;
    const waHref = `https://wa.me/${wa}?text=${encodeURIComponent("Halo HWest Florist, saya mau bertanya.")}`;

    return (
        <div className="container-page py-8 md:py-12">
            <header className="max-w-2xl">
                <p className="eyebrow">Kontak</p>
                <h1 className="mt-1 text-[32px] font-bold leading-tight md:text-5xl">Hubungi kami</h1>
                <p className="mt-2 text-base text-subtle">
                    Paling cepat lewat WhatsApp. Kami membalas pada jam buka toko.
                </p>
            </header>

            <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.1fr]">
                <div className="space-y-3">
                    <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="surface-card flex min-h-[64px] items-center gap-4 p-4 transition-colors hover:border-ink"
                    >
                        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1FA855]/10 text-[#1FA855]">
                            <MessageCircle className="size-5" />
                        </span>
                        <span>
                            <span className="block text-sm text-subtle">WhatsApp</span>
                            <span className="block text-base font-semibold">{waDisplay}</span>
                        </span>
                    </a>

                    <div className="surface-card flex items-start gap-4 p-4">
                        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
                            <MapPin className="size-5" />
                        </span>
                        <div>
                            <p className="text-sm text-subtle">Alamat</p>
                            <p className="text-base font-semibold">{settings.STORE_ADDRESS}</p>
                            <a
                                href={MAP_LINK_URL}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-1 inline-flex min-h-[36px] items-center gap-1 text-sm font-semibold text-brand hover:underline"
                            >
                                Buka di Google Maps
                            </a>
                        </div>
                    </div>

                    <div className="surface-card flex items-start gap-4 p-4">
                        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
                            <Clock className="size-5" />
                        </span>
                        <div>
                            <p className="text-sm text-subtle">Jam buka</p>
                            <p className="text-base font-semibold">{settings.OPERATING_HOURS}</p>
                        </div>
                    </div>

                    {settings.INSTAGRAM_URL && (
                        <a
                            href={settings.INSTAGRAM_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="surface-card flex min-h-[64px] items-center gap-4 p-4 transition-colors hover:border-ink"
                        >
                            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
                                <Instagram className="size-5" />
                            </span>
                            <span>
                                <span className="block text-sm text-subtle">Instagram</span>
                                <span className="block text-base font-semibold">@hwest_florist</span>
                            </span>
                        </a>
                    )}

                    {settings.TIKTOK_URL && (
                        <a
                            href={settings.TIKTOK_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="surface-card flex min-h-[64px] items-center gap-4 p-4 transition-colors hover:border-ink"
                        >
                            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
                                <Phone className="size-5" />
                            </span>
                            <span>
                                <span className="block text-sm text-subtle">TikTok</span>
                                <span className="block text-base font-semibold">@hwest_florist</span>
                            </span>
                        </a>
                    )}

                    {settings.BUSINESS_EMAIL && (
                        <a
                            href={`mailto:${settings.BUSINESS_EMAIL}`}
                            className="surface-card flex min-h-[64px] items-center gap-4 p-4 transition-colors hover:border-ink"
                        >
                            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
                                <Phone className="size-5" />
                            </span>
                            <span>
                                <span className="block text-sm text-subtle">Email</span>
                                <span className="block text-base font-semibold">{settings.BUSINESS_EMAIL}</span>
                            </span>
                        </a>
                    )}
                </div>

                <div className="overflow-hidden rounded-card border border-line bg-white">
                    <iframe
                        src={MAP_EMBED_URL}
                        title="Peta lokasi HWest Florist"
                        className="h-[360px] w-full lg:h-full lg:min-h-[460px]"
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        allowFullScreen
                    />
                </div>
            </div>
        </div>
    );
}
