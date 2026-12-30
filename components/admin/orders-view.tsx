"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Download, Search, Truck, X } from "lucide-react";
import { toast } from "sonner";
import { updateOrderStatus } from "@/app/actions/admin";
import { OrderDetailDialog } from "@/components/admin/order-detail-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { formatRupiah, formatShortDateTime } from "@/lib/format";
import { ORDER_STATUSES, ORDER_STATUS_LABELS, ORDER_STATUS_STYLES, type OrderStatusValue } from "@/lib/constants";
import type { SerializedOrder } from "@/lib/types";

type Column = {
    key: string;
    label: string;
    statuses: OrderStatusValue[];
    dropStatus: OrderStatusValue;
};

const COLUMNS: Column[] = [
    { key: "masuk", label: "Masuk", statuses: ["PENDING_PAYMENT", "PAID"], dropStatus: "PAID" },
    { key: "desain", label: "Desain & persetujuan", statuses: ["DESIGN_DRAFT", "WAITING_APPROVAL"], dropStatus: "DESIGN_DRAFT" },
    { key: "produksi", label: "Diproses", statuses: ["IN_PRODUCTION"], dropStatus: "IN_PRODUCTION" },
    { key: "antar", label: "Siap / diantar", statuses: ["READY_TO_SHIP", "ON_DELIVERY"], dropStatus: "ON_DELIVERY" },
    { key: "selesai", label: "Selesai", statuses: ["COMPLETED"], dropStatus: "COMPLETED" },
];

function orderCode(order: SerializedOrder): string {
    return order.orderCode ?? order.id.slice(0, 8).toUpperCase();
}

function OrderCard({
    order,
    onOpen,
    onStatusChange,
    onDragStart,
    busy,
}: {
    order: SerializedOrder;
    onOpen: () => void;
    onStatusChange: (status: OrderStatusValue) => void;
    onDragStart: (event: React.DragEvent<HTMLDivElement>) => void;
    busy: boolean;
}) {
    const status = order.status as OrderStatusValue;
    return (
        <div
            draggable
            onDragStart={onDragStart}
            className={cn(
                "rounded-card border border-line bg-white p-3 shadow-card transition-shadow hover:shadow-lift",
                busy && "opacity-60",
                "cursor-grab active:cursor-grabbing"
            )}
        >
            <button type="button" onClick={onOpen} className="block w-full text-left">
                <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-bold">{orderCode(order)}</span>
                    <span
                        className={cn(
                            "rounded-chip border px-2 py-0.5 text-xs font-semibold",
                            ORDER_STATUS_STYLES[status]
                        )}
                    >
                        {ORDER_STATUS_LABELS[status]}
                    </span>
                </div>
                <p className="mt-1.5 truncate text-base font-semibold text-ink">
                    {order.customerName ?? order.recipientName}
                </p>
                <p className="truncate text-sm text-subtle">Penerima: {order.recipientName}</p>
                <p className="mt-1.5 text-sm text-ink">
                    {order.items[0]?.itemName ?? "Item"}
                    {order.items[0]?.quantity && order.items[0].quantity > 1 ? ` ×${order.items[0].quantity}` : ""}
                    {order.items.length > 1 ? ` +${order.items.length - 1} item` : ""}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-subtle">
                    <Truck className="size-4" /> {formatShortDateTime(order.deliveryTime)}
                </p>
                <p className="mt-1 text-base font-bold text-ink">{formatRupiah(order.totalAmount)}</p>
            </button>

            <label className="mt-2 block">
                <span className="sr-only">Ubah status {orderCode(order)}</span>
                <select
                    value={status}
                    onChange={(e) => onStatusChange(e.target.value as OrderStatusValue)}
                    disabled={busy}
                    className="h-10 w-full rounded-btn border border-line bg-surface px-2 text-sm text-ink outline-none focus-visible:border-brand"
                >
                    {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                            {ORDER_STATUS_LABELS[s]}
                        </option>
                    ))}
                </select>
            </label>
        </div>
    );
}

