import { sendNotification, setVapidDetails } from "web-push";
import { prisma } from "./prisma";
import { safeAdminPath } from "./safe-redirect";
import { formatRupiah, formatShortDateTime } from "./format";
import type { SerializedOrder, SerializedOrderItem } from "./types";

/**
 * Notifikasi admin lewat Web Push (PWA).
 * Isi notifikasi: nominal, item pertama, jadwal/fulfillment, kode, dan link detail.
 * Tanpa data pribadi pelanggan. Kegagalan kirim tidak pernah
 * menggagalkan pesanan: semua error ditangkap di sini.
 * Bila VAPID belum diisi di .env, tidak ada yang dikirim.
 */
export function pushConfigured(): boolean {
    return Boolean(process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY);
}

export function pushPublicKey(): string {
    return process.env.VAPID_PUBLIC_KEY ?? "";
}

function configure(): boolean {
    if (!pushConfigured()) return false;
    setVapidDetails(
        process.env.VAPID_SUBJECT || "mailto:admin@hwestflorist.shop",
        process.env.VAPID_PUBLIC_KEY as string,
        process.env.VAPID_PRIVATE_KEY as string
    );
    return true;
}

export type PushOrder = Pick<
    SerializedOrder,
    "id" | "orderCode" | "totalAmount" | "deliveryTime" | "fulfillment"
> & {
    items: Pick<SerializedOrderItem, "itemName">[];
};

/** Isi notifikasi: tanpa nama/nomor/alamat/catatan pelanggan. */
export function pushPayload(order: PushOrder): string {
    const code = order.orderCode ?? order.id.slice(0, 8).toUpperCase();
    const first = order.items[0]?.itemName?.trim() || "Item";
    const itemSummary = order.items.length > 1 ? `${first} +${order.items.length - 1} item` : first;
    const mode = order.fulfillment === "PICKUP" ? "Ambil" : "Antar";
    const schedule = formatShortDateTime(order.deliveryTime);
    const amount = formatRupiah(order.totalAmount).replace("Rp ", "Rp");
    const url =
        safeAdminPath(`/admin/orders?order=${encodeURIComponent(order.id)}`) ?? "/admin/orders";

    return JSON.stringify({
        title: `Pesanan baru · ${amount}`,
        body: `${itemSummary}\n${mode}: ${schedule} · ${code}`,
        orderCode: code,
        url,
        tag: order.id,
    });
}

export type PushResult = { sent: number; failed: number; skipped: boolean };

/** Kirim notifikasi ke semua perangkat admin yang terdaftar. */
export async function sendAdminPush(order: PushOrder): Promise<PushResult> {
    if (!configure()) return { sent: 0, failed: 0, skipped: true };

    let subscriptions: { endpoint: string; p256dh: string; auth: string }[] = [];
    try {
        subscriptions = await prisma.pushSubscription.findMany({
            select: { endpoint: true, p256dh: true, auth: true },
        });
    } catch (error) {
        console.error("Gagal membaca langganan push:", error instanceof Error ? error.message : error);
        return { sent: 0, failed: 0, skipped: true };
    }

    const payload = pushPayload(order);
    let sent = 0;
    let failed = 0;

    for (const sub of subscriptions) {
        try {
            await sendNotification(
                { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
                payload,
                { TTL: 3600 }
            );
            sent += 1;
        } catch (error) {
            failed += 1;
            const status = (error as { statusCode?: number }).statusCode;
            // 404/410: langganan sudah tidak berlaku, hapus agar tidak dicoba terus.
            if (status === 404 || status === 410) {
                try {
                    await prisma.pushSubscription.deleteMany({ where: { endpoint: sub.endpoint } });
                } catch {
                    // abaikan kegagalan pembersihan
                }
            }
            console.error("Kirim push gagal:", error instanceof Error ? error.message : error);
        }
    }

    return { sent, failed, skipped: false };
}
