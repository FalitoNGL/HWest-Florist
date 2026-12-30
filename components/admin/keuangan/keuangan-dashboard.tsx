"use client";

import { useMemo, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Download, Plus, TrendingDown, Wallet, AlertCircle, Receipt, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { deleteExpense, deletePayment, recordPayment, saveExpense, updateExpense, type KeuanganResult } from "@/app/actions/keuangan";
import type { KeuanganReport, PeriodeRange, StatusBayar } from "@/lib/finance";
import { EXPENSE_CATEGORY_LABEL, labelOf, PAYMENT_KIND_LABEL, PAYMENT_METHOD_LABEL, STATUS_BAYAR_LABEL } from "@/lib/labels";

const KATEGORI = [
    { value: "BAHAN_BUNGA", label: "Bahan bunga" },
    { value: "PAPAN_CETAK", label: "Papan & cetak" },
    { value: "TRANSPORT", label: "Transport" },
    { value: "GAJI", label: "Gaji" },
    { value: "LAIN_LAIN", label: "Lain-lain" },
] as const;

const METODE = [
    { value: "TRANSFER_BANK", label: "Transfer bank" },
    { value: "QRIS", label: "QRIS" },
    { value: "TUNAI", label: "Tunai" },
] as const;

export type OrderBaris = {
    id: string;
    orderCode: string;
    totalAmount: number;
    downPayment: number | null;
    paymentMethod: string | null;
    paymentOption: string | null;
    status: string;
};

export type OrderPembayaran = OrderBaris & {
    bayar: number;
    sisa: number;
    statusBayar: StatusBayar;
    hasPayment: boolean;
};

export type PengeluaranBaris = {
    id: string;
    amount: number;
    category: string;
    spentAt: Date;
    note: string | null;
};

function rupiah(value: number): string {
    return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(value);
}

function tanggalWib(input: Date | string): string {
    const d = new Date(input);
    return new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Jakarta" }).format(d);
}

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
    return <div className={cn("surface-card p-4 sm:p-5", className)}>{children}</div>;
}

function Kartu({
    icon: Icon,
    label,
    value,
    tone = "ink",
    catatan,
}: {
    icon: typeof Wallet;
    label: string;
    value: string;
    tone?: "ink" | "brand" | "green" | "red";
    catatan?: string;
}) {
    const warna = tone === "brand" ? "text-brand" : tone === "green" ? "text-green-700" : tone === "red" ? "text-red-700" : "text-ink";
    return (
        <Card>
            <div className="flex items-start justify-between gap-2">
                <p className="text-sm text-subtle">{label}</p>
                <Icon className={cn("size-4 shrink-0", warna)} aria-hidden="true" />
            </div>
            <p className={cn("mt-2 text-lg font-bold sm:text-xl", warna)}>{value}</p>
            {catatan && <p className="mt-1 text-xs text-subtle">{catatan}</p>}
        </Card>
    );
}

function Grafik({ daily }: { daily: { date: string; masuk: number; keluar: number }[] }) {
    const data = useMemo(() => {
        if (daily.length === 0) return [];
        const max = Math.max(...daily.map((d) => Math.max(d.masuk, d.keluar)), 1);
        return daily.map((d) => ({ ...d, tinggiMasuk: (d.masuk / max) * 100, tinggiKeluar: (d.keluar / max) * 100 }));
    }, [daily]);
    if (data.length === 0) return <p className="py-8 text-center text-sm text-subtle">Belum ada transaksi di periode ini.</p>;
    return (
        <div>
            <div className="flex h-44 items-end gap-2 overflow-x-auto pb-2">
                {data.map((d) => (
                    <div key={d.date} className="flex min-w-[16px] flex-1 flex-col items-center gap-1">
                        <div className="flex h-36 items-end gap-0.5">
                            <div className="w-1/2 rounded-t bg-brand" style={{ height: `${Math.max(d.tinggiMasuk, 2)}%` }} title={`Masuk: ${rupiah(d.masuk)}`} />
                            <div className="w-1/2 rounded-t bg-amber-400" style={{ height: `${Math.max(d.tinggiKeluar, 2)}%` }} title={`Keluar: ${rupiah(d.keluar)}`} />
                        </div>
                    </div>
                ))}
            </div>
            <div className="mt-2 flex flex-wrap gap-3 text-xs text-subtle">
                <span className="inline-flex items-center gap-1">
                    <span className="size-2 rounded-sm bg-brand" aria-hidden="true" /> Masuk
                </span>
                <span className="inline-flex items-center gap-1">
                    <span className="size-2 rounded-sm bg-amber-400" aria-hidden="true" /> Keluar
                </span>
                <span className="ml-auto">
                    {data.length} hari · {data[0].date} s.d. {data[data.length - 1].date}
                </span>
            </div>
        </div>
    );
}

