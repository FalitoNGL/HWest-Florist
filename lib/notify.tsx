import { Resend } from "resend";
import OrderEmail from "@/components/emails/order-email";
import { formatDateTime, formatRupiah } from "./format";
import { sendAdminPush } from "./push";
import type { SerializedOrder } from "./types";

/**
 * Notifikasi pesanan baru: email (Resend) + webhook n8n.
 * Semua kegagalan ditangkap di sini agar tidak menggagalkan pesanan.
 * Saat RESEND_API_KEY / ADMIN_EMAIL / N8N_WEBHOOK_URL kosong, tidak ada yang dikirim.
 */
export async function notifyNewOrder(order: SerializedOrder): Promise<void> {
    const code = order.orderCode ?? order.id.slice(0, 8).toUpperCase();
    const items = order.items.map((item) => ({
        name: item.itemName,
        quantity: item.quantity,
        price: item.price,
    }));

    const apiKey = process.env.RESEND_API_KEY;
    const adminEmail = process.env.ADMIN_EMAIL;
    if (apiKey && adminEmail) {
        try {
            const resend = new Resend(apiKey);
            await resend.emails.send({
                from: process.env.RESEND_FROM || "HWest Florist <onboarding@resend.dev>",
                to: [adminEmail],
                subject: `Pesanan baru ${code} - ${order.customerName ?? order.recipientName}`,
                react: OrderEmail({
                    orderCode: code,
                    customerName: order.customerName ?? order.recipientName,
                    recipientName: order.recipientName,
                    deliveryTime: formatDateTime(order.deliveryTime),
                    totalAmount: order.totalAmount,
                    items,
                }),
            });
        } catch (error) {
            console.error("Email notifikasi gagal:", error instanceof Error ? error.message : error);
        }
    }

    // Notifikasi Web Push ke perangkat admin; gagal kirim tidak menggagalkan pesanan.
    try {
        await sendAdminPush(order);
    } catch (error) {
        console.error("Notifikasi push gagal:", error instanceof Error ? error.message : error);
    }

    const webhookUrl = process.env.N8N_WEBHOOK_URL;
    if (webhookUrl) {
        try {
            await fetch(webhookUrl, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                signal: AbortSignal.timeout(8000),
                body: JSON.stringify({
                    event: "new_order",
                    orderId: order.id,
                    orderCode: code,
                    timestamp: new Date().toISOString(),
                    customer: {
                        name: order.customerName,
                        phone: order.customerPhone,
                    },
                    recipient: {
                        name: order.recipientName,
                        phone: order.recipientPhone,
                        address: order.deliveryAddress,
                    },
                    category: order.category,
                    items: items.map((item) => ({
                        name: item.name,
                        quantity: item.quantity,
                        price: formatRupiah(item.price),
                    })),
                    totalAmount: order.totalAmount,
                    delivery: {
                        time: order.deliveryTime,
                        greetingType: order.items[0]?.greetingType ?? null,
                        targetName: order.items[0]?.targetName ?? null,
                        senderName: order.items[0]?.senderName ?? null,
                        cardMessage: order.items[0]?.cardMessage ?? null,
                        budget: order.budget,
                        theme: order.theme,
                        notes: order.notes,
                    },
                }),
            });
        } catch (error) {
            console.error("Webhook n8n gagal:", error instanceof Error ? error.message : error);
        }
    }
}
