import { Prisma } from "@prisma/client";
import { MAP_LINK_URL, STORE_ADDRESS } from "./constants";
import { prisma } from "./prisma";
import { PRODUCT_TYPE_LABELS, PRODUCT_TYPES, type OrderStatusValue, type ProductTypeValue } from "./constants";
import { formatDateTime, formatRupiah, whatsappLink } from "./format";
import { getSettings } from "./settings";
import { CLOSED_DATE_MESSAGE, isClosedDate } from "./closed-dates";
import { fieldErrorsFrom, orderInputSchema } from "./validation";
import { computeUnitPrice, resolveSelection } from "./price-options";
import { freeGandengFor, isGandengPromoItem, promoText } from "./promo";
import {
    FULFILLMENT_LABELS,
    isBoardType,
    mapLinkFor,
    PICKUP_BOARD_BLOCKED,
    parseMapInput,
    validateFulfillment,
    type FulfillmentValue,
} from "./fulfillment";
import { downPaymentAmount, isPaymentMethod, isPaymentOption, PAYMENT_METHOD_LABELS, PAYMENT_OPTION_LABELS, type PaymentMethodValue, type PaymentOptionValue } from "./payment";
import {
    isOutsideStoreHours,
    jakartaTimeString,
    leadGroupOf,
    OUTSIDE_HOURS_NOTE,
    validateDeliverySchedule,
} from "./schedule";
import { notifyNewOrder } from "./notify";
import { checkPersistentRateLimit } from "./rate-limit";
import type { SerializedOrder, TrackOrderView } from "./types";

export const orderInclude = {
    items: { include: { product: { select: { name: true, image: true } } } },
    delivery: true,
} satisfies Prisma.OrderInclude;

export type OrderWithRelations = Prisma.OrderGetPayload<{ include: typeof orderInclude }>;

export function serializeOrder(order: OrderWithRelations): SerializedOrder {
    return {
        id: order.id,
        orderCode: order.orderCode,
        totalAmount: Number(order.totalAmount),
        status: order.status as OrderStatusValue,
        customerName: order.customerName,
        customerPhone: order.customerPhone,
        recipientName: order.recipientName,
        recipientPhone: order.recipientPhone,
        deliveryAddress: order.deliveryAddress,
        deliveryTime: order.deliveryTime.toISOString(),
        fulfillment: order.fulfillment,
        deliveryLatitude: order.deliveryLatitude,
        deliveryLongitude: order.deliveryLongitude,
        paymentMethod: order.paymentMethod,
        paymentOption: order.paymentOption,
        downPayment: order.downPayment === null ? null : Number(order.downPayment),
        category: (order.category as ProductTypeValue | null) ?? null,
        budget: order.budget,
        theme: order.theme,
        notes: order.notes,
        designDraftUrl: order.designDraftUrl,
        createdAt: order.createdAt.toISOString(),
        updatedAt: order.updatedAt.toISOString(),
        items: order.items.map((item) => ({
            id: item.id,
            productId: item.productId,
            itemName: item.itemName ?? item.product?.name ?? "Produk",
            productImage: item.product?.image ?? null,
            quantity: item.quantity,
            bonusQuantity: item.bonusQuantity,
            price: Number(item.price),
            greetingType: item.greetingType,
            targetName: item.targetName,
            senderName: item.senderName,
            cardMessage: item.cardMessage,
            notes: item.notes,
        })),
        delivery: order.delivery
            ? {
                  proofPhotoUrl: order.delivery.proofPhotoUrl,
                  receiverName: order.delivery.receiverName,
                  arrivedTime: order.delivery.arrivedTime ? order.delivery.arrivedTime.toISOString() : null,
                  pickupTime: order.delivery.pickupTime ? order.delivery.pickupTime.toISOString() : null,
              }
            : null,
    };
}

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateOrderCode(): string {
    const bytes = crypto.getRandomValues(new Uint8Array(6));
    let out = "";
    for (let i = 0; i < bytes.length; i++) out += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
    return `HW-${out}`;
}

export function normalizeOrderCode(value: string): string {
    return value.trim().toUpperCase();
}