export function OrdersView({
    orders,
    uploadEnabled = false,
    initialOrderId = null,
    initialOrder = null,
    missingOrderId = null,
}: {
    orders: SerializedOrder[];
    uploadEnabled?: boolean;
    initialOrderId?: string | null;
    initialOrder?: SerializedOrder | null;
    missingOrderId?: string | null;
}) {
    const router = useRouter();
    const [query, setQuery] = useState("");
    const [activeId, setActiveId] = useState<string | null>(initialOrderId);
    const [busyId, setBusyId] = useState<string | null>(null);
    const [draggingId, setDraggingId] = useState<string | null>(null);
    const [dragOverKey, setDragOverKey] = useState<string | null>(null);
    const [, startTransition] = useTransition();

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return orders;
        return orders.filter((order) => {
            const haystack = [
                orderCode(order),
                order.customerName,
                order.customerPhone,
                order.recipientName,
                order.deliveryAddress,
                order.items.map((item) => item.itemName).join(" "),
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();
            return haystack.includes(q);
        });
    }, [orders, query]);

    const activeOrder =
        (activeId ? orders.find((order) => order.id === activeId) ?? null : null) ??
        (activeId === initialOrder?.id ? initialOrder : null);
    const cancelled = filtered.filter((order) => order.status === "CANCELLED");

    const openOrder = (id: string) => {
        setActiveId(id);
        void router.push(`/admin/orders?order=${encodeURIComponent(id)}`);
    };

    const closeOrder = () => {
        setActiveId(null);
        void router.replace("/admin/orders");
    };

    const changeStatus = (order: SerializedOrder, status: OrderStatusValue) => {
        if (order.status === status) return;
        setBusyId(order.id);
        startTransition(async () => {
            const result = await updateOrderStatus(order.id, status);
            setBusyId(null);
            if (result.ok) {
                toast.success(`${orderCode(order)} → ${ORDER_STATUS_LABELS[status]}`);
                router.refresh();
            } else {
                toast.error(result.error);
            }
        });
    };

    const handleDrop = (column: Column, event: React.DragEvent<HTMLElement>) => {
        event.preventDefault();
        setDragOverKey(null);
        const id = draggingId || event.dataTransfer.getData("text/plain");
        setDraggingId(null);
        const order = orders.find((o) => o.id === id);
        if (!order) return;
        changeStatus(order, column.dropStatus);
    };

    const handleExport = () => {
        const header = ["Kode", "Tanggal", "Status", "Pemesan", "Penerima", "Alamat", "Jadwal Kirim", "Item", "Total"];
        const cell = (value: string | number | null | undefined) =>
            `"${String(value ?? "").replace(/"/g, '""')}"`;
        const rows = filtered.map((order) => [
            cell(orderCode(order)),
            cell(formatShortDateTime(order.createdAt)),
            cell(ORDER_STATUS_LABELS[order.status as OrderStatusValue]),
            cell(order.customerName),
            cell(order.recipientName),
            cell(order.deliveryAddress),
            cell(formatShortDateTime(order.deliveryTime)),
            cell(order.items.map((item) => `${item.quantity}x ${item.itemName}`).join(", ")),
            cell(order.totalAmount),
        ]);
        const csv = [header.map(cell).join(","), ...rows.map((row) => row.join(","))].join("\n");
        const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `pesanan-hwest-${new Date().toISOString().slice(0, 10)}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    return (
        <div>
            {missingOrderId && (
                <div
                    role="status"
                    className="mb-4 rounded-card border border-brand/30 bg-brand/5 p-3 text-sm text-ink"
                >
                    Pesanan <code className="font-mono">{missingOrderId}</code> tidak ditemukan. Buka daftar
                    pesanan atau periksa tautan notifikasi.
                </div>
            )}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative w-full sm:max-w-sm">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-subtle" />
                    <Input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Cari kode, nama, alamat…"
                        aria-label="Cari pesanan"
                        className="pl-11 pr-10"
                    />
                    {query && (
                        <button
                            type="button"
                            onClick={() => setQuery("")}
                            aria-label="Hapus pencarian"
                            className="absolute right-2 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-subtle hover:bg-surface"
                        >
                            <X className="size-4" />
                        </button>
                    )}
                </div>
                <div className="flex items-center gap-3">
                    <span className="text-sm text-subtle">{filtered.length} pesanan</span>
                    <Button variant="outline" size="sm" onClick={handleExport} disabled={filtered.length === 0}>
                        <Download className="size-4" /> Ekspor CSV
                    </Button>
                </div>
            </div>

            <p className="mt-3 text-sm text-subtle">
                Tarik kartu ke kolom lain untuk mengubah tahap (desktop), atau pakai pilihan status di kartu. Klik kartu
                untuk detail, harga akhir, dan bukti kirim.
            </p>

            {orders.length === 0 ? (
                <div className="mt-6 rounded-card border-2 border-dashed border-line bg-white p-10 text-center">
                    <p className="text-base font-semibold">Belum ada pesanan</p>
                    <p className="mt-1 text-base text-subtle">Pesanan baru dari website akan masuk ke kolom Masuk.</p>
                </div>
            ) : (
                <>
                    <div className="mt-5 grid gap-4 lg:grid-cols-3 xl:grid-cols-5">
                        {COLUMNS.map((column) => {
                            const columnOrders = filtered.filter((order) =>
                                column.statuses.includes(order.status as OrderStatusValue)
                            );
                            return (
                                <section
                                    key={column.key}
                                    aria-label={`Kolom ${column.label}`}
                                    onDragOver={(e) => {
                                        e.preventDefault();
                                        setDragOverKey(column.key);
                                    }}
                                    onDragLeave={() => setDragOverKey((k) => (k === column.key ? null : k))}
                                    onDrop={(e) => handleDrop(column, e)}
                                    className={cn(
                                        "rounded-card border-2 border-dashed p-2 transition-colors",
                                        dragOverKey === column.key
                                            ? "border-brand bg-brand/5"
                                            : "border-transparent bg-black/[0.03]"
                                    )}
                                >
                                    <h2 className="flex items-center justify-between px-1.5 py-1.5 text-sm font-bold">
                                        <span>{column.label}</span>
                                        <span className="rounded-chip bg-white px-2 py-0.5 text-xs text-subtle">
                                            {columnOrders.length}
                                        </span>
                                    </h2>
                                    <div className="space-y-2">
                                        {columnOrders.length === 0 ? (
                                            <p className="px-1.5 py-4 text-center text-sm text-subtle">
                                                Tarik ke sini
                                            </p>
                                        ) : (
                                            columnOrders.map((order) => (
                                                <OrderCard
                                                    key={order.id}
                                                    order={order}
                                                    busy={busyId === order.id}
                                                    onOpen={() => openOrder(order.id)}
                                                    onStatusChange={(status) => changeStatus(order, status)}
                                                    onDragStart={(event) => {
                                                        setDraggingId(order.id);
                                                        event.dataTransfer.setData("text/plain", order.id);
                                                        event.dataTransfer.effectAllowed = "move";
                                                    }}
                                                />
                                            ))
                                        )}
                                    </div>
                                </section>
                            );
                        })}
                    </div>

                    {cancelled.length > 0 && (
                        <section className="mt-6">
                            <h2 className="text-sm font-bold text-subtle">Dibatalkan ({cancelled.length})</h2>
                            <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                                {cancelled.map((order) => (
                                    <OrderCard
                                        key={order.id}
                                        order={order}
                                        busy={busyId === order.id}
                                        onOpen={() => openOrder(order.id)}
                                        onStatusChange={(status) => changeStatus(order, status)}
                                        onDragStart={() => undefined}
                                    />
                                ))}
                            </div>
                        </section>
                    )}
                </>
            )}

            {activeOrder && (
                <OrderDetailDialog
                    order={activeOrder}
                    uploadEnabled={uploadEnabled}
                    open={Boolean(activeId)}
                    onOpenChange={(open) => {
                        if (!open) closeOrder();
                    }}
                />
            )}
        </div>
    );
}
