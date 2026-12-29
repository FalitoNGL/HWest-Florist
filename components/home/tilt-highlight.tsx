"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/social";
import { TiltCard } from "@/components/ui/tilt-card";

/** Kartu miring + holo untuk ajakan pesan custom; tanpa foto agar tidak mengulang foto beranda. */
export function TiltHighlight({ waPhone }: { waPhone: string }) {
    const waHref = `https://wa.me/${waPhone}?text=${encodeURIComponent(
        "Halo HWest Florist, saya mau pesan bunga custom."
    )}`;

    return (
        <TiltCard className="group relative">
            <div
                className="relative overflow-hidden rounded-card border border-line shadow-lift"
                style={{ background: "linear-gradient(140deg, #1B1A1A 0%, #1B1A1A 45%, #4A1B26 100%)" }}
            >
                <div className="relative flex min-h-[280px] flex-col justify-end p-6 sm:min-h-[320px] sm:p-8">
                    <p className="text-sm font-semibold uppercase tracking-[0.16em] text-white/75">
                        Pesan custom
                    </p>
                    <h3 className="mt-2 font-display text-[30px] font-medium leading-tight text-white sm:text-[36px]">
                        Punya tema atau budget sendiri?
                    </h3>
                    <p className="mt-3 max-w-md text-base text-white/85">
                        Tulis tema, budget, dan kebutuhan acara. Kami bantu sesuaikan rangkaiannya lewat WhatsApp.
                    </p>
                    <div className="mt-6 flex flex-wrap gap-3">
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
                            className="inline-flex min-h-[44px] items-center gap-2 rounded-btn bg-wa px-5 text-base font-semibold text-white transition-colors hover:bg-wa-dark"
                        >
                            <WhatsAppIcon className="size-5" /> Tanya dulu
                        </a>
                    </div>
                </div>
            </div>
        </TiltCard>
    );
}