/** Pesan WhatsApp berisi semua isian penting + kode pesanan. */
export function buildOrderMessage(order: SerializedOrder): string {
    const lines: string[] = ["Halo HWest Florist, saya mau pesan lewat website.", ""];
    if (order.orderCode) lines.push(`Kode pesanan: ${order.orderCode}`);

    for (const item of order.items) {
        lines.push(`Produk: ${item.itemName}${item.quantity > 1 ? ` x${item.quantity}` : ""}`);
        if (item.bonusQuantity > 0) {
            lines.push(promoText(item.quantity));
        }
        if (item.notes) lines.push(`Pilihan: ${item.notes.replace(/\n/g, " · ")}`);
    }
    if (order.category) lines.push(`Kategori: ${PRODUCT_TYPE_LABELS[order.category]}`);

    if (order.totalAmount > 0) {
        lines.push(`Estimasi harga: ${formatRupiah(order.totalAmount)}`);
    } else {
        lines.push("Harga: mohon informasi harga");
    }

    lines.push(`Jadwal kirim: ${formatDateTime(order.deliveryTime)}`);
    // Jam kirim bebas; bila di luar jam buka toko, sebutkan agar dikonfirmasi.
    if (isOutsideStoreHours(jakartaTimeString(new Date(order.deliveryTime)))) {
        lines.push(OUTSIDE_HOURS_NOTE);
    }
    const first = order.items[0];
    if (first?.greetingType) lines.push(`Tulisan/ucapan: ${first.greetingType}`);
    if (first?.targetName) lines.push(`Teks utama: ${first.targetName}`);
    if (first?.senderName) lines.push(`Pengirim: ${first.senderName}`);
    if (first?.cardMessage) lines.push(`Kartu ucapan: ${first.cardMessage}`);
    if (order.theme) lines.push(`Tema: ${order.theme}`);
    if (order.budget) lines.push(`Budget: ${order.budget}`);
    if (order.notes) lines.push(`Catatan: ${order.notes}`);

    const fulfillmentLabel = FULFILLMENT_LABELS[order.fulfillment === "PICKUP" ? "PICKUP" : "DELIVERY"];
    lines.push("", `Penerimaan: ${fulfillmentLabel}`);
    if (order.fulfillment === "PICKUP") {
        lines.push("Diambil di toko HWest Florist.");
        lines.push(`Alamat toko: ${STORE_ADDRESS}`);
        lines.push(`Lokasi: ${MAP_LINK_URL}`);
    } else {
        lines.push("Data penerima:", `Nama: ${order.recipientName}`, `WhatsApp: ${order.recipientPhone}`, `Alamat: ${order.deliveryAddress}`);
        if (order.deliveryLatitude !== null && order.deliveryLongitude !== null) {
            lines.push(`Peta: ${mapLinkFor(order.deliveryLatitude, order.deliveryLongitude)}`);
        }
    }

    if (order.paymentMethod || order.paymentOption) {
        const method = isPaymentMethod(order.paymentMethod) ? PAYMENT_METHOD_LABELS[order.paymentMethod] : "Transfer bank";
        const option = isPaymentOption(order.paymentOption) ? PAYMENT_OPTION_LABELS[order.paymentOption] : PAYMENT_OPTION_LABELS.FULL;
        lines.push("", `Pembayaran: ${method} — ${option}`);
        if (order.paymentOption === "DP" && order.downPayment !== null) {
            lines.push(`DP yang perlu dibayar: ${formatRupiah(order.downPayment)} (sisa ${formatRupiah(order.totalAmount - order.downPayment)})`);
        }
    }

    if (order.customerName) {
        lines.push("", `Pemesan: ${order.customerName}${order.customerPhone ? ` (${order.customerPhone})` : ""}`);
    }
    return lines.join("\n");
}

export type CreateOrderResult =
    | {
          success: true;
          orderId: string;
          orderCode: string;
          waUrl: string;
          order: SerializedOrder;
      }
    | { success: false; error: string; fieldErrors?: Record<string, string> };

/**
 * Membuat pesanan dari input mentah (FormData objek atau JSON).
 * Validasi server dengan Zod; totalAmount & harga item diisi dari harga produk
 * (0 untuk permintaan custom yang harganya dikonfirmasi admin).
 */
