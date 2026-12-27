"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { createOrderRecord, type CreateOrderResult } from "@/lib/orders";
import { getClientIp } from "@/lib/request-ip";

export type OrderFormState = CreateOrderResult | null;

/**
 * Server action form /order.
 * Validasi, anti-spam (honeypot + batas per IP), dan penyimpanan dilakukan di lib/orders.
 */
export async function createOrder(_prevState: OrderFormState, formData: FormData): Promise<OrderFormState> {
    const raw: Record<string, unknown> = {};
    formData.forEach((value, key) => {
        if (typeof value === "string") raw[key] = value;
    });
    const ip = getClientIp(await headers());
    const result = await createOrderRecord(raw, { ip });
    if (result.success) {
        revalidatePath("/admin/dashboard");
        revalidatePath("/admin/orders");
    }
    return result;
}
