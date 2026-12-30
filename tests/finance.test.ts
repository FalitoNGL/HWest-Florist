import { describe, expect, it } from "vitest";
import {
    computeFinanceWithItems,
    resolveRange,
    wibDate,
    type FinanceExpense,
    type FinanceInput,
    type FinanceOrder,
    type FinancePayment,
} from "@/lib/finance";
import type { ExpenseCategory, PaymentKind } from "@prisma/client";

const now = new Date("2026-12-30T08:00:00+07:00"); // Rabu 30 Des 2026, 08.00 WIB

function order(id: string, total: number, opts: Partial<{ downPayment: number; paymentOption: string; status: string }> = {}) {
    return {
        id,
        orderCode: `HW-${id}`,
        status: opts.status ?? "PENDING_PAYMENT",
        totalAmount: total,
        downPayment: opts.downPayment ?? null,
        paymentOption: opts.paymentOption ?? "FULL",
        paymentMethod: "TRANSFER_BANK",
        customerName: `Pesan ${id}`,
        createdAt: new Date("2026-12-01T00:00:00+07:00"),
    };
}

function payment(id: string, orderId: string, amount: number, kind: PaymentKind, at: string, method: string | null = "TRANSFER_BANK") {
    return { id, orderId, amount, kind, method, paidAt: new Date(at), note: null };
}

function expense(id: string, amount: number, category: ExpenseCategory, at: string) {
    return { id, amount, category, spentAt: new Date(at), note: null };
}

function input(
    orders: FinanceOrder[],
    payments: FinancePayment[],
    expenses: FinanceExpense[] = []
): FinanceInput {
    return { orders, payments, expenses, now };
}

describe("keuangan: periode WIB", () => {
    it("hari ini memakai batas WIB, bukan UTC", () => {
        const range = resolveRange("today", "", "", new Date("2026-12-30T23:30:00+07:00"));
        expect(wibDate(range.start)).toBe("2026-12-30");
        // end eksklusif: tengah malam hari berikutnya (WIB)
        expect(wibDate(range.end)).toBe("2026-12-31");
        // 23.30 WIB = 16.30 UTC hari yang sama, bukan besok.
        expect(range.start.toISOString()).toBe("2026-12-29T17:00:00.000Z");
    });

    it("7 hari mencakup 7 hari termasuk hari ini", () => {
        const range = resolveRange("7d", "", "", now);
        expect(wibDate(range.start)).toBe("2026-12-24");
        expect(wibDate(range.end)).toBe("2026-12-31");
    });

    it("bulan lalu dan rentang bebas", () => {
        const last = resolveRange("last-month", "", "", now);
        expect(wibDate(last.start)).toBe("2026-11-01");
        expect(wibDate(last.end)).toBe("2026-12-01");
        const custom = resolveRange("custom", "2026-12-01", "2026-12-31", now);
        expect(wibDate(custom.start)).toBe("2026-12-01");
        expect(wibDate(custom.end)).toBe("2027-01-01"); // menutup 31 Des sepenuhnya
    });
});

describe("keuangan: hitungan DP, pelunasan, refund", () => {
    const orders = [order("A", 1_000_000, { downPayment: 500_000, paymentOption: "DP" }), order("B", 400_000)];
    const payments = [
        payment("p1", "A", 500_000, "DP", "2026-12-28T10:00:00+07:00"),
        payment("p2", "A", 500_000, "PELUNASAN", "2026-12-29T10:00:00+07:00"),
        payment("p3", "B", 100_000, "PELUNASAN", "2026-12-30T10:00:00+07:00"),
        payment("p4", "A", 100_000, "REFUND", "2026-12-30T11:00:00+07:00"),
    ];
    const expenses = [expense("e1", 250_000, "BAHAN_BUNGA", "2026-12-29T09:00:00+07:00")];

    it("masuk = DP + pelunasan - refund; keluar = pengeluaran; selisih", () => {
        const range = resolveRange("month", "", "", now);
        const report = computeFinanceWithItems(input(orders, payments, expenses), range);
        expect(report.masuk).toBe(1_000_000); // 500rb + 500rb + 100rb - 100rb refund
        expect(report.keluar).toBe(250_000);
        expect(report.selisih).toBe(750_000);
    });

    it("status per pesanan: lunas, DP, belum bayar", () => {
        const range = resolveRange("month", "", "", now);
        const report = computeFinanceWithItems(input(orders, payments, expenses), range);
        const byCode = Object.fromEntries(report.baris.map((b) => [b.orderCode, b]));
        expect(byCode["HW-A"].statusBayar).toBe("DP"); // 500+500-100 = 900 dari total 1.000.000
        expect(byCode["HW-A"].sisa).toBe(100_000);
        expect(byCode["HW-B"].statusBayar).toBe("DP");
    });
});