function Dialog({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
    if (!open) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={title}>
            <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-card bg-surface p-4 shadow-xl sm:rounded-card sm:p-5">
                <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold">{title}</h3>
                    <button type="button" onClick={onClose} className="flex size-11 items-center justify-center rounded-btn text-subtle hover:bg-ivory" aria-label="Tutup">
                        <X className="size-5" />
                    </button>
                </div>
                <div className="mt-3">{children}</div>
            </div>
        </div>
    );
}

function FormPembayaran({
    order,
    initialKind = "DP",
    initialAmount,
    onClose,
    onSaved,
}: {
    order: OrderPembayaran;
    initialKind?: "DP" | "PELUNASAN" | "REFUND";
    initialAmount?: number;
    onClose: () => void;
    onSaved: () => void;
}) {
    const [state, setState] = useState<KeuanganResult | null>(null);
    const [pending, startSave] = useTransition();
    const [kind, setKind] = useState<"DP" | "PELUNASAN" | "REFUND">(initialKind);
    const sisa = Math.max(0, order.sisa);
    const [amount, setAmount] = useState(initialAmount ?? (kind === "DP" ? order.downPayment ?? Math.round(order.totalAmount / 2) : sisa));

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const fd = new FormData(event.currentTarget);
        fd.set("orderId", order.id);
        fd.set("kind", kind);
        fd.set("amount", String(amount));
        startSave(async () => {
            const res = await recordPayment(null, fd);
            if (res.ok) {
                onSaved();
                onClose();
            } else setState(res);
        });
    }

    return (
        <form onSubmit={submit} className="space-y-3">
            <input type="hidden" name="orderId" value={order.id} />
            <div>
                <Label htmlFor="kind">Jenis</Label>
                <select
                    id="kind"
                    value={kind}
                    onChange={(e) => {
                        const k = e.target.value as "DP" | "PELUNASAN" | "REFUND";
                        setKind(k);
                        setAmount(k === "DP" ? order.downPayment ?? Math.round(order.totalAmount / 2) : sisa);
                    }}
                    className="mt-1.5 flex h-11 w-full rounded-btn border border-line bg-surface px-3 text-base text-ink"
                >
                    <option value="DP">DP masuk</option>
                    <option value="PELUNASAN">Pelunasan</option>
                    <option value="REFUND">Refund</option>
                </select>
            </div>
            <div>
                <Label htmlFor="amount">Nominal (Rp)</Label>
                <Input id="amount" name="amount" type="number" min={1} value={amount} onChange={(e) => setAmount(Number(e.target.value))} required className="mt-1.5" />
            </div>
            <div>
                <Label htmlFor="method">Metode</Label>
                <select id="method" name="method" defaultValue={order.paymentMethod ?? "TRANSFER_BANK"} className="mt-1.5 flex h-11 w-full rounded-btn border border-line bg-surface px-3 text-base text-ink">
                    {METODE.map((m) => (
                        <option key={m.value} value={m.value}>{m.label}</option>
                    ))}
                </select>
            </div>
            <div>
                <Label htmlFor="paidAt">Tanggal</Label>
                <Input id="paidAt" name="paidAt" type="date" defaultValue={new Date().toISOString().slice(0, 10)} className="mt-1.5" />
            </div>
            <div>
                <Label htmlFor="note">Catatan (opsional)</Label>
                <Input id="note" name="note" placeholder="mis. DP dari transfer" className="mt-1.5" />
            </div>
            {state && !state.ok && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
            <div className="flex gap-2 pt-1">
                <Button type="submit" disabled={pending} className="flex-1">
                    {pending ? "Menyimpan…" : "Simpan pembayaran"}
                </Button>
                <Button type="button" variant="outline" onClick={onClose}>Batal</Button>
            </div>
        </form>
    );
}

