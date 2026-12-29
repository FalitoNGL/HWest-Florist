import type { Metadata } from "next";
import Link from "next/link";
import { OrderForm } from "@/components/order/order-form";
import { getPublicProducts } from "@/lib/products";
import { PRODUCT_TYPES } from "@/lib/constants";
import { getSettings } from "@/lib/settings";
import { getClosedDates } from "@/lib/closed-dates";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
    title: "Pesan Bunga",
    description:
        "Isi form pesanan papan bunga, buket, atau permintaan custom HWest Florist. Data tersimpan, lalu lanjut ke WhatsApp dengan kode pesanan.",
};

export default async function OrderPage({
    searchParams,
}: {
    searchParams: Promise<{ produk?: string; kategori?: string; jenis?: string; ukuran?: string }>;
}) {
    const [products, params, settings, closedDates] = await Promise.all([
        getPublicProducts(),
        searchParams,
        getSettings(),
        getClosedDates(),
    ]);
    const initialCategory = (PRODUCT_TYPES as readonly string[]).includes(params.kategori ?? "")
        ? (params.kategori as string)
        : "";

    return (
        <div className="container-page py-8 md:py-12">
            <header className="max-w-2xl">
                <h1 className="text-[32px] font-bold leading-tight md:text-5xl">Pesan bunga</h1>
                <p className="mt-2 text-base text-subtle">
                    Isi data di bawah. Setelah dikirim, pesanan tersimpan dengan kode unik dan Anda diarahkan ke
                    WhatsApp untuk konfirmasi. Sudah punya pesanan?{" "}
                    <Link href="/track" className="font-semibold text-brand hover:underline">
                        Lacak di sini
                    </Link>
                    .
                </p>
            </header>

            <div className="mt-8">
                <OrderForm
                    products={products}
                    initialProductId={params.produk ?? ""}
                    initialCategory={initialCategory}
                    initialUkuran={params.ukuran ?? ""}
                    storeHours={settings.OPERATING_HOURS}
                    cutoffTime={settings.ORDER_CUTOFF_TIME}
                    waPhone={settings.WHATSAPP_NUMBER}
                    storeName={settings.STORE_NAME}
                    storeAddress={settings.STORE_ADDRESS}
                    closedDates={closedDates.map((entry) => entry.date)}
                />
            </div>
        </div>
    );
}
