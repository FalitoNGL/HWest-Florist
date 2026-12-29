import type { ProductTypeValue } from "./constants";

export type PublicProduct = {
    id: string;
    name: string;
    description: string | null;
    price: number;
    image: string | null;
    type: ProductTypeValue;
    isAvailable: boolean;
    stock: number;
    outOfStock: boolean;
    createdAt: string;
    isSamplePhoto: boolean;
};

export type SerializedOrderItem = {
    id: string;
    productId: string | null;
    itemName: string;
    productImage: string | null;
    quantity: number;
    bonusQuantity: number;
    price: number;
    greetingType: string | null;
    targetName: string | null;
    senderName: string | null;
    cardMessage: string | null;
    notes: string | null;
};

export type SerializedDelivery = {
    proofPhotoUrl: string | null;
    receiverName: string | null;
    arrivedTime: string | null;
    pickupTime: string | null;
};

export type SerializedOrder = {
    id: string;
    orderCode: string | null;
    totalAmount: number;
    status: import("./constants").OrderStatusValue;
    customerName: string | null;
    customerPhone: string | null;
    recipientName: string;
    recipientPhone: string;
    deliveryAddress: string;
    deliveryTime: string;
    fulfillment: "DELIVERY" | "PICKUP";
    deliveryLatitude: number | null;
    deliveryLongitude: number | null;
    paymentMethod: string | null;
    paymentOption: string | null;
    downPayment: number | null;
    category: ProductTypeValue | null;
    budget: string | null;
    theme: string | null;
    notes: string | null;
    designDraftUrl: string | null;
    createdAt: string;
    updatedAt: string;
    items: SerializedOrderItem[];
    delivery: SerializedDelivery | null;
};

export type TrackItemView = {
    id: string;
    name: string;
    quantity: number;
    greetingType: string | null;
    targetName: string | null;
    senderName: string | null;
    cardMessage: string | null;
};

export type TrackOrderView = {
    code: string;
    status: import("./constants").OrderStatusValue;
    createdAt: string;
    deliveryTime: string;
    items: TrackItemView[];
    proofPhotoUrl: string | null;
    receiverName: string | null;
    arrivedTime: string | null;
};

export type DashboardAnalytics = {
    revenue: number;
    ordersCount: number;
    bestSeller: string | null;
    bestSellerQty: number;
    pendingCount: number;
    totalOrders: number;
    /** Total nilai pesanan yang belum dibayar (status PENDING_PAYMENT) bulan ini. */
    unpaidEstimate: number;
    unpaidOrdersCount: number;
};
