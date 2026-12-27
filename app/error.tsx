"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";

export default function ErrorPage({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error("Terjadi kesalahan halaman:", error);
    }, [error]);

    return (
        <div className="container-page flex min-h-[50vh] flex-col items-center justify-center py-16 text-center">
            <p className="eyebrow">Terjadi kesalahan</p>
            <h1 className="mt-2 text-[32px] font-bold md:text-5xl">Halaman gagal dimuat</h1>
            <p className="mt-3 max-w-md text-base text-subtle">
                Maaf, ada kendala saat memuat halaman ini. Coba muat ulang, atau kembali ke beranda.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                    type="button"
                    onClick={reset}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-btn bg-brand px-5 text-base font-semibold text-white hover:bg-brand-dark"
                >
                    <RotateCcw className="size-5" /> Coba lagi
                </button>
                <Link
                    href="/"
                    className="inline-flex min-h-[44px] items-center rounded-btn border border-line bg-white px-5 text-base font-semibold text-ink hover:border-ink"
                >
                    Ke beranda
                </Link>
            </div>
        </div>
    );
}
