import type { Metadata } from "next";
import { TrackClient } from "@/components/track/track-client";

export const metadata: Metadata = {
    title: "Lacak Pesanan",
    description: "Lacak status pesanan HWest Florist dengan kode pesanan dan lihat foto bukti kirim.",
};

export default async function TrackPage({
    searchParams,
}: {
    searchParams: Promise<{ kode?: string }>;
}) {
    const params = await searchParams;

    return (
        <div className="container-page py-8 md:py-12">
            <header className="mx-auto max-w-2xl">
                <p className="eyebrow">Lacak pesanan</p>
                <h1 className="mt-1 text-[32px] font-bold leading-tight md:text-5xl">Cek status pesanan</h1>
                <p className="mt-2 text-base text-subtle">
                    Masukkan kode pesanan untuk melihat status, jadwal kirim, item, dan foto bukti pengiriman.
                </p>
            </header>

            <div className="mt-8">
                <TrackClient initialCode={params.kode ?? ""} />
            </div>
        </div>
    );
}
