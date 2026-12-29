import { prisma } from "./prisma";
import { orderInclude, serializeOrder } from "./orders";
import type { DashboardAnalytics, SerializedOrder } from "./types";
import type { OrderStatusValue } from "./constants";
import { PAID_STATUSES } from "./constants";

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

export async function getDashboardAnalytics(now: Date = new Date()): Promise<DashboardAnalytics> {
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const monthScope = { createdAt: { gte: startOfMonth } };
    const paidWhere = { ...monthScope, status: { in: PAID_STATUSES } } as const;

    const [paidOrders, paidItems, unpaidOrders, pendingCount, totalOrders] = await Promise.all([
        prisma.order.findMany({
            where: paidWhere,
            select: { totalAmount: true },
        }),
        prisma.orderItem.findMany({
            where: { order: paidWhere },
            include: { product: { select: { name: true } } },
        }),
        prisma.order.aggregate({
            where: { ...monthScope, status: "PENDING_PAYMENT" },
            _sum: { totalAmount: true },
            _count: { _all: true },
        }),
        prisma.order.count({
            where: { status: { notIn: ["COMPLETED", "CANCELLED"] } },
        }),
        prisma.order.count(),
    ]);

    const revenue = paidOrders.reduce((sum, order) => sum + Number(order.totalAmount), 0);

    const counts = new Map<string, number>();
    for (const item of paidItems) {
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
        ordersCount: paidOrders.length,
        bestSeller,
        bestSellerQty,
        pendingCount,
        totalOrders,
        unpaidEstimate: Number(unpaidOrders._sum.totalAmount ?? 0),
        unpaidOrdersCount: unpaidOrders._count._all,
    };
}

export type { OrderStatusValue };
