"use server";

import { revalidatePath } from "next/cache";
import { createOrderRecord, type CreateOrderResult } from "@/lib/orders";

export type OrderFormState = CreateOrderResult | null;

/**
 * Server action form /order.
 * Validasi dan penyimpanan dilakukan di lib/orders (Zod + Prisma).
 */
export async function createOrder(_prevState: OrderFormState, formData: FormData): Promise<OrderFormState> {
    const raw: Record<string, unknown> = {};
    formData.forEach((value, key) => {
        if (typeof value === "string") raw[key] = value;
    });
    const result = await createOrderRecord(raw);
    if (result.success) {
        revalidatePath("/admin/dashboard");
        revalidatePath("/admin/orders");
    }
    return result;
}
