import type { ExpenseCategory, PaymentKind } from "@prisma/client";

export type Periode = "today" | "7d" | "month" | "last-month" | "custom";

export type FinanceOrder = {
    id: string;
    orderCode: string;
    status: string;
    totalAmount: number;
    downPayment: number | null;
    paymentOption: string | null;
    paymentMethod: string | null;
    customerName: string | null;
    createdAt: Date;
};

export type FinancePayment = {
    id: string;
    orderId: string;
    amount: number;
    kind: PaymentKind;
    method: string | null;
    paidAt: Date;
    note: string | null;
};

export type FinanceExpense = {
    id: string;
    amount: number;
    category: ExpenseCategory;
    spentAt: Date;
    note: string | null;
};

export type FinanceInput = {
    orders: FinanceOrder[];
    payments: FinancePayment[];
    expenses: FinanceExpense[];
    now: Date;
};

export type PeriodeRange = { start: Date; end: Date; label: string };

const WIB = "Asia/Jakarta";

/** Format tanggal ke WIB (YYYY-MM-DD). */
export function wibDate(input: Date | string): string {
    return new Intl.DateTimeFormat("en-CA", { timeZone: WIB, year: "numeric", month: "2-digit", day: "2-digit" }).format(
        new Date(input)
    );
}

function startOfWib(dateStr: string): Date {
    // 00.00 WIB = 17.00 UTC hari sebelumnya
    const [y, m, d] = dateStr.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d, 0, 0, 0) - 7 * 3600 * 1000);
}

/** Batas periode dalam WIB; end menutup seluruh hari terakhir. */
export function resolveRange(
    periode: Periode,
    customStart: string,
    customEnd: string,
    now: Date = new Date()
): PeriodeRange {
    const today = wibDate(now);
    const tomorrow = new Date(startOfWib(today).getTime() + 86400000);
    if (periode === "today") return { start: startOfWib(today), end: tomorrow, label: "Hari ini" };
    if (periode === "7d") {
        const start = new Date(startOfWib(today).getTime() - 6 * 86400000);
        return { start, end: tomorrow, label: "7 hari terakhir" };
    }
    if (periode === "month") {
        const [y, m] = today.split("-").map(Number);
        const start = startOfWib(`${y}-${String(m).padStart(2, "0")}-01`);
        const nextY = m === 12 ? y + 1 : y;
        const nextM = m === 12 ? 1 : m + 1;
        const end = startOfWib(`${nextY}-${String(nextM).padStart(2, "0")}-01`);
        return { start, end, label: "Bulan ini" };
    }
    if (periode === "last-month") {
        const [y, m] = today.split("-").map(Number);
        const prevY = m === 1 ? y - 1 : y;
        const prevM = m === 1 ? 12 : m - 1;
        const start = startOfWib(`${prevY}-${String(prevM).padStart(2, "0")}-01`);
        const nextY = prevM === 12 ? prevY + 1 : prevY;
        const nextM = prevM === 12 ? 1 : prevM + 1;
        const end = startOfWib(`${nextY}-${String(nextM).padStart(2, "0")}-01`);
        return { start, end, label: "Bulan lalu" };
    }
    const start = startOfWib(customStart || today);
    const end = startOfWib(customEnd || today);
    return { start, end: new Date(end.getTime() + 86400000), label: `Rentang ${customStart || today} – ${customEnd || today}` };
}

const PAID_STATUSES = new Set([
    "PAID",
    "DESIGN_DRAFT",
    "WAITING_APPROVAL",
    "IN_PRODUCTION",
    "READY_TO_SHIP",
    "ON_DELIVERY",
    "COMPLETED",
]);

export type StatusBayar = "LUNAS" | "DP" | "BELUM_BAYAR";

export type BarisPesanan = {
    orderCode: string;
    customerName: string;
    status: string;
    total: number;
    bayar: number;
    sisa: number;
    statusBayar: StatusBayar;
    hasPayment: boolean;
    sumber?: "catatan" | "status lama";
};