/** Batas pesanan publik per IP (dipakai bersama oleh form /order dan /api/order). */
export const ORDER_RATE_LIMIT_MAX = 10;
export const ORDER_RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;

export async function createOrderRecord(
    input: Record<string, unknown>,
    options: { ip?: string } = {}
): Promise<CreateOrderResult> {
    // Honeypot: field "website" tersembunyi di form; bot yang mengisinya ditolak tanpa disimpan.
    const honeypot = typeof input.website === "string" ? input.website.trim() : "";
    if (honeypot) {
        return { success: false, error: "Pesanan tidak dapat diproses." };
    }

    // Batasi frekuensi per IP dengan penyimpanan database (bertahan di serverless).
    const ip = options.ip?.trim() || "lokal";
    const limit = await checkPersistentRateLimit("order", ip, ORDER_RATE_LIMIT_MAX, ORDER_RATE_LIMIT_WINDOW_MS);
    if (!limit.allowed) {
        return {
            success: false,
            error: "Terlalu banyak pesanan dari jaringan ini. Coba lagi beberapa menit lagi.",
        };
    }

    const parsed = orderInputSchema.safeParse(input);
    if (!parsed.success) {
        return {
            success: false,
            error: "Periksa kembali isian formulir.",
            fieldErrors: fieldErrorsFrom(parsed.error),
        };
    }
    const data = parsed.data;

    // 1. Produk / kategori
    let product: {
        id: string;
        name: string;
        price: Prisma.Decimal;
        type: string;
        isAvailable: boolean;
        outOfStock: boolean;
    } | null = null;
    if (data.productId) {
        product = await prisma.product.findUnique({
            where: { id: data.productId },
            select: { id: true, name: true, price: true, type: true, isAvailable: true, outOfStock: true },
        });
        if (!product) {
            return {
                success: false,
                error: "Produk tidak ditemukan.",
                fieldErrors: { productId: "Produk tidak ditemukan" },
            };
        }
        if (!product.isAvailable) {
            return {
                success: false,
                error: "Produk sedang tidak tersedia.",
                fieldErrors: { productId: "Produk sedang tidak tersedia" },
            };
        }
        if (product.outOfStock) {
            return {
                success: false,
                error: "Stok produk sedang habis. Tergantung stok, kami pastikan lewat WhatsApp.",
                fieldErrors: { productId: "Stok sedang habis, hubungi kami lewat WhatsApp" },
            };
        }
    }

    let category: ProductTypeValue | null = product ? (product.type as ProductTypeValue) : null;
    if (!category && data.category) {
        if ((PRODUCT_TYPES as readonly string[]).includes(data.category)) {
            category = data.category as ProductTypeValue;
        } else {
            return {
                success: false,
                error: "Kategori tidak valid.",
                fieldErrors: { category: "Kategori tidak valid" },
            };
        }
    }
    if (!category) {
        return {
            success: false,
            error: "Pilih produk atau kategori permintaan.",
            fieldErrors: { productId: "Pilih produk atau kategori permintaan" },
        };
    }

    // 2. Jadwal kirim (WIB, UTC+7) — aturan sama dengan client, lihat lib/schedule.ts
    const scheduleSettings = await getSettings();
    const scheduleErrors = validateDeliverySchedule(data.deliveryDate, data.deliveryTime, new Date(), {
        group: leadGroupOf(category) ?? "H1",
        cutoffTime: scheduleSettings.ORDER_CUTOFF_TIME,
    });
    // Tanggal tutup toko ditolak (form juga memeriksa daftar yang sama).
    const closed = await isClosedDate(data.deliveryDate);
    if (closed.closed) {
        scheduleErrors.deliveryDate = CLOSED_DATE_MESSAGE;
    }
    if (scheduleErrors.deliveryDate || scheduleErrors.deliveryTime) {
        return {
            success: false,
            error: scheduleErrors.deliveryDate ?? scheduleErrors.deliveryTime ?? "Jadwal kirim tidak valid.",
            fieldErrors: scheduleErrors,
        };
    }
    const deliveryTime = new Date(`${data.deliveryDate}T${data.deliveryTime}:00+07:00`);
    if (Number.isNaN(deliveryTime.getTime())) {
        return {
            success: false,
            error: "Jadwal kirim tidak valid.",
            fieldErrors: { deliveryDate: "Tanggal/jam tidak valid" },
        };
    }

    const quantity = data.quantity;

    // 2a. Diantar atau ambil di toko (alamat & titik peta)
    const rawFulfillment = data.fulfillment === "PICKUP" ? "PICKUP" : "DELIVERY";
    const pastedPoint = data.mapInput ? parseMapInput(data.mapInput) : null;
    const rawLat = pastedPoint?.lat ?? (data.deliveryLatitude ? Number(data.deliveryLatitude) : null);
    const rawLng = pastedPoint?.lng ?? (data.deliveryLongitude ? Number(data.deliveryLongitude) : null);
    const fulfillmentCheck = validateFulfillment({
        fulfillment: rawFulfillment,
        type: category,
        latitude: rawLat,
        longitude: rawLng,
    });
    if (!fulfillmentCheck.ok) {
        return {
            success: false,
            error: fulfillmentCheck.error ?? "Cara penerimaan tidak valid.",
            fieldErrors: { fulfillment: fulfillmentCheck.error ?? "Cara penerimaan tidak valid" },
        };
    }
    const fulfillment: FulfillmentValue = rawFulfillment;
    const deliveryAddress = data.deliveryAddress.trim();
    if (fulfillment === "DELIVERY" && deliveryAddress.length < 10) {
        return {
            success: false,
            error: "Alamat lengkap minimal 10 karakter.",
            fieldErrors: { deliveryAddress: "Alamat lengkap minimal 10 karakter" },
        };
    }
    const point = fulfillment === "DELIVERY" ? fulfillmentCheck.point ?? null : null;

    // Penerima: "Saya sendiri yang menerima", ambil di toko, atau papan bunga
    // tidak meminta nama/nomor penerima -> server mengisi dari data pemesan.
    const recipientSelf = data.recipientSelf === "1";
    const needsRecipientInput = fulfillment === "DELIVERY" && !recipientSelf && !isBoardType(category);
    if (needsRecipientInput && (!data.recipientName || !data.recipientPhone)) {
        return {
            success: false,
            error: "Nama dan nomor penerima wajib diisi, atau pilih 'Saya sendiri yang menerima'.",
            fieldErrors: {
                ...(!data.recipientName ? { recipientName: "Nama penerima wajib diisi" } : {}),
                ...(!data.recipientPhone ? { recipientPhone: "WhatsApp penerima wajib diisi" } : {}),
            },
        };
    }
    const recipientName = needsRecipientInput ? data.recipientName : data.customerName;
    const recipientPhone = needsRecipientInput ? data.recipientPhone : data.customerPhone;

    // 2b. Metode bayar & pilihan DP (bawaan: transfer bank, bayar penuh)
    const paymentMethod: PaymentMethodValue = isPaymentMethod(data.paymentMethod) ? data.paymentMethod : "TRANSFER_BANK";
    const paymentOption: PaymentOptionValue = isPaymentOption(data.paymentOption) ? data.paymentOption : "FULL";

    // Pilihan ukuran (harga tetap dari lib/price-options.ts), dihitung ulang di server.
    const productType = product ? (product.type as ProductTypeValue) : null;
    const selection = productType ? resolveSelection(productType, data.optionUkuran) : null;
    if (selection && !selection.ok) {
        return {
            success: false,
            error: "Pilihan ukuran tidak dikenal.",
            fieldErrors: { [selection.field]: selection.error },
        };
    }
    const optionParts: string[] = [];
    if (selection?.ok && selection.ukuran) optionParts.push(`Ukuran: ${selection.ukuran.label}`);
    if (leadGroupOf(productType ?? category) === "HOURS3") optionParts.push("Tergantung stok");
    const optionText = optionParts.join("; ");
    const unitPrice =
        product && productType
            ? computeUnitPrice(Number(product.price), productType, data.optionUkuran)
            : 0;
    const totalAmount = unitPrice * quantity;
    const downPayment = paymentOption === "DP" ? downPaymentAmount(totalAmount) : null;
    // Promo papan bunga: setiap 10 gandeng dibayar, gratis 1 gandeng.
    const bonusQuantity =
        productType && isGandengPromoItem(productType, data.optionUkuran) ? freeGandengFor(quantity) : 0;
    const itemName = product ? product.name : `Permintaan ${PRODUCT_TYPE_LABELS[category]}`;
    const itemNotes = optionText || null;

    // 3. Simpan (retry bila kode bentrok)
    let created: OrderWithRelations | null = null;
    let lastError: unknown = null;
    for (let attempt = 0; attempt < 5 && !created; attempt++) {
        const orderCode = generateOrderCode();
        try {
            created = await prisma.order.create({
                data: {
                    orderCode,
                    status: "PENDING_PAYMENT",
                    totalAmount,
                    customerName: data.customerName,
                    customerPhone: data.customerPhone,
                    category,
                    budget: data.budget || null,
                    theme: data.theme || null,
                    notes: data.notes || null,
                    recipientName,
                    recipientPhone,
                    deliveryAddress,
                    deliveryTime,
                    fulfillment,
                    deliveryLatitude: point?.lat ?? null,
                    deliveryLongitude: point?.lng ?? null,
                    paymentMethod,
                    paymentOption,
                    downPayment,
                    items: {
                        create: {
                            productId: product?.id ?? null,
                            itemName,
                            quantity,
                            bonusQuantity,
                            price: unitPrice,
                            greetingType: data.greetingType || null,
                            targetName: data.targetName || null,
                            senderName: data.senderName || null,
                            cardMessage: data.cardMessage || null,
                            notes: itemNotes,
                        },
                    },
                },
                include: orderInclude,
            });
        } catch (error) {
            lastError = error;
            const isUnique =
                error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
            if (!isUnique) break;
        }
    }

    if (!created) {
        console.error("Gagal menyimpan pesanan:", lastError);
        return { success: false, error: "Pesanan gagal disimpan. Coba lagi atau hubungi kami via WhatsApp." };
    }

    const order = serializeOrder(created);
    await notifyNewOrder(order);

    const waUrl = whatsappLink(scheduleSettings.WHATSAPP_NUMBER, buildOrderMessage(order));
    return { success: true, orderId: order.id, orderCode: order.orderCode ?? "", waUrl, order };
}

