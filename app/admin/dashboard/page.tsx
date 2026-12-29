import Link from "next/link";
import { ArrowRight, ClipboardList, Hourglass, PackageCheck, TrendingUp, Wallet } from "lucide-react";
import { getAdminOrders, getDashboardAnalytics } from "@/lib/admin-data";
import { formatRupiah, formatShortDateTime } from "@/lib/format";
import { ORDER_STATUS_LABELS, ORDER_STATUS_STYLES, type OrderStatusValue } from "@/lib/constants";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
    const [analytics, orders] = await Promise.all([getDashboardAnalytics(), getAdminOrders()]);
    const recent = orders.slice(0, 6);

    const cards = [
        {
            label: "Omzet bulan ini",
            value: formatRupiah(analytics.revenue),
            hint: "Hanya pesanan sudah dibayar (PAID dan sesudahnya, tanpa dibatalkan)",
            icon: Wallet,
        },
        {
            label: "Perkiraan belum dibayar",
            value: formatRupiah(analytics.unpaidEstimate),
            hint: `${analytics.unpaidOrdersCount} pesanan masih menunggu pembayaran bulan ini`,
            icon: Hourglass,
        },
        {
            label: "Pesanan dibayar bulan ini",
            value: String(analytics.ordersCount),
            hint: `Dari total ${analytics.totalOrders} pesanan`,
            icon: ClipboardList,
        },
        {
            label: "Perlu ditangani",
            value: String(analytics.pendingCount),
            hint: "Belum selesai atau dibatalkan",
            icon: PackageCheck,
        },
        {
            label: "Best seller bulan ini",
            value: analytics.bestSeller ?? "Belum ada",
            hint: analytics.bestSeller ? `${analytics.bestSellerQty} terjual (pesanan dibayar)` : "Belum ada penjualan dibayar bulan ini",
            icon: TrendingUp,
            small: true,
        },
    ];

    return (
        <div>
            <header className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <p className="eyebrow">Dasbor</p>
                    <h1 className="mt-1 text-[28px] font-bold md:text-3xl">Ringkasan pesanan</h1>
                </div>
                <Link
                    href="/admin/orders"
                    className="inline-flex min-h-[44px] items-center gap-1.5 text-base font-semibold text-brand hover:text-brand-dark"
                >
                    Buka papan pesanan <ArrowRight className="size-4" />
                </Link>
            </header>

            <section className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                {cards.map((card) => (
                    <div key={card.label} className="rounded-card border border-line bg-white p-4">
                        <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-medium text-subtle">{card.label}</p>
                            <card.icon className="size-5 text-brand" />
                        </div>
                        <p className={cn("mt-2 font-bold text-ink", card.small ? "text-lg leading-snug" : "text-2xl")}>
                            {card.value}
                        </p>
                        <p className="mt-1 text-sm text-subtle">{card.hint}</p>
                    </div>
                ))}
            </section>

            <section className="mt-8">
                <h2 className="text-xl font-bold">Pesanan terbaru</h2>
                {recent.length > 0 ? (
                    <div className="mt-3 overflow-hidden rounded-card border border-line bg-white">
                        <ul className="divide-y divide-line">
                            {recent.map((order) => (
                                <li key={order.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                                    <div className="min-w-0">
                                        <p className="font-mono text-sm font-bold">{order.orderCode ?? order.id.slice(0, 8).toUpperCase()}</p>
                                        <p className="truncate text-base font-semibold">
                                            {order.customerName ?? order.recipientName}
                                            <span className="font-normal text-subtle"> → {order.recipientName}</span>
                                        </p>
                                        <p className="text-sm text-subtle">
                                            Kirim {formatShortDateTime(order.deliveryTime)} · {order.items[0]?.itemName ?? "Item"}
                                            {order.items.length > 1 ? ` +${order.items.length - 1}` : ""}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="text-base font-bold">{formatRupiah(order.totalAmount)}</span>
                                        <span
                                            className={cn(
                                                "rounded-chip border px-2.5 py-1 text-xs font-semibold",
                                                ORDER_STATUS_STYLES[order.status as OrderStatusValue]
                                            )}
                                        >
                                            {ORDER_STATUS_LABELS[order.status as OrderStatusValue]}
                                        </span>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                ) : (
                    <div className="mt-3 rounded-card border-2 border-dashed border-line bg-white p-8 text-center">
                        <p className="text-base font-semibold">Belum ada pesanan</p>
                        <p className="mt-1 text-base text-subtle">Pesanan dari website akan muncul di sini.</p>
                    </div>
                )}
            </section>
        </div>
    );
}
