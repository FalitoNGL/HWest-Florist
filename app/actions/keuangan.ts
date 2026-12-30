"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import { fieldErrorsFrom } from "@/lib/validation";
import { downPaymentAmount } from "@/lib/payment";

export type KeuanganResult = { ok: true } | { ok: false; error: string; fieldErrors?: Record<string, string> };

const paymentSchema = z.object({
    orderId: z.string().min(1),
    amount: z.coerce.number().finite().positive("Nominal harus lebih dari 0").max(100_000_000),
    kind: z.enum(["DP", "PELUNASAN", "REFUND"]),
    method: z.string().trim().max(30).optional().default(""),
    paidAt: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal tidak valid").optional().default(""),
    note: z.string().trim().max(300).optional().default(""),
});

const expenseSchema = z.object({
    amount: z.coerce.number().finite().positive("Nominal harus lebih dari 0").max(1_000_000_000),
    category: z.enum(["BAHAN_BUNGA", "PAPAN_CETAK", "TRANSPORT", "GAJI", "LAIN_LAIN"]),
    spentAt: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal tidak valid").optional().default(""),
    note: z.string().trim().max(300).optional().default(""),
});

function tanggalServer(value: string): Date {
    const [y, m, d] = value.split("-").map(Number);
    // 12.00 WIB supaya tanggal tetap di hari yang sama di semua zona.
    return new Date(Date.UTC(y, m - 1, d, 5, 0, 0));
}

export async function recordPayment(_prev: KeuanganResult | null, formData: FormData): Promise<KeuanganResult> {
    await requireAdmin();
    const parsed = paymentSchema.safeParse({
        orderId: formData.get("orderId") ?? "",
        amount: formData.get("amount") ?? "",
        kind: formData.get("kind") ?? "",
        method: formData.get("method") ?? "",
        paidAt: formData.get("paidAt") ?? "",
        note: formData.get("note") ?? "",
    });
    if (!parsed.success) return { ok: false, error: "Periksa kembali data pembayaran.", fieldErrors: fieldErrorsFrom(parsed.error) };
    const d = parsed.data;

    const order = await prisma.order.findUnique({ where: { id: d.orderId }, select: { id: true, totalAmount: true, downPayment: true, paymentMethod: true } });
    if (!order) return { ok: false, error: "Pesanan tidak ditemukan." };

    const method = d.method || order.paymentMethod || "TRANSFER_BANK";
    const paidAt = d.paidAt ? tanggalServer(d.paidAt) : new Date();

    // Validasi: DP tidak boleh melebihi DP seharusnya, pelunasan tidak boleh melebihi sisa tagihan.
    const catatan = await prisma.payment.aggregate({ where: { orderId: order.id, kind: { in: ["DP", "PELUNASAN"] } }, _sum: { amount: true } });
    const catatanRefund = await prisma.payment.aggregate({ where: { orderId: order.id, kind: "REFUND" }, _sum: { amount: true } });
    const sudah = Number(catatan._sum.amount ?? 0) - Number(catatanRefund._sum.amount ?? 0);
    const total = Number(order.totalAmount);
    if (d.kind === "DP") {
        const maks = order.downPayment ? Number(order.downPayment) : downPaymentAmount(total);
        if (d.amount > maks + 0.005) return { ok: false, error: `DP tidak boleh lebih dari ${Math.round(maks).toLocaleString("id-ID")}` };
    }
    if (d.kind === "PELUNASAN") {
        if (d.amount > total - sudah + 0.005) return { ok: false, error: "Pelunasan melebihi sisa tagihan." };
    }
    if (d.kind === "REFUND" && d.amount > sudah + 0.005) return { ok: false, error: "Refund melebihi pembayaran yang ada." };

    await prisma.payment.create({
        data: {
            orderId: order.id,
            amount: d.amount,
            kind: d.kind,
            method,
            paidAt,
            note: d.note || null,
        },
    });
    revalidatePath("/admin/keuangan");
    return { ok: true };
}

export async function deletePayment(formData: FormData): Promise<KeuanganResult> {
    await requireAdmin();
    const id = String(formData.get("id") ?? "");
    if (!id) return { ok: false, error: "Data tidak valid." };
    await prisma.payment.delete({ where: { id } }).catch(() => null);
    revalidatePath("/admin/keuangan");
    return { ok: true };
}

export async function saveExpense(_prev: KeuanganResult | null, formData: FormData): Promise<KeuanganResult> {
    await requireAdmin();
    const parsed = expenseSchema.safeParse({
        amount: formData.get("amount") ?? "",
        category: formData.get("category") ?? "",
        spentAt: formData.get("spentAt") ?? "",
        note: formData.get("note") ?? "",
    });
    if (!parsed.success) return { ok: false, error: "Periksa kembali data pengeluaran.", fieldErrors: fieldErrorsFrom(parsed.error) };
    const d = parsed.data;
    await prisma.expense.create({
        data: {
            amount: d.amount,
            category: d.category,
            spentAt: tanggalServer(d.spentAt || new Date().toISOString().slice(0, 10)),
            note: d.note || null,
        },
    });
    revalidatePath("/admin/keuangan");
    return { ok: true };
}

export async function updateExpense(formData: FormData): Promise<KeuanganResult> {
    await requireAdmin();
    const id = String(formData.get("id") ?? "");
    const amount = Number(formData.get("amount"));
    const category = String(formData.get("category") ?? "") as ExpenseCategory_;
    if (!id || !Number.isFinite(amount) || amount <= 0) return { ok: false, error: "Data tidak valid." };
    const spentAt = String(formData.get("spentAt") ?? "");
    await prisma.expense.update({
        where: { id },
        data: {
            amount,
            category,
            spentAt: spentAt ? tanggalServer(spentAt) : new Date(),
            note: String(formData.get("note") ?? "") || null,
        },
    });
    revalidatePath("/admin/keuangan");
    return { ok: true };
}

type ExpenseCategory_ = "BAHAN_BUNGA" | "PAPAN_CETAK" | "TRANSPORT" | "GAJI" | "LAIN_LAIN";

export async function deleteExpense(formData: FormData): Promise<KeuanganResult> {
    await requireAdmin();
    const id = String(formData.get("id") ?? "");
    if (!id) return { ok: false, error: "Data tidak valid." };
    await prisma.expense.delete({ where: { id } }).catch(() => null);
    revalidatePath("/admin/keuangan");
    return { ok: true };
}
