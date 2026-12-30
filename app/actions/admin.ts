"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import { updateSettings, type SettingKey } from "@/lib/settings";
import { completeOrderSchema, fieldErrorsFrom, orderPricingSchema, productInputSchema } from "@/lib/validation";
import { downPaymentAmount } from "@/lib/payment";
import { addClosedDate, removeClosedDate } from "@/lib/closed-dates";

export type AdminActionResult =
    | { ok: true }
    | { ok: false; error: string; fieldErrors?: Record<string, string> };

/** FormData -> objek string. Checkbox isAvailable: ada = true, tidak ada = false. */
function formDataToObject(formData: FormData): Record<string, string> {
    const out: Record<string, string> = {};
    formData.forEach((value, key) => {
        if (typeof value === "string") out[key] = value;
    });
    out.isAvailable = formData.get("isAvailable") === null ? "false" : "true";
    out.outOfStock = formData.get("outOfStock") === null ? "false" : "true";
    return out;
}

export async function saveProduct(
    _prev: AdminActionResult | null,
    formData: FormData
): Promise<AdminActionResult> {
    await requireAdmin();
    const parsed = productInputSchema.safeParse(formDataToObject(formData));
    if (!parsed.success) {
        return { ok: false, error: "Periksa kembali data produk.", fieldErrors: fieldErrorsFrom(parsed.error) };
    }
    const data = parsed.data;
    const payload = {
        name: data.name,
        description: data.description || null,
        price: data.price,
        image: data.image || null,
        type: data.type,
        isAvailable: data.isAvailable,
        outOfStock: data.outOfStock,
        stock: data.stock,
    };

    try {
        const id = formData.get("id");
        let productId = typeof id === "string" ? id : null;
        if (productId) {
            await prisma.product.update({ where: { id: productId }, data: payload });
        } else {
            const created = await prisma.product.create({ data: payload, select: { id: true } });
            productId = created.id;
        }
        revalidatePath("/admin/products");
        revalidatePath("/shop");
        revalidatePath("/galeri");
        if (productId) revalidatePath(`/product/${productId}`);
        revalidatePath("/", "layout");
        return { ok: true };
    } catch (error) {
        console.error("Simpan produk gagal:", error);
        return { ok: false, error: "Gagal menyimpan produk." };
    }
}

export async function deleteProduct(id: string): Promise<AdminActionResult> {
    await requireAdmin();
    try {
        await prisma.product.delete({ where: { id } });
        revalidatePath("/admin/products");
        revalidatePath("/shop");
        revalidatePath("/galeri");
        revalidatePath("/", "layout");
        return { ok: true };
    } catch (error) {
        console.error("Hapus produk gagal:", error);
        return { ok: false, error: "Gagal menghapus produk. Produk mungkin dipakai oleh pesanan." };
    }
}

export async function duplicateProduct(id: string): Promise<AdminActionResult> {
    await requireAdmin();
    try {
        const original = await prisma.product.findUnique({ where: { id } });
        if (!original) return { ok: false, error: "Produk tidak ditemukan." };
        await prisma.product.create({
            data: {
                name: `${original.name} (Salinan)`,
                description: original.description,
                price: original.price,
                image: original.image,
                type: original.type,
                isAvailable: original.isAvailable,
                outOfStock: original.outOfStock,
                stock: original.stock,
            },
        });
        revalidatePath("/admin/products");
        return { ok: true };
    } catch (error) {
        console.error("Duplikat produk gagal:", error);
        return { ok: false, error: "Gagal menduplikat produk." };
    }
}

export async function updateOrderStatus(orderId: string, newStatus: string): Promise<AdminActionResult> {
    await requireAdmin();
    const allowed = [
        "PENDING_PAYMENT",
        "PAID",
        "DESIGN_DRAFT",
        "WAITING_APPROVAL",
        "IN_PRODUCTION",
        "READY_TO_SHIP",
        "ON_DELIVERY",
        "COMPLETED",
        "CANCELLED",
    ];
    if (!allowed.includes(newStatus)) {
        return { ok: false, error: "Status tidak valid." };
    }
    try {
        await prisma.order.update({
            where: { id: orderId },
            data: { status: newStatus as never },
        });
        revalidatePath("/admin/dashboard");
        revalidatePath("/admin/orders");
        return { ok: true };
    } catch (error) {
        console.error("Ganti status pesanan gagal:", error);
        return { ok: false, error: "Gagal mengubah status pesanan." };
    }
}

