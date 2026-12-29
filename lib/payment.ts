import { DP_PERCENT } from "./constants";

export const PAYMENT_METHOD_VALUES = ["TRANSFER_BANK", "QRIS", "TUNAI"] as const;
export type PaymentMethodValue = (typeof PAYMENT_METHOD_VALUES)[number];

export const PAYMENT_METHOD_LABELS: Record<PaymentMethodValue, string> = {
    TRANSFER_BANK: "Transfer bank",
    QRIS: "QRIS",
    TUNAI: "Tunai",
};

export const PAYMENT_OPTION_VALUES = ["FULL", "DP"] as const;
export type PaymentOptionValue = (typeof PAYMENT_OPTION_VALUES)[number];

export const PAYMENT_OPTION_LABELS: Record<PaymentOptionValue, string> = {
    FULL: "Bayar penuh",
    DP: `DP ${DP_PERCENT}%`,
};

export function isPaymentMethod(value: string | null | undefined): value is PaymentMethodValue {
    return typeof value === "string" && (PAYMENT_METHOD_VALUES as readonly string[]).includes(value);
}

export function isPaymentOption(value: string | null | undefined): value is PaymentOptionValue {
    return typeof value === "string" && (PAYMENT_OPTION_VALUES as readonly string[]).includes(value);
}

/** Nominal DP: 50% dari total, dibulatkan ke rupiah terdekat. */
export function downPaymentAmount(total: number): number {
    if (!Number.isFinite(total) || total <= 0) return 0;
    return Math.round((total * DP_PERCENT) / 100);
}