describe("keuangan: data lama tidak hilang dan tidak dobel", () => {
    it("pesanan berstatus bayar tanpa catatan dihitung sekali", () => {
        const orders = [order("L", 750_000, { status: "COMPLETED" }), order("P", 300_000, { status: "PENDING_PAYMENT" })];
        const range = resolveRange("month", "", "", now);
        const report = computeFinanceWithItems(input(orders, [], []), range);
        expect(report.masuk).toBe(750_000); // hanya yang berstatus bayar
        const l = report.baris.find((b) => b.orderCode === "HW-L")!;
        const p = report.baris.find((b) => b.orderCode === "HW-P")!;
        expect(l.bayar).toBe(750_000);
        expect(l.statusBayar).toBe("LUNAS");
        expect(p.bayar).toBe(0);
        expect(p.statusBayar).toBe("BELUM_BAYAR");
    });

    it("pesanan DP lama memakai downPayment, bukan total", () => {
        const orders = [order("D", 1_000_000, { status: "IN_PRODUCTION", downPayment: 400_000, paymentOption: "DP" })];
        const range = resolveRange("month", "", "", now);
        const report = computeFinanceWithItems(input(orders, [], []), range);
        expect(report.masuk).toBe(400_000);
        expect(report.baris[0].statusBayar).toBe("DP");
        expect(report.sisaTagihan).toBe(600_000);
    });

    it("tidak dobel bila ada catatan dan status lama", () => {
        const orders = [order("X", 1_000_000, { status: "PAID" })];
        const payments = [payment("q1", "X", 1_000_000, "PELUNASAN", "2026-12-20T10:00:00+07:00")];
        const range = resolveRange("month", "", "", now);
        const report = computeFinanceWithItems(input(orders, payments, []), range);
        expect(report.masuk).toBe(1_000_000);
        expect(report.baris[0].sumber).toBe("catatan");
    });
});

describe("keuangan: batas tanggal", () => {
    it("pembayaran di luar rentang tidak ikut", () => {
        const orders = [order("A", 500_000)];
        const payments = [
            payment("p1", "A", 100_000, "DP", "2026-12-01T10:00:00+07:00"), // di luar bulan Des? tetap Des
            payment("p2", "A", 200_000, "DP", "2026-11-30T23:59:00+07:00"), // Nov
        ];
        const range = resolveRange("month", "", "", now);
        const report = computeFinanceWithItems(input(orders, payments, []), range);
        expect(report.masuk).toBe(100_000);
    });

    it("transaksi terakhir hari masuk (23.59 WIB)", () => {
        const orders = [order("A", 500_000)];
        const payments = [payment("p1", "A", 500_000, "PELUNASAN", "2026-12-31T23:59:00+07:00")];
        const range = resolveRange("custom", "2026-12-01", "2026-12-31", now);
        const report = computeFinanceWithItems(input(orders, payments, []), range);
        expect(report.masuk).toBe(500_000);
    });
});