function FormPengeluaran({
    onClose,
    onSaved,
    existing,
}: {
    onClose: () => void;
    onSaved: () => void;
    existing?: PengeluaranBaris;
}) {
    const [state, setState] = useState<KeuanganResult | null>(null);
    const [pending, start] = useTransition();
    const [category, setCategory] = useState(existing?.category ?? "BAHAN_BUNGA");

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const fd = new FormData(event.currentTarget);
        if (existing) fd.set("id", existing.id);
        start(async () => {
            const res = existing ? await updateExpense(fd) : await saveExpense(null, fd);
            if (res.ok) {
                onSaved();
                onClose();
            } else setState(res);
        });
    }

    return (
        <form onSubmit={submit} className="space-y-3">
            {existing && <input type="hidden" name="id" value={existing.id} />}
            <div className="grid gap-3 sm:grid-cols-2">
                <div>
                    <Label htmlFor="amount">Nominal (Rp)</Label>
                    <Input id="amount" name="amount" type="number" min={1} defaultValue={existing?.amount ?? ""} required className="mt-1.5" />
                </div>
                <div>
                    <Label htmlFor="spentAt">Tanggal</Label>
                    <Input id="spentAt" name="spentAt" type="date" defaultValue={existing?.spentAt.toISOString().slice(0, 10) ?? new Date().toISOString().slice(0, 10)} className="mt-1.5" />
                </div>
            </div>
            <div>
                <Label>Kategori</Label>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {KATEGORI.map((k) => (
                        <button
                            key={k.value}
                            type="button"
                            aria-pressed={category === k.value}
                            onClick={() => setCategory(k.value)}
                            className={cn("chip min-h-11", category === k.value && "chip-active")}
                        >
                            {k.label}
                        </button>
                    ))}
                </div>
                <input type="hidden" name="category" value={category} />
            </div>
            <div>
                <Label htmlFor="note">Catatan (opsional)</Label>
                <Input id="note" name="note" defaultValue={existing?.note ?? ""} className="mt-1.5" />
            </div>
            {state && !state.ok && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
            <div className="flex gap-2 pt-1">
                <Button type="submit" disabled={pending} className="flex-1">
                    {pending ? "Menyimpan…" : existing ? "Simpan perubahan" : "Tambah pengeluaran"}
                </Button>
                <Button type="button" variant="outline" onClick={onClose}>Batal</Button>
            </div>
        </form>
    );
}

