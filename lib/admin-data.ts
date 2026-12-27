import { prisma } from "./prisma";
import { orderInclude, serializeOrder } from "./orders";
import type { DashboardAnalytics, SerializedOrder } from "./types";
import type { OrderStatusValue } from "./constants";

export async function getAdminOrders(): Promise<SerializedOrder[]> {
    const orders = await prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        include: orderInclude,
    });
    return orders.map(serializeOrder);
}

export async function getAdminOrder(id: string): Promise<SerializedOrder | null> {
    try {
        const order = await prisma.order.findUnique({ where: { id }, include: orderInclude });
        return order ? serializeOrder(order) : null;
    } catch {
        return null;
    }
}

export async function getDashboardAnalytics(): Promise<DashboardAnalytics> {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [monthOrders, monthItems, pendingCount, totalOrders] = await Promise.all([
        prisma.order.findMany({
            where: { createdAt: { gte: startOfMonth }, status: { not: "CANCELLED" } },
            select: { totalAmount: true },
        }),
        prisma.orderItem.findMany({
            where: { order: { createdAt: { gte: startOfMonth }, status: { not: "CANCELLED" } } },
            include: { product: { select: { name: true } } },
        }),
        prisma.order.count({
            where: {
                status: {
                    in: ["PENDING_PAYMENT", "PAID", "DESIGN_DRAFT", "WAITING_APPROVAL", "IN_PRODUCTION", "READY_TO_SHIP", "ON_DELIVERY"],
                },
            },
        }),
        prisma.order.count(),
    ]);

    const revenue = monthOrders.reduce((sum, order) => sum + Number(order.totalAmount), 0);

    const counts = new Map<string, number>();
    for (const item of monthItems) {
        const name = item.itemName ?? item.product?.name ?? "Produk";
        counts.set(name, (counts.get(name) ?? 0) + item.quantity);
    }
    let bestSeller: string | null = null;
    let bestSellerQty = 0;
    for (const [name, qty] of counts) {
        if (qty > bestSellerQty) {
            bestSeller = name;
            bestSellerQty = qty;
        }
    }

    return {
        revenue,
        ordersCount: monthOrders.length,
        bestSeller,
        bestSellerQty,
        pendingCount,
        totalOrders,
    };
}

export type { OrderStatusValue };