/** Harga akhir: admin mengubah harga per item, total dihitung ulang. */
export async function updateOrderPricing(
    orderId: string,
    items: { id: string; price: number }[]
): Promise<AdminActionResult> {
    await requireAdmin();
    const parsed = orderPricingSchema.safeParse({ items });
    if (!parsed.success) {
        return { ok: false, error: "Harga tidak valid." };
    }
    try {
        const order = await prisma.order.findUnique({ where: { id: orderId }, include: { items: true } });
        if (!order) return { ok: false, error: "Pesanan tidak ditemukan." };

        const priceMap = new Map(parsed.data.items.map((item) => [item.id, item.price]));
        const validItems = order.items.filter((item) => priceMap.has(item.id));
        if (validItems.length !== order.items.length) {
            return { ok: false, error: "Item pesanan tidak cocok." };
        }

        const total = order.items.reduce((sum, item) => sum + (priceMap.get(item.id) ?? 0) * item.quantity, 0);
        // DP mengikuti total harga akhir.
        const downPayment = order.paymentOption === "DP" ? downPaymentAmount(total) : null;

        await prisma.$transaction([
            ...order.items.map((item) =>
                prisma.orderItem.update({
                    where: { id: item.id },
                    data: { price: priceMap.get(item.id) ?? 0 },
                })
            ),
            prisma.order.update({ where: { id: orderId }, data: { totalAmount: total, downPayment } }),
        ]);

        revalidatePath("/admin/dashboard");
        revalidatePath("/admin/orders");
        return { ok: true };
    } catch (error) {
        console.error("Simpan harga akhir gagal:", error);
        return { ok: false, error: "Gagal menyimpan harga akhir." };
    }
}

export async function completeOrder(
    orderId: string,
    proofPhotoUrl: string,
    receiverName = ""
): Promise<AdminActionResult> {
    await requireAdmin();
    const parsed = completeOrderSchema.safeParse({ proofPhotoUrl, receiverName });
    if (!parsed.success) {
        return { ok: false, error: "Foto bukti harus berupa URL gambar http(s)." };
    }
    try {
        await prisma.$transaction([
            prisma.delivery.upsert({
                where: { orderId },
                update: {
                    proofPhotoUrl: parsed.data.proofPhotoUrl,
                    receiverName: parsed.data.receiverName || null,
                    arrivedTime: new Date(),
                },
                create: {
                    orderId,
                    proofPhotoUrl: parsed.data.proofPhotoUrl,
                    receiverName: parsed.data.receiverName || null,
                    arrivedTime: new Date(),
                },
            }),
            prisma.order.update({ where: { id: orderId }, data: { status: "COMPLETED" } }),
        ]);
        revalidatePath("/admin/dashboard");
        revalidatePath("/admin/orders");
        return { ok: true };
    } catch (error) {
        console.error("Tandai selesai gagal:", error);
        return { ok: false, error: "Gagal menandai pesanan selesai." };
    }
}

export async function saveSettingsAction(
    _prev: AdminActionResult | null,
    formData: FormData
): Promise<AdminActionResult> {
    await requireAdmin();
    const values: Record<string, string> = {};
    formData.forEach((value, key) => {
        if (typeof value === "string" && key !== "id" && key !== "$ACTION_ID_") values[key] = value;
    });
    const result = await updateSettings(values);
    if (!result.ok) return { ok: false, error: result.error };
    return { ok: true };
}

export async function saveClosedDate(
    _prev: AdminActionResult | null,
    formData: FormData
): Promise<AdminActionResult> {
    await requireAdmin();
    const date = String(formData.get("date") ?? "").trim();
    const reason = String(formData.get("reason") ?? "");
    const result = await addClosedDate(date, reason);
    if (!result.ok) return { ok: false, error: result.error };
    revalidatePath("/admin/settings");
    revalidatePath("/order");
    return { ok: true };
}

export async function deleteClosedDate(date: string): Promise<AdminActionResult> {
    await requireAdmin();
    const result = await removeClosedDate(date);
    if (!result.ok) return { ok: false, error: result.error };
    revalidatePath("/admin/settings");
    revalidatePath("/order");
    return { ok: true };
}

export type { SettingKey };