export function KeuanganDashboard({
    report,
    orders,
    expenses,
    payments,
}: {
    report: KeuanganReport;
    orders: OrderBaris[];
    expenses: PengeluaranBaris[];
    payments: { id: string; orderId: string; amount: number; kind: string; method: string | null; paidAt: Date; note: string | null }[];
    range: PeriodeRange;
}) {
    const router = useRouter();
    type DialogState =
        | { type: "payment"; order: OrderPembayaran; initialKind?: "DP" | "PELUNASAN" | "REFUND"; initialAmount?: number }
        | { type: "expense"; existing?: PengeluaranBaris };
    const [dialog, setDialog] = useState<DialogState | null>(null);
    const [confirmDelete, setConfirmDelete] = useState<null | { type: "payment"; id: string } | { type: "expense"; id: string }>(null);
    const [, startTransition] = useTransition();

    const refresh = () => startTransition(() => router.refresh());

    const rows = report.baris
        .map((b) => {
            const order = orders.find((o) => o.orderCode === b.orderCode);
            if (!order) return null;
            return { order, bayar: b.bayar, sisa: b.sisa, statusBayar: b.statusBayar, hasPayment: b.hasPayment };
        })
        .filter((r): r is { order: OrderBaris; bayar: number; sisa: number; statusBayar: StatusBayar; hasPayment: boolean } => r !== null);

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
                <Kartu icon={Wallet} label="Uang masuk" value={rupiah(report.masuk)} catatan={`${report.counts.lunas + report.counts.dp} pesanan terhubung`} />
                <Kartu icon={TrendingDown} label="Pengeluaran" value={rupiah(report.keluar)} />
                <Kartu icon={Receipt} label="Selisih (laba kotor)" value={rupiah(report.selisih)} tone={report.selisih >= 0 ? "green" : "red"} />
                <Kartu icon={AlertCircle} label="Sisa tagihan" value={rupiah(report.sisaTagihan)} catatan={`${report.counts.belumBayar} belum bayar`} tone="brand" />
            </div>

            <Card>
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-bold">Grafik pemasukan vs pengeluaran</h3>
                    <span className="text-xs text-subtle">{report.label}</span>
                </div>
                <div className="mt-3">
                    <Grafik daily={report.daily} />
                </div>
            </Card>

            <div className="grid gap-3 lg:grid-cols-2">
                <Card>
                    <h3 className="font-bold">Rincian per metode bayar</h3>
                    <ul className="mt-2 divide-y divide-line text-sm">
                        {report.byMethod.length === 0 && <li className="py-3 text-subtle">Belum ada pembayaran.</li>}
                        {report.byMethod.map((m) => (
                            <li key={m.method} className="flex justify-between gap-3 py-2">
                                <span>{labelOf(PAYMENT_METHOD_LABEL, m.method)}</span>
                                <span className="text-right">
                                    {rupiah(m.masuk)}
                                    {m.refund > 0 && <span className="block text-xs text-red-700">refund {rupiah(m.refund)}</span>}
                                </span>
                            </li>
                        ))}
                    </ul>
                </Card>
                <Card>
                    <h3 className="font-bold">Rincian per produk</h3>
                    <ul className="mt-2 divide-y divide-line text-sm">
                        {report.byProduct.length === 0 && <li className="py-3 text-subtle">Belum ada data produk di periode.</li>}
                        {report.byProduct.slice(0, 8).map((p) => (
                            <li key={p.name} className="flex justify-between gap-3 py-2">
                                <span className="truncate">
                                    {p.name} <span className="text-subtle">× {p.qty}</span>
                                </span>
                                <span className="shrink-0 font-semibold">{rupiah(p.jumlah)}</span>
                            </li>
                        ))}
                    </ul>
                </Card>
            </div>

            <Card>
                <h3 className="font-bold">Pencatatan per pesanan</h3>
                <p className="mt-1 text-sm text-subtle">
                    Nominal, tanggal, dan metode sudah terisi; tinggal simpan. DP masuk dan Lunas bisa dibatalkan dari
                    daftar pembayaran.
                </p>
                <div className="mt-3 hidden overflow-x-auto md:block">
                    <table className="w-full min-w-[680px] text-sm">
                        <thead>
                            <tr className="text-left text-xs uppercase tracking-wide text-subtle">
                                <th className="py-2">Pesanan</th>
                                <th className="py-2">Total</th>
                                <th className="py-2">Terbayar</th>
                                <th className="py-2">Sisa</th>
                                <th className="py-2">Status</th>
                                <th className="py-2 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {report.baris.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="py-4 text-subtle">Belum ada pesanan.</td>
                                </tr>
                            )}
                            {rows.map((r) => (
                                <tr key={r.order.orderCode} className="border-t border-line">
                                    <td className="py-2 font-medium">{r.order.orderCode}</td>
                                    <td className="py-2">{rupiah(r.order.totalAmount)}</td>
                                    <td className="py-2">{rupiah(r.bayar)}</td>
                                    <td className="py-2">{rupiah(r.sisa)}</td>
                                    <td className="py-2">
                                        <span
                                            className={cn(
                                                "rounded-btn px-2 py-1 text-xs font-semibold",
                                                r.statusBayar === "LUNAS" && "bg-green-100 text-green-800",
                                                r.statusBayar === "DP" && "bg-amber-100 text-amber-900",
                                                r.statusBayar === "BELUM_BAYAR" && "bg-red-100 text-red-800"
                                            )}
                                        >
                                            {STATUS_BAYAR_LABEL[r.statusBayar] ?? r.statusBayar}
                                        </span>
                                    </td>
                                    <td className="py-2">
                                        <div className="flex flex-wrap gap-1">
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="outline"
                                                disabled={r.hasPayment}
                                                onClick={() =>
                                                    setDialog({
                                                        type: "payment",
                                                        order: { ...r.order, bayar: r.bayar, sisa: r.sisa, statusBayar: r.statusBayar, hasPayment: r.hasPayment },
                                                        initialKind: "DP",
                                                        initialAmount: r.order.downPayment ?? Math.round(r.order.totalAmount / 2),
                                                    })
                                                }
                                            >
                                                <Wallet className="size-4" /> DP masuk
                                            </Button>
                                            <Button
                                                type="button"
                                                size="sm"
                                                disabled={r.sisa <= 0}
                                                onClick={() =>
                                                    setDialog({
                                                        type: "payment",
                                                        order: { ...r.order, bayar: r.bayar, sisa: r.sisa, statusBayar: r.statusBayar, hasPayment: r.hasPayment },
                                                        initialKind: "PELUNASAN",
                                                        initialAmount: r.sisa,
                                                    })
                                                }
                                            >
                                                Lunas
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="mt-3 space-y-2 md:hidden">
                    {rows.length === 0 && <p className="text-sm text-subtle">Belum ada pesanan.</p>}
                    {rows.map((r) => (
                        <div key={r.order.orderCode} className="rounded-card border border-line p-3">
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <p className="font-semibold">{r.order.orderCode}</p>
                                    <p className="text-xs text-subtle">
                                        {rupiah(r.order.totalAmount)} total · {rupiah(r.bayar)} terbayar
                                    </p>
                                </div>
                                <span
                                    className={cn(
                                        "rounded-btn px-2 py-1 text-xs font-semibold",
                                        r.statusBayar === "LUNAS" && "bg-green-100 text-green-800",
                                        r.statusBayar === "DP" && "bg-amber-100 text-amber-900",
                                        r.statusBayar === "BELUM_BAYAR" && "bg-red-100 text-red-800"
                                    )}
                                >
                                    {STATUS_BAYAR_LABEL[r.statusBayar] ?? r.statusBayar}
                                </span>
                            </div>
                            <p className="mt-1 text-xs text-subtle">Sisa: {rupiah(r.sisa)}</p>
                            <div className="mt-3 flex gap-2">
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    disabled={r.hasPayment}
                                    className="h-11 flex-1"
                                    onClick={() =>
                                        setDialog({
                                            type: "payment",
                                            order: { ...r.order, bayar: r.bayar, sisa: r.sisa, statusBayar: r.statusBayar, hasPayment: r.hasPayment },
                                            initialKind: "DP",
                                            initialAmount: r.order.downPayment ?? Math.round(r.order.totalAmount / 2),
                                        })
                                    }
                                >
                                    <Wallet className="size-4" /> DP masuk
                                </Button>
                                <Button
                                    type="button"
                                    size="sm"
                                    disabled={r.sisa <= 0}
                                    className="h-11 flex-1"
                                    onClick={() =>
                                        setDialog({
                                            type: "payment",
                                            order: { ...r.order, bayar: r.bayar, sisa: r.sisa, statusBayar: r.statusBayar, hasPayment: r.hasPayment },
                                            initialKind: "PELUNASAN",
                                            initialAmount: r.sisa,
                                        })
                                    }
                                >
                                    Lunas
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            </Card>

            <div className="grid gap-3 lg:grid-cols-2">
                <Card>
                    <h3 className="font-bold">Riwayat pembayaran</h3>
                    <ul className="mt-2 divide-y divide-line text-sm">
                        {payments.length === 0 && <li className="py-3 text-subtle">Belum ada catatan pembayaran.</li>}
                        {payments.slice(0, 12).map((p) => {
                            const order = orders.find((o) => o.id === p.orderId);
                            return (
                                <li key={p.id} className="flex items-start justify-between gap-2 py-2">
                                    <span>
                                        <span className="font-medium">{order?.orderCode ?? p.orderId}</span>
                                        <span className="block text-xs text-subtle">
                                            {tanggalWib(p.paidAt)} · {labelOf(PAYMENT_KIND_LABEL, p.kind, p.kind)} · {labelOf(PAYMENT_METHOD_LABEL, p.method, p.method ?? "-")}
                                            {p.note ? ` · ${p.note}` : ""}
                                        </span>
                                    </span>
                                    <span className="flex shrink-0 items-center gap-1">
                                        <span className={cn("font-semibold", p.kind === "REFUND" && "text-red-700")}>{rupiah(p.amount)}</span>
                                        <button
                                            type="button"
                                            onClick={() => setConfirmDelete({ type: "payment", id: p.id })}
                                            className="text-xs text-red-700 underline"
                                            aria-label="Batalkan pembayaran"
                                        >
                                            Batal
                                        </button>
                                    </span>
                                </li>
                            );
                        })}
                    </ul>
                </Card>
                <Card>
                    <div className="flex items-center justify-between">
                        <h3 className="font-bold">Pengeluaran</h3>
                        <Button type="button" size="sm" onClick={() => setDialog({ type: "expense" })}>
                            <Plus className="size-4" /> Tambah
                        </Button>
                    </div>
                    <ul className="mt-2 divide-y divide-line text-sm">
                        {expenses.length === 0 && <li className="py-3 text-subtle">Belum ada pengeluaran.</li>}
                        {expenses.slice(0, 10).map((e) => (
                            <li key={e.id} className="flex items-start justify-between gap-2 py-2">
                                <span>
                                    <span className="font-medium">{labelOf(EXPENSE_CATEGORY_LABEL, e.category, e.category)}</span>
                                    <span className="block text-xs text-subtle">
                                        {tanggalWib(e.spentAt)}
                                        {e.note ? ` · ${e.note}` : ""}
                                    </span>
                                </span>
                                <span className="flex shrink-0 items-center gap-1">
                                    <span className="font-semibold">{rupiah(e.amount)}</span>
                                    <button
                                        type="button"
                                        onClick={() => setConfirmDelete({ type: "expense", id: e.id })}
                                        className="text-xs text-red-700 underline"
                                        aria-label="Hapus pengeluaran"
                                    >
                                        Hapus
                                    </button>
                                </span>
                            </li>
                        ))}
                    </ul>
                </Card>
            </div>

            <div className="flex flex-wrap gap-2">
                <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                        const csv = buildCsv(report, expenses);
                        downloadCsv(`keuangan-${new Date().toISOString().slice(0, 10)}.csv`, csv);
                    }}
                >
                    <Download className="size-4" /> Unduh CSV
                </Button>
            </div>

            {dialog?.type === "payment" && (
                <Dialog open onClose={() => setDialog(null)} title={`Pembayaran ${dialog.order.orderCode}`}>
                    <FormPembayaran
                        order={dialog.order}
                        initialKind={dialog.initialKind}
                        initialAmount={dialog.initialAmount}
                        onClose={() => setDialog(null)}
                        onSaved={refresh}
                    />
                </Dialog>
            )}
            {dialog?.type === "expense" && (
                <Dialog open onClose={() => setDialog(null)} title="Catat pengeluaran">
                    <FormPengeluaran onClose={() => setDialog(null)} onSaved={refresh} />
                </Dialog>
            )}
            {confirmDelete && (
                <Dialog open onClose={() => setConfirmDelete(null)} title="Batalkan catatan?">
                    <p className="text-sm text-subtle">Catatan akan dihapus permanen. Pastikan ini memang salah.</p>
                    <div className="mt-3 flex gap-2">
                        <Button
                            type="button"
                            className="flex-1"
                            onClick={() => {
                                const fd = new FormData();
                                fd.set("id", confirmDelete.id);
                                startTransition(async () => {
                                    if (confirmDelete.type === "payment") await deletePayment(fd);
                                    else await deleteExpense(fd);
                                    setConfirmDelete(null);
                                    refresh();
                                });
                            }}
                        >
                            Ya, hapus
                        </Button>
                        <Button type="button" variant="outline" onClick={() => setConfirmDelete(null)}>
                            Batal
                        </Button>
                    </div>
                </Dialog>
            )}
        </div>
    );
}

function csvCell(value: string | number): string {
    let s = String(value);
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
}

function buildCsv(report: KeuanganReport, expenses: PengeluaranBaris[]): string {
    const lines: string[] = [];
    lines.push(["HWest Florist - Keuangan", report.label].map(csvCell).join(","));
    lines.push(["Uang masuk", report.masuk].map(csvCell).join(","));
    lines.push(["Pengeluaran", report.keluar].map(csvCell).join(","));
    lines.push(["Selisih", report.selisih].map(csvCell).join(","));
    lines.push(["Sisa tagihan", report.sisaTagihan].map(csvCell).join(","));
    lines.push("");
    lines.push(["Metode bayar", "Masuk", "Refund"].map(csvCell).join(","));
    for (const m of report.byMethod) lines.push([labelOf(PAYMENT_METHOD_LABEL, m.method), m.masuk, m.refund].map(csvCell).join(","));
    lines.push("");
    lines.push(["Produk", "Qty", "Jumlah"].map(csvCell).join(","));
    for (const p of report.byProduct) lines.push([p.name, p.qty, p.jumlah].map(csvCell).join(","));
    lines.push("");
    lines.push(["Tanggal", "Masuk", "Keluar"].map(csvCell).join(","));
    for (const d of report.daily) lines.push([d.date, d.masuk, d.keluar].map(csvCell).join(","));
    lines.push("");
    lines.push(["Tanggal", "Kategori", "Nominal", "Catatan"].map(csvCell).join(","));
    for (const e of expenses) lines.push([tanggalWib(e.spentAt), labelOf(EXPENSE_CATEGORY_LABEL, e.category, e.category), e.amount, e.note ?? ""].map(csvCell).join(","));
    return lines.join("\r\n");
}

function downloadCsv(filename: string, csv: string) {
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}
