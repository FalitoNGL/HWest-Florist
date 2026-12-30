export const STATUS_BAYAR_LABEL = {
    LUNAS: "Lunas",
    DP: "DP",
    BELUM_BAYAR: "Belum bayar",
} as const;

export type StatusBayarLabel = keyof typeof STATUS_BAYAR_LABEL;

export const PAYMENT_METHOD_LABEL: Record<string, string> = {
    TRANSFER_BANK: "Transfer bank",
    QRIS: "QRIS",
    TUNAI: "Tunai",
};

export const PAYMENT_KIND_LABEL: Record<string, string> = {
    DP: "DP",
    PELUNASAN: "Pelunasan",
    REFUND: "Refund",
};

export const EXPENSE_CATEGORY_LABEL: Record<string, string> = {
    BAHAN_BUNGA: "Bahan bunga",
    PAPAN_CETAK: "Papan & cetak",
    TRANSPORT: "Transport",
    GAJI: "Gaji",
    LAIN_LAIN: "Lain-lain",
};

export const ORDER_STATUS_LABEL: Record<string, string> = {
    PENDING_PAYMENT: "Belum bayar",
    PAID: "Lunas",
    DESIGN_DRAFT: "Desain draft",
    WAITING_APPROVAL: "Menunggu persetujuan",
    IN_PRODUCTION: "Dalam produksi",
    READY_TO_SHIP: "Siap kirim",
    ON_DELIVERY: "Sedang diantar",
    COMPLETED: "Selesai",
    CANCELLED: "Dibatalkan",
};

export function labelOf(map: Record<string, string>, value: string | null | undefined, fallback = "Lain-lain"): string {
    if (!value) return fallback;
    return map[value] ?? value;
}
