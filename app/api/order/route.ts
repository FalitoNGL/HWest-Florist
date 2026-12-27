import { NextResponse } from "next/server";
import { createOrderRecord } from "@/lib/orders";
import { checkRateLimit } from "@/lib/rate-limit";

/** POST /api/order — daftar/API pesanan (JSON). Validasi Zod, simpan, notifikasi. */
export async function POST(request: Request) {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "lokal";
    const limit = checkRateLimit("order-api", ip, 10, 10 * 60 * 1000);
    if (!limit.allowed) {
        return NextResponse.json(
            { success: false, error: "Terlalu banyak pesanan. Coba lagi beberapa menit lagi." },
            { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
        );
    }

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ success: false, error: "Body JSON tidak valid." }, { status: 400 });
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return NextResponse.json({ success: false, error: "Body harus berupa objek." }, { status: 400 });
    }

    const data = body as Record<string, unknown>;
    const input: Record<string, unknown> = {
        productId: data.productId ?? "",
        category: data.category ?? data.productType ?? "",
        customerName: data.customerName ?? data.name ?? "",
        customerPhone: data.customerPhone ?? data.phone ?? "",
        recipientName: data.recipientName ?? "",
        recipientPhone: data.recipientPhone ?? "",
        deliveryAddress: data.deliveryAddress ?? "",
        deliveryDate: data.deliveryDate ?? "",
        deliveryTime: data.deliveryTime ?? "",
        quantity: data.quantity ?? 1,
        budget: data.budget ?? "",
        theme: data.theme ?? "",
        greetingType: data.greetingType ?? "",
        targetName: data.targetName ?? "",
        senderName: data.senderName ?? "",
        cardMessage: data.cardMessage ?? data.message ?? "",
        notes: data.notes ?? "",
    };

    const result = await createOrderRecord(input);
    if (!result.success) {
        return NextResponse.json({ success: false, error: result.error, fieldErrors: result.fieldErrors }, { status: 400 });
    }
    return NextResponse.json(
        { success: true, orderId: result.orderId, orderCode: result.orderCode, waUrl: result.waUrl },
        { status: 201 }
    );
}