describe("keuangan: sisa nyata dan qty produk", () => {
    const items = [{ orderId: "A", name: "Buket Bunga Segar", quantity: 2, price: 75_000 }];

    it("DP lalu pelunasan penuh menjadi LUNAS dengan sisa 0", () => {
        const orders = [order("A", 150_000, { downPayment: 75_000, paymentOption: "DP" })];
        const payments = [
            payment("p1", "A", 75_000, "DP", "2026-12-28T10:00:00+07:00"),
            payment("p2", "A", 75_000, "PELUNASAN", "2026-12-29T10:00:00+07:00"),
        ];
        const report = computeFinanceWithItems({ orders, payments, expenses: [], items, now }, resolveRange("month", "", "", now));
        const b = report.baris[0];
        expect(b.bayar).toBe(150_000);
        expect(b.sisa).toBe(0);
        expect(b.statusBayar).toBe("LUNAS");
        expect(b.hasPayment).toBe(true);
    });

    it("tanpa catatan DP, downPayment tidak dianggap bayar; Lunas penuh tetap LUNAS", () => {
        const orders = [order("B", 150_000, { downPayment: 75_000 })];
        const itemsB = [{ orderId: "B", name: "Buket Bunga Segar", quantity: 2, price: 75_000 }];
        const sebelum = computeFinanceWithItems({ orders, payments: [], expenses: [], items: itemsB, now }, resolveRange("month", "", "", now));
        expect(sebelum.baris[0]?.bayar).toBe(0);
        expect(sebelum.baris[0]?.sisa).toBe(150_000);
        expect(sebelum.baris[0]?.statusBayar).toBe("BELUM_BAYAR");

        const sesudah = computeFinanceWithItems(
            { orders, payments: [payment("p3", "B", 150_000, "PELUNASAN", "2026-12-29T10:00:00+07:00")], expenses: [], items: itemsB, now },
            resolveRange("month", "", "", now)
        );
        expect(sesudah.baris[0]?.statusBayar).toBe("LUNAS");
        expect(sesudah.baris[0]?.sisa).toBe(0);
    });
});

describe("keuangan: qty produk adalah qty pesanan", () => {
    it("DP saja menampilkan qty penuh dan nominal yang masuk", () => {
        const orders = [order("C", 150_000, { downPayment: 75_000, paymentOption: "DP" })];
        const payments = [payment("p4", "C", 75_000, "DP", "2026-12-28T10:00:00+07:00")];
        const itemsC = [{ orderId: "C", name: "Buket Bunga Segar", quantity: 2, price: 75_000 }];
        const report = computeFinanceWithItems(
            { orders, payments, expenses: [], items: itemsC, now },
            resolveRange("month", "", "", now)
        );
        expect(report.byProduct[0]?.qty).toBe(2);
        expect(report.byProduct[0]?.jumlah).toBe(75_000);
        expect(report.baris[0]?.statusBayar).toBe("DP");
    });
});

describe("keuangan: rincian per metode dan produk", () => {
    it("mengelompokkan per metode dan alokasi produk proporsional", () => {
        const orders = [order("A", 1_000_000)];
        const payments = [
            payment("p1", "A", 600_000, "DP", "2026-12-28T10:00:00+07:00", "QRIS"),
            payment("p2", "A", 400_000, "PELUNASAN", "2026-12-29T10:00:00+07:00", "TRANSFER_BANK"),
        ];
        const range = resolveRange("month", "", "", now);
        const report = computeFinanceWithItems(
            { ...input(orders, payments, []), items: [{ orderId: "A", name: "Bunga Meja", quantity: 2, price: 250_000 }] },
            range
        );
        expect(report.byMethod.find((m) => m.method === "QRIS")?.masuk).toBe(600_000);
        expect(report.byMethod.find((m) => m.method === "TRANSFER_BANK")?.masuk).toBe(400_000);
        expect(report.byProduct[0]?.name).toBe("Bunga Meja");
        expect(report.byProduct[0]?.jumlah).toBe(1_000_000);
    });
});
