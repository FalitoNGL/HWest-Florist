"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TiltCard } from "@/components/ui/tilt-card";

/** Kartu miring + holo untuk ajakan pesan custom (respons mouse dan sentuhan). */
export function TiltHighlight({ waPhone }: { waPhone: string }) {
    const waHref = `https://wa.me/${waPhone}?text=${encodeURIComponent(
        "Halo HWest Florist, saya mau pesan bunga custom."
    )}`;

    return (
        <TiltCard className="group relative">
            <div className="relative overflow-hidden rounded-card border border-line bg-ink shadow-lift">
                <div
                    className="absolute inset-0 bg-cover bg-center opacity-45"
                    style={{ backgroundImage: "url('/sementara/bunga-07.jpg')" }}
                />
                <div className="relative flex min-h-[260px] flex-col justify-end p-6 text-white sm:min-h-[300px] sm:p-8">
                    <span className="sample-badge absolute right-4 top-4">Foto contoh</span>
                    <p className="text-sm font-semibold uppercase tracking-[0.16em] text-white/85">Pesan custom</p>
                    <h3 className="mt-2 font-display text-2xl font-semibold text-white sm:text-3xl">
                        Punya tema atau budget sendiri?
                    </h3>
                    <p className="mt-2 max-w-md text-base text-white/90">
                        Tulis tema, budget, dan kebutuhan acara. Kami bantu sesuaikan rangkaiannya lewat WhatsApp.
                    </p>
                    <div className="mt-5 flex flex-wrap gap-3">
                        <Link
                            href="/order?kategori=CUSTOM"
                            className="inline-flex min-h-[44px] items-center gap-2 rounded-btn bg-brand px-5 text-base font-semibold text-white transition-colors hover:bg-brand-dark"
                        >
                            Pesan custom <ArrowRight className="size-5" />
                        </Link>
                        <a
                            href={waHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[44px] items-center rounded-btn border border-white/60 px-5 text-base font-semibold text-white transition-colors hover:bg-white/10"
                        >
                            Tanya dulu
                        </a>
                    </div>
                </div>
            </div>
        </TiltCard>
    );
}
