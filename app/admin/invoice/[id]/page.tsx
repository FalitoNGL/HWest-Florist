import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PrintButton } from "@/components/admin/print-button";
import { getAdminOrder } from "@/lib/admin-data";
import { isAdmin } from "@/lib/session";
import { formatDate, formatDateTime, formatRupiah } from "@/lib/format";
import { ORDER_STATUS_LABELS, PRODUCT_TYPE_LABELS, STORE_ADDRESS, type OrderStatusValue } from "@/lib/constants";
import { getSettings } from "@/lib/settings";
import { isPaymentMethod, isPaymentOption, PAYMENT_METHOD_LABELS, PAYMENT_OPTION_LABELS } from "@/lib/payment";
import { FULFILLMENT_LABELS, mapLinkFor } from "@/lib/fulfillment";

export const dynamic = "force-dynamic";

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
    if (!(await isAdmin())) redirect("/login");

    const { id } = await params;
    const [order, settings] = await Promise.all([getAdminOrder(id), getSettings()]);
    if (!order) notFound();

    const code = order.orderCode ?? order.id.slice(0, 8).toUpperCase();
    const total = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    return (
        <div className="container-page max-w-3xl py-8 print:py-0">
            <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
                <Link
                    href="/admin/orders"
                    className="inline-flex min-h-[44px] items-center gap-1.5 text-base font-medium text-subtle hover:text-ink"
                >
                    <ArrowLeft className="size-4" /> Kembali ke pesanan
                </Link>
                <PrintButton />
            </div>

            <article className="rounded-card border border-line bg-white p-6 md:p-10 print:border-0 print:p-0">
                <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
                    <div>
                        <h1 className="text-2xl font-extrabold">{settings.STORE_NAME}</h1>
                        <p className="mt-1 text-sm text-subtle">{settings.STORE_ADDRESS}</p>
                        <p className="text-sm text-subtle">WhatsApp: +{settings.WHATSAPP_NUMBER}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-lg font-bold">Invoice</p>
                        <p className="font-mono text-base font-semibold">{code}</p>
                        <p className="text-sm text-subtle">Tanggal: {formatDate(order.createdAt)}</p>
                        <p className="text-sm text-subtle">
                            Status: {ORDER_STATUS_LABELS[order.status as OrderStatusValue]}
                        </p>
                    </div>
                </header>

                <section className="grid gap-4 border-b border-line py-5 sm:grid-cols-2">
                    <div>
                        <p className="text-sm font-bold uppercase tracking-wide text-subtle">Pemesan</p>
                        <p className="mt-1 text-base font-semibold">{order.customerName ?? "—"}</p>
                        <p className="text-base">{order.customerPhone ?? "—"}</p>
                    </div>
                    <div>
                        <p className="text-sm font-bold uppercase tracking-wide text-subtle">Penerima</p>
                        <p className="mt-1 text-base font-semibold">{order.recipientName}</p>
                        <p className="mt-1 text-base">{order.recipientPhone}</p>
                        <p className="mt-1 text-base font-semibold">
                            {FULFILLMENT_LABELS[order.fulfillment === "PICKUP" ? "PICKUP" : "DELIVERY"]}
                        </p>
                        {order.fulfillment === "PICKUP" ? (
                            <p className="text-base">Diambil di toko {settings.STORE_NAME}, {settings.STORE_ADDRESS}</p>
                        ) : (
                            <p className="mt-1 text-base">{order.deliveryAddress}</p>
                        )}
                        {order.fulfillment !== "PICKUP" &&
                            order.deliveryLatitude !== null &&
                            order.deliveryLongitude !== null && (
                                <p className="text-sm text-subtle break-all">
                                    Peta: {mapLinkFor(order.deliveryLatitude, order.deliveryLongitude)}
                                </p>
                            )}
                    </div>
                    <div>
                        <p className="text-sm font-bold uppercase tracking-wide text-subtle">Jadwal kirim</p>
                        <p className="mt-1 text-base font-semibold">{formatDateTime(order.deliveryTime)}</p>
                    </div>
                    <div>
                        <p className="text-sm font-bold uppercase tracking-wide text-subtle">Kategori</p>
                        <p className="mt-1 text-base font-semibold">
                            {order.category ? PRODUCT_TYPE_LABELS[order.category] : "—"}
                        </p>
                        <p className="mt-1 text-sm text-subtle">
                            Pembayaran:{" "}
                            {isPaymentMethod(order.paymentMethod)
                                ? PAYMENT_METHOD_LABELS[order.paymentMethod]
                                : PAYMENT_METHOD_LABELS.TRANSFER_BANK}{" "}
                            ·{" "}
                            {isPaymentOption(order.paymentOption)
                                ? PAYMENT_OPTION_LABELS[order.paymentOption]
                                : PAYMENT_OPTION_LABELS.FULL}
                        </p>
                        {order.downPayment !== null && (
                            <p className="text-sm text-subtle">
                                DP: {formatRupiah(order.downPayment)} · sisa {formatRupiah(total - order.downPayment)}
                            </p>
                        )}
                        {(order.budget || order.theme) && (
                            <p className="text-sm text-subtle">
                                {[order.budget && `Budget: ${order.budget}`, order.theme && `Tema: ${order.theme}`]
                                    .filter(Boolean)
                                    .join(" · ")}
                            </p>
                        )}
                    </div>
                </section>

                <table className="mt-5 w-full text-left text-base">
                    <thead>
                        <tr className="border-b border-line text-sm uppercase tracking-wide text-subtle">
                            <th className="py-2 pr-3 font-bold">Item</th>
                            <th className="py-2 pr-3 text-right font-bold">Qty</th>
                            <th className="py-2 pr-3 text-right font-bold">Harga</th>
                            <th className="py-2 text-right font-bold">Subtotal</th>
                        </tr>
                    </thead>
                    <tbody>
                        {order.items.map((item) => (
                            <tr key={item.id} className="border-b border-line align-top">
                                <td className="py-2.5 pr-3">
                                    <p className="font-semibold">{item.itemName}</p>
                                    {item.bonusQuantity > 0 && (
                                        <p className="text-sm font-semibold text-brand">
                                            Promo: gratis {item.bonusQuantity} gandeng (bayar {item.quantity}, diantar{" "}
                                            {item.quantity + item.bonusQuantity})
                                        </p>
                                    )}
                                    {(item.greetingType || item.targetName || item.senderName) && (
                                        <p className="text-sm text-subtle">
                                            {[item.greetingType, item.targetName, item.senderName].filter(Boolean).join(" · ")}
                                        </p>
                                    )}
                                    {item.notes && <p className="text-sm text-ink">Pilihan: {item.notes}</p>}
                                    {item.cardMessage && (
                                        <p className="text-sm italic text-subtle">Kartu ucapan: “{item.cardMessage}”</p>
                                    )}
                                </td>
                                <td className="py-2.5 pr-3 text-right">{item.quantity}</td>
                                <td className="py-2.5 pr-3 text-right">{formatRupiah(item.price)}</td>
                                <td className="py-2.5 text-right font-semibold">{formatRupiah(item.price * item.quantity)}</td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot>
                        <tr>
                            <td colSpan={3} className="pt-4 text-right text-base font-bold">
                                Total
                            </td>
                            <td className="pt-4 text-right text-xl font-bold">{formatRupiah(total)}</td>
                        </tr>
                    </tfoot>
                </table>

                {order.notes && (
                    <p className="mt-4 rounded-btn bg-surface px-4 py-3 text-base">
                        <span className="font-semibold">Catatan:</span> {order.notes}
                    </p>
                )}

                <footer className="mt-6 border-t border-line pt-4 text-sm text-subtle">
                    <p>
                        Invoice ini dibuat dari data pesanan website. Pembayaran dan konfirmasi dilakukan lewat
                        WhatsApp. {settings.STORE_NAME} — {STORE_ADDRESS}
                    </p>
                </footer>
            </article>
        </div>
    );
}