export type KeuanganReport = {
    label: string;
    masuk: number;
    keluar: number;
    selisih: number;
    sisaTagihan: number;
    byMethod: { method: string; masuk: number; refund: number }[];
    byProduct: { name: string; qty: number; jumlah: number }[];
    daily: { date: string; masuk: number; keluar: number }[];
    baris: BarisPesanan[];
    counts: { lunas: number; dp: number; belumBayar: number };
    jumlahTransaksi: number;
};

const r2 = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;

/** Pembayaran di periode: DP + pelunasan, refund mengurangi. */
export function computeFinance(input: FinanceInput, range: PeriodeRange): KeuanganReport {
    const inRange = (date: Date) => {
        const d = wibDate(date);
        return d >= wibDate(range.start) && d < wibDate(range.end);
    };

    const payments = input.payments.filter((p) => inRange(p.paidAt));
    const expenses = input.expenses.filter((e) => inRange(e.spentAt));

    let masuk = 0;
    let refund = 0;
    for (const p of payments) {
        if (p.kind === "REFUND") refund += p.amount;
        else masuk += p.amount;
    }
    // Data lama: pesanan berstatus bayar tanpa catatan pembayaran tetap dihitung
    // sebagai pemasukan (dihitung satu kali, berdasarkan tanggal pesanan).
    const hasCatatan = new Set(input.payments.map((p) => p.orderId));
    for (const order of input.orders) {
        if (hasCatatan.has(order.id)) continue;
        if (!PAID_STATUSES.has(order.status)) continue;
        const amount = order.paymentOption === "DP" ? order.downPayment ?? order.totalAmount : order.totalAmount;
        if (inRange(order.createdAt)) masuk += amount;
    }
    masuk = r2(masuk - refund);

    // Data lama: pesanan berstatus bayar tanpa catatan pembayaran tetap dihitung (tidak dobel).
    const paymentByOrder = new Map<string, FinancePayment[]>();
    for (const p of input.payments) {
        const list = paymentByOrder.get(p.orderId) ?? [];
        list.push(p);
        paymentByOrder.set(p.orderId, list);
    }

    const baris = input.orders.map((order) => {
        const list = paymentByOrder.get(order.id) ?? [];
        const catatan = list
            .filter((p) => p.kind === "DP" || p.kind === "PELUNASAN")
            .reduce((sum, p) => sum + p.amount, 0);
        const catatanRefund = list.filter((p) => p.kind === "REFUND").reduce((sum, p) => sum + p.amount, 0);
        let bayar = catatan - catatanRefund;
        let sumber = "catatan";
        if (list.length === 0 && PAID_STATUSES.has(order.status)) {
            bayar = order.paymentOption === "DP" ? order.downPayment ?? order.totalAmount : order.totalAmount;
            sumber = "status lama";
        }
        if (bayar < 0) bayar = 0;
        const sisa = Math.max(0, r2(order.totalAmount - bayar));
        const statusBayar: StatusBayar = bayar >= order.totalAmount - 0.005 ? "LUNAS" : bayar > 0 ? "DP" : "BELUM_BAYAR";
        return {
            orderCode: order.orderCode ?? order.id,
            customerName: order.customerName ?? "",
            status: order.status,
            total: r2(order.totalAmount),
            bayar: r2(bayar),
            sisa: r2(sisa),
            statusBayar,
            hasPayment: list.length > 0 || bayar > 0,
            sumber: sumber as "catatan" | "status lama",
        };
    });

    const sisaTagihan = r2(baris.reduce((sum, b) => sum + b.sisa, 0));

    // Rincian per metode bayar
    const methodMap = new Map<string, { masuk: number; refund: number }>();
    for (const p of payments) {
        const key = p.method ?? "Transfer bank";
        const cur = methodMap.get(key) ?? { masuk: 0, refund: 0 };
        if (p.kind === "REFUND") cur.refund += p.amount;
        else cur.masuk += p.amount;
        methodMap.set(key, cur);
    }
    const byMethod = [...methodMap.entries()]
        .map(([method, v]) => ({ method, masuk: r2(v.masuk), refund: r2(v.refund) }))
        .sort((a, b) => b.masuk - a.masuk);

    // Grafik harian
    const dayMap = new Map<string, { masuk: number; keluar: number }>();
    for (const p of payments) {
        const d = wibDate(p.paidAt);
        const cur = dayMap.get(d) ?? { masuk: 0, keluar: 0 };
        if (p.kind === "REFUND") cur.keluar += p.amount;
        else cur.masuk += p.amount;
        dayMap.set(d, cur);
    }
    for (const e of expenses) {
        const d = wibDate(e.spentAt);
        const cur = dayMap.get(d) ?? { masuk: 0, keluar: 0 };
        cur.keluar += e.amount;
        dayMap.set(d, cur);
    }
    const daily = [...dayMap.entries()]
        .map(([date, v]) => ({ date, masuk: r2(v.masuk), keluar: r2(v.keluar) }))
        .sort((a, b) => a.date.localeCompare(b.date));

    const counts = {
        lunas: baris.filter((b) => b.statusBayar === "LUNAS").length,
        dp: baris.filter((b) => b.statusBayar === "DP").length,
        belumBayar: baris.filter((b) => b.statusBayar === "BELUM_BAYAR").length,
    };

    return {
        label: range.label,
        masuk: r2(masuk),
        keluar: r2(expenses.reduce((s, e) => s + e.amount, 0)),
        selisih: r2(masuk - expenses.reduce((s, e) => s + e.amount, 0)),
        sisaTagihan,
        byMethod,
        byProduct: [],
        daily,
        baris: baris.sort((a, b) => a.orderCode.localeCompare(b.orderCode)),
        counts,
        jumlahTransaksi: payments.length + expenses.length,
    };
}

