import { z } from "zod";
import { ORDER_STATUSES, PRODUCT_TYPES } from "./constants";

export function fieldErrorsFrom(error: z.ZodError): Record<string, string> {
    const out: Record<string, string> = {};
    for (const issue of error.issues) {
        const key = issue.path.join(".") || "form";
        if (!out[key]) out[key] = issue.message;
    }
    return out;
}

const phoneSchema = z
    .string()
    .trim()
    .regex(/^[0-9+\-\s()]{8,20}$/, "Nomor WhatsApp tidak valid (8-20 digit)");

const optionalText = (max: number) => z.string().trim().max(max, `Maksimal ${max} karakter`).optional().default("");

export const orderInputSchema = z.object({
    productId: z.string().trim().max(100).optional().default(""),
    category: z.string().trim().max(50).optional().default(""),
    customerName: z.string().trim().min(1, "Nama pemesan wajib diisi").max(100, "Nama terlalu panjang"),
    customerPhone: phoneSchema,
    // Penerima boleh kosong: "Saya sendiri yang menerima" atau ambil di toko
    // memakai data pemesan. Server mengisi dari customer bila kosong.
    recipientName: z.string().trim().max(100, "Nama terlalu panjang").optional().default(""),
    recipientPhone: phoneSchema.optional().default(""),
    recipientSelf: z.string().trim().max(5).optional().default("0"),
    // Alamat wajib hanya untuk pesanan diantar; diperiksa di lib/orders setelah cara penerimaan diketahui.
    deliveryAddress: z.string().trim().max(500, "Alamat terlalu panjang").optional().default(""),
    fulfillment: optionalText(20),
    // Angka boleh dikirim sebagai number (API JSON) atau string (form).
    deliveryLatitude: z.preprocess(
        (value) => (value === null || value === undefined ? "" : String(value)),
        z.string().trim().max(30)
    ).optional().default(""),
    deliveryLongitude: z.preprocess(
        (value) => (value === null || value === undefined ? "" : String(value)),
        z.string().trim().max(30)
    ).optional().default(""),
    mapInput: optionalText(500),
    deliveryDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal kirim tidak valid"),
    deliveryTime: z.string().trim().regex(/^\d{2}:\d{2}$/, "Jam kirim tidak valid"),
    quantity: z.preprocess(
        (value) => (value === "" || value === null || value === undefined ? 1 : value),
        z.coerce.number().int("Jumlah harus angka bulat").min(1, "Minimal 1").max(50, "Maksimal 50")
    ),
    budget: optionalText(100),
    theme: optionalText(200),
    greetingType: optionalText(100),
    targetName: optionalText(150),
    senderName: optionalText(150),
    cardMessage: optionalText(500),
    notes: optionalText(500),
    optionUkuran: optionalText(50),
    paymentMethod: optionalText(30),
    paymentOption: optionalText(20),
});

export type OrderInput = z.infer<typeof orderInputSchema>;

export const loginSchema = z.object({
    password: z.string().min(1, "Password wajib diisi").max(200),
});

export const productInputSchema = z.object({
    name: z.string().trim().min(2, "Nama produk minimal 2 karakter").max(150),
    description: z.string().trim().max(2000, "Deskripsi terlalu panjang").optional().default(""),
    price: z.coerce.number().min(0, "Harga tidak boleh negatif").max(999_999_999, "Harga terlalu besar"),
    image: z.string().trim().max(500).optional().default(""),
    type: z.enum(PRODUCT_TYPES, { message: "Kategori tidak valid" }),
    isAvailable: z.preprocess((value) => value === "on" || value === "true" || value === true, z.boolean()),
    outOfStock: z.preprocess((value) => value === "on" || value === "true" || value === true, z.boolean()),
    stock: z.preprocess(
        (value) => (value === "" || value === null || value === undefined ? 0 : value),
        z.coerce.number().int().min(0).max(100000)
    ),
});

export type ProductInput = z.infer<typeof productInputSchema>;

export const orderPricingSchema = z.object({
    items: z
        .array(
            z.object({
                id: z.string().min(1),
                price: z.coerce.number().min(0, "Harga tidak boleh negatif").max(999_999_999),
            })
        )
        .min(1, "Item pesanan kosong"),
});

export const completeOrderSchema = z.object({
    proofPhotoUrl: z
        .string()
        .trim()
        .min(1, "URL foto bukti wajib diisi")
        .max(1000)
        .refine((value) => /^https?:\/\//.test(value), "Foto bukti harus berupa URL http(s), bukan base64"),
    receiverName: z.string().trim().max(120).optional().default(""),
});

export const statusSchema = z.enum(ORDER_STATUSES);
