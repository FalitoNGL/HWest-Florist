"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CalendarClock, FileText, MapPin, Phone, Save, User } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/social";
import { toast } from "sonner";
import { completeOrder, updateOrderPricing, updateOrderStatus } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FileUpload } from "@/components/upload/file-upload";
import { cn } from "@/lib/utils";
import { formatDateTime, formatRupiah, formatShortDateTime, whatsappLink } from "@/lib/format";
import { ORDER_STATUSES, ORDER_STATUS_LABELS, ORDER_STATUS_STYLES, PRODUCT_TYPE_LABELS, type OrderStatusValue } from "@/lib/constants";
import { FULFILLMENT_LABELS, mapLinkFor } from "@/lib/fulfillment";
import type { SerializedOrder } from "@/lib/types";

function textOrDash(value: string | null | undefined): string {
    return value && value.trim() ? value : "—";
}

export function OrderDetailDialog({
    order,
    uploadEnabled = false,
    open,
    onOpenChange,
}: {
    order: SerializedOrder;
    uploadEnabled?: boolean;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const router = useRouter();
    const [pending, startTransition] = useTransition();
    const [status, setStatus] = useState<OrderStatusValue>(order.status);
    const [prices, setPrices] = useState<Record<string, string>>(() =>
        Object.fromEntries(order.items.map((item) => [item.id, String(Math.round(item.price))]))
    );
    const [proofUrl, setProofUrl] = useState(order.delivery?.proofPhotoUrl ?? "");
    const [receiverName, setReceiverName] = useState(order.delivery?.receiverName ?? "");
    const [savingPricing, setSavingPricing] = useState(false);
    const [savingProof, setSavingProof] = useState(false);

    const signature = `${order.id}:${order.items.map((i) => `${i.id}=${i.price}`).join(",")}`;
    useEffect(() => {
        setPrices(Object.fromEntries(order.items.map((item) => [item.id, String(Math.round(item.price))])));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [signature]);

    useEffect(() => {
        setProofUrl(order.delivery?.proofPhotoUrl ?? "");
        setReceiverName(order.delivery?.receiverName ?? "");
    }, [order.id, order.delivery?.proofPhotoUrl, order.delivery?.receiverName]);

    const code = order.orderCode ?? order.id.slice(0, 8).toUpperCase();
    const statusValue = order.status as OrderStatusValue;

    const total = useMemo(
        () =>
            order.items.reduce((sum, item) => {
                const price = Number(prices[item.id]);
                return sum + (Number.isFinite(price) ? price : 0) * item.quantity;
            }, 0),
        [order.items, prices]
    );

    const changeStatus = (next: OrderStatusValue) => {
        setStatus(next);
        startTransition(async () => {
            const result = await updateOrderStatus(order.id, next);
            if (result.ok) {
                toast.success(`Status → ${ORDER_STATUS_LABELS[next]}`);
                router.refresh();
            } else {
                setStatus(statusValue);
                toast.error(result.error);
            }
        });
    };

    const savePricing = () => {
        setSavingPricing(true);
        startTransition(async () => {
            const items = order.items.map((item) => ({
                id: item.id,
                price: Number(prices[item.id]) || 0,
            }));
            const result = await updateOrderPricing(order.id, items);
            setSavingPricing(false);
            if (result.ok) {
                toast.success("Harga akhir tersimpan");
                router.refresh();
            } else {
                toast.error(result.error);
            }
        });
    };

    const saveProof = () => {
        setSavingProof(true);
        startTransition(async () => {
            const result = await completeOrder(order.id, proofUrl.trim(), receiverName.trim());
            setSavingProof(false);
            if (result.ok) {
                toast.success("Bukti kirim tersimpan, pesanan ditandai selesai");
                router.refresh();
            } else {
                toast.error(result.error);
            }
        });
    };

    const waCustomer = order.customerPhone
        ? whatsappLink(
              order.customerPhone,
              `Halo ${order.customerName ?? ""}, ini HWest Florist tentang pesanan ${code}.`
          )
        : null;


    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="font-mono">Pesanan {code}</DialogTitle>
                    <DialogDescription>
                        Masuk {formatShortDateTime(order.createdAt)} · diperbarui {formatShortDateTime(order.updatedAt)}
                    </DialogDescription>
                </DialogHeader>

                <div className="flex flex-wrap items-center gap-2">
                    <span
                        className={cn(
                            "rounded-chip border px-2.5 py-1 text-sm font-semibold",
                            ORDER_STATUS_STYLES[statusValue]
                        )}
                    >
                        {ORDER_STATUS_LABELS[statusValue]}
                    </span>
                    <label className="flex items-center gap-2 text-sm text-subtle">
                        Ubah status
                        <select
                            value={status}
                            onChange={(e) => changeStatus(e.target.value as OrderStatusValue)}
                            disabled={pending}
                            className="h-10 rounded-btn border border-line bg-white px-2.5 text-sm text-ink outline-none focus-visible:border-brand"
                        >
                            {ORDER_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                    {ORDER_STATUS_LABELS[s]}
                                </option>
                            ))}
                        </select>
                    </label>
                </div>

                {/* Info utama */}
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-card border border-line bg-surface p-3.5">
                        <p className="flex items-center gap-1.5 text-sm font-bold text-ink">
                            <User className="size-4 text-brand" /> Pemesan
                        </p>
                        <p className="mt-1.5 text-base font-semibold">{textOrDash(order.customerName)}</p>
                        {order.customerPhone && (
                            <p className="mt-0.5 text-sm text-subtle">
                                <a
                                    href={`tel:${order.customerPhone}`}
                                    className="inline-flex min-h-[32px] items-center gap-1 hover:text-ink"
                                >
                                    <Phone className="size-3.5" /> {order.customerPhone}
                                </a>
                            </p>
                        )}
                        {waCustomer && (
                            <a
                                href={waCustomer}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-1 inline-flex min-h-[36px] items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
                            >
                                <WhatsAppIcon className="size-4" /> Chat WhatsApp pemesan
                            </a>
                        )}
                    </div>

                    <div className="rounded-card border border-line bg-surface p-3.5">
                        <p className="flex items-center gap-1.5 text-sm font-bold text-ink">
                            <MapPin className="size-4 text-brand" /> Penerima
                        </p>
                        <p className="mt-1.5 text-base font-semibold">{order.recipientName}</p>
                        <p className="text-sm text-subtle">{order.recipientPhone}</p>
                        {order.fulfillment === "PICKUP" ? (
                            <p className="mt-1 text-sm font-semibold text-ink">Ambil di toko</p>
                        ) : (
                            <p className="mt-1 text-sm text-ink">{order.deliveryAddress}</p>
                        )}
                        {order.fulfillment !== "PICKUP" &&
                            order.deliveryLatitude !== null &&
                            order.deliveryLongitude !== null && (
                                <a
                                    href={mapLinkFor(order.deliveryLatitude, order.deliveryLongitude)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="mt-1 inline-flex min-h-[36px] items-center gap-1 text-sm font-semibold text-brand hover:underline"
                                >
                                    Buka titik peta ({order.deliveryLatitude.toFixed(5)}, {order.deliveryLongitude.toFixed(5)})
                                </a>
                            )}
                    </div>

                    <div className="rounded-card border border-line bg-surface p-3.5 sm:col-span-2">
                        <p className="flex items-center gap-1.5 text-sm font-bold text-ink">
                            <CalendarClock className="size-4 text-brand" /> Jadwal kirim
                        </p>
                        <p className="mt-1.5 text-base font-semibold">{formatDateTime(order.deliveryTime)}</p>
                        <p className="mt-1 text-sm text-subtle">
                            Penerimaan: {FULFILLMENT_LABELS[order.fulfillment === "PICKUP" ? "PICKUP" : "DELIVERY"]} · Pembayaran:{" "}
                            {order.paymentMethod === "QRIS"
                                ? "QRIS"
                                : order.paymentMethod === "TUNAI"
                                  ? "Tunai"
                                  : "Transfer bank"}{" "}
                            · {order.paymentOption === "DP" ? "DP 50%" : "Bayar penuh"}
                            {order.downPayment !== null ? ` (DP ${formatRupiah(order.downPayment)})` : ""}
                        </p>
                        <p className="mt-1 text-sm text-subtle">
                            Kategori:{" "}
                            {order.category ? PRODUCT_TYPE_LABELS[order.category] : "—"}
                            {order.budget ? ` · Budget: ${order.budget}` : ""}
                            {order.theme ? ` · Tema: ${order.theme}` : ""}
                        </p>
                        {order.notes && <p className="mt-1 text-sm text-ink">Catatan: {order.notes}</p>}
                    </div>
                </div>

                {/* Item & harga akhir */}
                <section>
                    <h3 className="text-base font-bold">Item & harga akhir</h3>
                    <div className="mt-2 space-y-3">
                        {order.items.map((item) => (
                            <div key={item.id} className="rounded-card border border-line p-3.5">
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                    <div>
                                        <p className="text-base font-semibold">
                                            {item.itemName}
                                            {item.quantity > 1 ? ` ×${item.quantity}` : ""}
                                        </p>
                                        {item.bonusQuantity > 0 && (
                                            <p className="mt-0.5 text-sm font-semibold text-brand">
                                                Promo: gratis {item.bonusQuantity} gandeng (diantar{" "}
                                                {item.quantity + item.bonusQuantity})
                                            </p>
                                        )}
                                        {(item.greetingType || item.targetName || item.senderName) && (
                                            <p className="mt-0.5 text-sm text-subtle">
                                                {[item.greetingType, item.targetName && `Untuk: ${item.targetName}`, item.senderName && `Dari: ${item.senderName}`]
                                                    .filter(Boolean)
                                                    .join(" · ")}
                                            </p>
                                        )}
                                        {item.notes && (
                                            <p className="mt-0.5 text-sm text-ink">Pilihan: {item.notes}</p>
                                        )}
                                        {item.cardMessage && (
                                            <p className="mt-0.5 text-sm italic text-subtle">
                                                Kartu ucapan: “{item.cardMessage}”
                                            </p>
                                        )}
                                    </div>
                                    <div className="w-40">
                                        <Label htmlFor={`price-${item.id}`}>Harga satuan (Rp)</Label>
                                        <Input
                                            id={`price-${item.id}`}
                                            type="number"
                                            min={0}
                                            inputMode="numeric"
                                            value={prices[item.id] ?? ""}
                                            onChange={(e) =>
                                                setPrices((prev) => ({ ...prev, [item.id]: e.target.value }))
                                            }
                                            className="h-10 text-right"
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-card bg-surface p-3.5">
                        <p className="text-base">
                            <span className="text-subtle">Total harga akhir:</span>{" "}
                            <span className="text-lg font-bold">{formatRupiah(total)}</span>
                        </p>
                        <Button type="button" onClick={savePricing} disabled={pending || savingPricing}>
                            <Save className="size-4" /> {savingPricing ? "Menyimpan…" : "Simpan harga akhir"}
                        </Button>
                    </div>
                </section>

                {/* Bukti kirim */}
                <section className="rounded-card border border-line p-3.5">
                    <h3 className="text-base font-bold">Bukti kirim</h3>
                    <p className="mt-1 text-sm text-subtle">
                        Unggah foto bukti atau tempel URL-nya, lalu isi nama penerima. Menyimpan bukti akan menandai
                        pesanan sebagai selesai.
                    </p>
                    <div className="mt-3">
                        <Label>Unggah foto bukti</Label>
                        <div className="mt-1.5">
                            <FileUpload value={proofUrl} onChange={(url) => setProofUrl(url ?? "")} uploadEnabled={uploadEnabled} />
                        </div>
                    </div>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        <div>
                            <Label htmlFor="proof-url">URL foto bukti (http/https)</Label>
                            <Input
                                id="proof-url"
                                value={proofUrl}
                                onChange={(e) => setProofUrl(e.target.value)}
                                placeholder="https://…"
                            />
                        </div>
                        <div>
                            <Label htmlFor="receiver-name">Diterima oleh</Label>
                            <Input
                                id="receiver-name"
                                value={receiverName}
                                onChange={(e) => setReceiverName(e.target.value)}
                                placeholder="Nama penerima di lokasi"
                            />
                        </div>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <a
                            href={`/admin/invoice/${order.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[44px] items-center gap-1.5 text-base font-semibold text-brand hover:underline"
                        >
                            <FileText className="size-4" /> Lihat invoice
                        </a>
                        <Button type="button" onClick={saveProof} disabled={pending || savingProof || !proofUrl.trim()}>
                            {savingProof ? "Menyimpan…" : "Tandai selesai & simpan bukti"}
                        </Button>
                    </div>
                </section>

                <p className="text-sm text-subtle">
                    Berat/satuan bisa diubah kapan saja; harga akhir dipakai untuk omzet dan invoice.
                </p>
                <Link href="/admin/orders" className="sr-only">
                    Kembali ke pesanan
                </Link>
            </DialogContent>
        </Dialog>
    );
}