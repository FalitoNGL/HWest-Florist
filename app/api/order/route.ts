import { NextResponse } from "next/server";
import { createOrderRecord } from "@/lib/orders";
import { getClientIp } from "@/lib/request-ip";

/**
 * POST /api/order — daftar/API pesanan (JSON).
 * Melewati layanan yang sama dengan form /order: honeypot, batas per IP persisten, Zod, Prisma, notifikasi.
 */
export async function POST(request: Request) {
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
        optionUkuran: data.optionUkuran ?? "",
        fulfillment: data.fulfillment ?? "",
        deliveryLatitude: data.deliveryLatitude ?? "",
        deliveryLongitude: data.deliveryLongitude ?? "",
        mapInput: data.mapInput ?? "",
        paymentMethod: data.paymentMethod ?? "",
        paymentOption: data.paymentOption ?? "",
        website: data.website ?? data.honeypot ?? "",
    };

    const ip = getClientIp(request.headers);
    const result = await createOrderRecord(input, { ip });
    if (!result.success) {
        const limited = result.error.startsWith("Terlalu banyak pesanan");
        return NextResponse.json(
            { success: false, error: result.error, fieldErrors: result.fieldErrors },
            { status: limited ? 429 : 400 }
        );
    }
    return NextResponse.json(
        { success: true, orderId: result.orderId, orderCode: result.orderCode, waUrl: result.waUrl },
        { status: 201 }
    );
}
