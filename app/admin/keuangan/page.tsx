import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import { computeFinanceWithItems, resolveRange, type Periode } from "@/lib/finance";
import { KeuanganDashboard } from "@/components/admin/keuangan/keuangan-dashboard";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

const PERIODE_OPTIONS: { value: Periode; label: string }[] = [
    { value: "today", label: "Hari ini" },
    { value: "7d", label: "7 hari" },
    { value: "month", label: "Bulan ini" },
    { value: "last-month", label: "Bulan lalu" },
    { value: "custom", label: "Rentang bebas" },
];

export default async function HalamanKeuangan({
    searchParams,
}: {
    searchParams: Promise<{ periode?: string; dari?: string; sampai?: string }>;
}) {
    await requireAdmin();
    const sp = await searchParams;
    const periode = (PERIODE_OPTIONS.some((o) => o.value === sp.periode) ? sp.periode : "month") as Periode;
    const range = resolveRange(periode, sp.dari ?? "", sp.sampai ?? "");

    const [orders, payments, expenses] = await Promise.all([
        prisma.order.findMany({
            orderBy: { createdAt: "desc" },
            select: {
                id: true,
                orderCode: true,
                totalAmount: true,
                downPayment: true,
                paymentMethod: true,
                paymentOption: true,
                status: true,
                customerName: true,
                createdAt: true,
                items: { select: { id: true, itemName: true, quantity: true, price: true } },
            },
        }),
        prisma.payment.findMany({ orderBy: { paidAt: "desc" }, select: { id: true, orderId: true, amount: true, kind: true, method: true, paidAt: true, note: true } }),
        prisma.expense.findMany({ orderBy: { spentAt: "desc" }, select: { id: true, amount: true, category: true, spentAt: true, note: true } }),
    ]);

    const report = computeFinanceWithItems(
        {
            orders: orders.map((o) => ({
                id: o.id,
                orderCode: o.orderCode ?? o.id,
                status: o.status,
                totalAmount: Number(o.totalAmount),
                downPayment: o.downPayment ? Number(o.downPayment) : null,
                paymentOption: o.paymentOption,
                paymentMethod: o.paymentMethod,
                customerName: o.customerName,
                createdAt: o.createdAt,
            })),
            payments: payments.map((p) => ({
                id: p.id,
                orderId: p.orderId,
                amount: Number(p.amount),
                kind: p.kind,
                method: p.method,
                paidAt: p.paidAt,
                note: p.note,
            })),
            expenses: expenses.map((e) => ({ id: e.id, amount: Number(e.amount), category: e.category, spentAt: e.spentAt, note: e.note })),
            items: orders.flatMap((o) => o.items.map((i) => ({ orderId: o.id, name: i.itemName ?? `Item ${o.orderCode ?? o.id}`, quantity: i.quantity, price: Number(i.price) }))),
            now: new Date(),
        },
        range
    );

    const ordersBaris = orders.map((o) => ({
        id: o.id,
        orderCode: o.orderCode ?? o.id,
        totalAmount: Number(o.totalAmount),
        downPayment: o.downPayment ? Number(o.downPayment) : null,
        paymentMethod: o.paymentMethod,
        paymentOption: o.paymentOption,
        status: o.status,
    }));

    const expensesBaris = expenses.map((e) => ({ id: e.id, amount: Number(e.amount), category: e.category, spentAt: e.spentAt, note: e.note }));

    return (
        <div className="space-y-4">
            <div>
                <h1 className="text-2xl font-bold">Keuangan</h1>
                <p className="mt-1 text-sm text-subtle">Catat pembayaran dan pengeluaran; status lunas/DP/dihitung dari catatan ini.</p>
            </div>

            <form method="get" className="surface-card flex flex-wrap items-end gap-2 p-3">
                <div>
                    <label htmlFor="periode" className="text-xs font-semibold text-subtle">Periode</label>
                    <select id="periode" name="periode" defaultValue={periode} className="mt-1 flex h-11 rounded-btn border border-line bg-surface px-3 text-base text-ink">
                        {PERIODE_OPTIONS.map((o) => (
                            <option key={o.value} value={o.value}>{o.label}</option>
                        ))}
                    </select>
                </div>
                {periode === "custom" && (
                    <>
                        <div>
                            <label htmlFor="dari" className="text-xs font-semibold text-subtle">Dari</label>
                            <input id="dari" name="dari" type="date" defaultValue={sp.dari ?? ""} className="mt-1 flex h-11 rounded-btn border border-line bg-surface px-3 text-base text-ink" />
                        </div>
                        <div>
                            <label htmlFor="sampai" className="text-xs font-semibold text-subtle">Sampai</label>
                            <input id="sampai" name="sampai" type="date" defaultValue={sp.sampai ?? ""} className="mt-1 flex h-11 rounded-btn border border-line bg-surface px-3 text-base text-ink" />
                        </div>
                    </>
                )}
                <Button type="submit">Terapkan</Button>
            </form>

            <KeuanganDashboard
                report={report}
                orders={ordersBaris}
                expenses={expensesBaris}
                payments={payments.map((p) => ({
                    id: p.id,
                    orderId: p.orderId,
                    amount: Number(p.amount),
                    kind: p.kind,
                    method: p.method,
                    paidAt: p.paidAt,
                    note: p.note,
                }))}
                range={range}
            />
        </div>
    );
}