/** Versi dengan rincian produk (item per order). */
export type FinanceItem = { orderId: string; name: string; quantity: number; price: number };

export function computeFinanceWithItems(
    input: FinanceInput & { items?: FinanceItem[] },
    range: PeriodeRange
): KeuanganReport {
    const base = computeFinance(input, range);
    const payments = input.payments.filter((p) => {
        const d = wibDate(p.paidAt);
        return d >= wibDate(range.start) && d < wibDate(range.end);
    });
    const itemsByOrder = new Map<string, FinanceItem[]>();
    for (const it of input.items ?? []) {
        const list = itemsByOrder.get(it.orderId) ?? [];
        list.push(it);
        itemsByOrder.set(it.orderId, list);
    }
    // Qty = jumlah barang yang dipesan apa adanya (bukan alokasi pembayaran);
    // nominal tetap uang yang masuk, jadi pesanan DP menampilkan qty penuh.
    const paidOrderIds = new Set(payments.filter((p) => p.kind !== "REFUND").map((p) => p.orderId));
    const orderedQty = new Map<string, number>();
    for (const it of input.items ?? []) {
        if (!paidOrderIds.has(it.orderId)) continue;
        orderedQty.set(it.name, (orderedQty.get(it.name) ?? 0) + it.quantity);
    }
    // Alokasi pembayaran ke item proporsional harga (termasuk bonus dihitung terpisah).
    const prod = new Map<string, { qty: number; jumlah: number }>();
    for (const p of payments) {
        if (p.kind === "REFUND") continue;
        const items = itemsByOrder.get(p.orderId) ?? [];
        const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
        if (total <= 0) continue;
        for (const i of items) {
            const share = (p.amount * (i.price * i.quantity)) / total;
            const cur = prod.get(i.name) ?? { qty: 0, jumlah: 0 };
            cur.jumlah += share;
            prod.set(i.name, cur);
        }
    }
    return {
        ...base,
        byProduct: [...prod.entries()]
            .map(([name, v]) => ({ name, qty: orderedQty.get(name) ?? 0, jumlah: r2(v.jumlah) }))
            .sort((a, b) => b.jumlah - a.jumlah),
    };
}
