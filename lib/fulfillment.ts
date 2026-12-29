import { BOARD_TYPES, type ProductTypeValue } from "./constants";

/**
 * Diantar atau ambil di toko.
 * - Ambil di toko: alamat tidak perlu; tidak tersedia untuk papan bunga.
 * - Diantar: alamat lengkap wajib dan titik peta wajib (Batam dan sekitarnya).
 */
export const FULFILLMENT_VALUES = ["DELIVERY", "PICKUP"] as const;
export type FulfillmentValue = (typeof FULFILLMENT_VALUES)[number];

export const FULFILLMENT_LABELS: Record<FulfillmentValue, string> = {
    DELIVERY: "Diantar",
    PICKUP: "Ambil di toko",
};

export const PICKUP_NOTE = "Ambil sendiri di toko. Alamat pengiriman tidak perlu diisi.";
export const DELIVERY_MAP_NOTE = "Geser pin ke lokasi antar, atau tempel link/koordinat Google Maps.";
export const PICKUP_BOARD_BLOCKED = "Papan bunga tidak bisa diambil di toko; pilih Diantar.";

/** Koordinat toko HWest Florist (Sagulung, Batam). */
export const STORE_LAT = 1.0368035989532196;
export const STORE_LNG = 103.96205267482874;

/** Batas wilayah layanan: Batam dan sekitarnya. */
export const BATAM_BOUNDS = { minLat: 0.85, maxLat: 1.25, minLng: 103.55, maxLng: 104.35 };

export function isFulfillment(value: string | null | undefined): value is FulfillmentValue {
    return typeof value === "string" && (FULFILLMENT_VALUES as readonly string[]).includes(value);
}

/** Papan bunga wajib diantar (tidak bisa diambil di toko). */
export function isBoardType(type: ProductTypeValue | null | undefined): boolean {
    return Boolean(type && BOARD_TYPES.includes(type));
}

export function isInBatam(lat: number, lng: number): boolean {
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
    return (
        lat >= BATAM_BOUNDS.minLat &&
        lat <= BATAM_BOUNDS.maxLat &&
        lng >= BATAM_BOUNDS.minLng &&
        lng <= BATAM_BOUNDS.maxLng
    );
}

export type ParsedPoint = { lat: number; lng: number };

const COORD_PAIR = /(-?\d{1,2}\.\d{3,})\s*[,;\s]\s*(-?\d{1,3}\.\d{3,})/;

/**
 * Baca titik dari teks bebas: "1.03, 103.96" atau link Google Maps
 * (…/@lat,lng…, …?q=lat,lng, …!3dlat!4dlng).
 * Mengembalikan null bila tidak ada koordinat yang bisa dibaca.
 */
export function parseMapInput(raw: string): ParsedPoint | null {
    const text = raw.trim();
    if (!text) return null;

    // Format link dengan penanda !3dLAT!4dLNG (paling akurat).
    const bang = /!3d(-?\d{1,2}\.\d{3,})!4d(-?\d{1,3}\.\d{3,})/.exec(text);
    if (bang) {
        const lat = Number(bang[1]);
        const lng = Number(bang[2]);
        if (isValidPoint(lat, lng)) return { lat, lng };
    }

    // Format /@lat,lng,15z
    const at = /@(-?\d{1,2}\.\d{3,}),(-?\d{1,3}\.\d{3,})/.exec(text);
    if (at) {
        const lat = Number(at[1]);
        const lng = Number(at[2]);
        if (isValidPoint(lat, lng)) return { lat, lng };
    }

    // Pasangan koordinat biasa (termasuk ?q=lat,lng).
    const pair = COORD_PAIR.exec(text);
    if (pair) {
        const lat = Number(pair[1]);
        const lng = Number(pair[2]);
        if (isValidPoint(lat, lng)) return { lat, lng };
    }

    return null;
}

function isValidPoint(lat: number, lng: number): boolean {
    return Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}

/** Tautan Google Maps untuk sebuah titik. */
export function mapLinkFor(lat: number, lng: number): string {
    return `https://www.google.com/maps/search/?api=1&query=${lat.toFixed(6)},${lng.toFixed(6)}`;
}

export type FulfillmentCheck = {
    ok: boolean;
    error?: string;
    /** Titik yang sudah dipakai (null untuk PICKUP). */
    point?: ParsedPoint | null;
};

/**
 * Validasi pilihan penerimaan + titik peta.
 * - PICKUP tidak boleh untuk papan bunga.
 * - DELIVERY wajib punya titik di Batam dan sekitarnya.
 */
export function validateFulfillment(input: {
    fulfillment: string;
    type: ProductTypeValue | null;
    latitude?: number | null;
    longitude?: number | null;
}): FulfillmentCheck {
    const fulfillment: FulfillmentValue = isFulfillment(input.fulfillment) ? input.fulfillment : "DELIVERY";

    if (fulfillment === "PICKUP") {
        if (isBoardType(input.type)) {
            return { ok: false, error: PICKUP_BOARD_BLOCKED };
        }
        return { ok: true, point: null };
    }

    const lat = typeof input.latitude === "number" ? input.latitude : Number(input.latitude);
    const lng = typeof input.longitude === "number" ? input.longitude : Number(input.longitude);
    if (input.latitude === null || input.latitude === undefined || input.longitude === null || input.longitude === undefined) {
        return { ok: false, error: "Titik peta alamat antar wajib ditandai." };
    }
    if (!isValidPoint(lat, lng)) {
        return { ok: false, error: "Titik peta tidak valid." };
    }
    if (!isInBatam(lat, lng)) {
        return { ok: false, error: "Titik peta harus berada di Batam dan sekitarnya." };
    }
    return { ok: true, point: { lat, lng } };
}