export type TrackOrderResult =
    | { success: true; data: TrackOrderView }
    | { success: false; error: string };

/**
 * Lacak pesanan: hanya status, jadwal, item, foto bukti.
 * Tanpa nomor telepon dan alamat lengkap.
 */
export async function findTrackOrder(rawCode: string): Promise<TrackOrderResult> {
    const code = normalizeOrderCode(rawCode);
    if (!code) return { success: false, error: "Kode pesanan wajib diisi." };
    if (code.length > 60) return { success: false, error: "Kode pesanan tidak valid." };

    const order = await prisma.order.findFirst({
        where: { OR: [{ orderCode: code }, { id: rawCode.trim() }] },
        include: orderInclude,
    });
    if (!order) {
        return { success: false, error: "Pesanan tidak ditemukan. Periksa kembali kode pesanan." };
    }

    return {
        success: true,
        data: {
            code: order.orderCode ?? order.id.slice(0, 8).toUpperCase(),
            status: order.status as OrderStatusValue,
            createdAt: order.createdAt.toISOString(),
            deliveryTime: order.deliveryTime.toISOString(),
            items: order.items.map((item) => ({
                id: item.id,
                name: item.itemName ?? item.product?.name ?? "Produk",
                quantity: item.quantity,
                greetingType: item.greetingType,
                targetName: item.targetName,
                senderName: item.senderName,
                cardMessage: item.cardMessage,
            })),
            proofPhotoUrl: order.delivery?.proofPhotoUrl ?? null,
            receiverName: order.delivery?.receiverName ?? null,
            arrivedTime: order.delivery?.arrivedTime ? order.delivery.arrivedTime.toISOString() : null,
        },
    };
}
