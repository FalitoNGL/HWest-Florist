import Link from "next/link";

export default function NotFound() {
    return (
        <div className="container-page flex min-h-[55vh] flex-col items-center justify-center py-16 text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-brand">404</p>
            <h1 className="mt-2 text-[32px] font-bold md:text-5xl">Halaman tidak ditemukan</h1>
            <p className="mt-3 max-w-md text-base text-subtle">
                Halaman atau produk yang Anda cari mungkin sudah dipindahkan atau tidak tersedia.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                    href="/shop"
                    className="inline-flex min-h-[44px] items-center rounded-btn bg-brand px-5 text-base font-semibold text-white hover:bg-brand-dark"
                >
                    Lihat katalog
                </Link>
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