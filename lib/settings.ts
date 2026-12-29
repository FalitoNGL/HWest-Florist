import { revalidatePath } from "next/cache";
import { prisma } from "./prisma";
import { requireAdmin } from "./session";
import { DEFAULT_WA_NUMBER, STORE_ADDRESS, STORE_HOURS, STORE_NAME } from "./constants";
import { SETTING_KEYS, SETTING_LABELS, isSettingKey, type SettingKey, type StoreSettings } from "./settings-keys";

export { SETTING_KEYS, SETTING_LABELS, isSettingKey };
export type { SettingKey, StoreSettings };

/**
 * Server-only: baca pengaturan publik (hanya key yang diizinkan).
 * Key sensitif seperti ADMIN_PASSWORD_HASH tidak pernah ikut dibaca.
 */
export const DEFAULT_SETTINGS: StoreSettings = {
    STORE_NAME,
    STORE_ADDRESS,
    OPERATING_HOURS: STORE_HOURS,
    ORDER_CUTOFF_TIME: "22:00",
    BUSINESS_EMAIL: "",
    WHATSAPP_NUMBER: process.env.NEXT_PUBLIC_WA_PHONE || DEFAULT_WA_NUMBER,
    INSTAGRAM_URL: "https://www.instagram.com/hwest_florist/",
    TIKTOK_URL: "https://www.tiktok.com/@hwest_florist",
    FACEBOOK_URL: "",
};

/** Nomor WA menjadi digit saja, awalan 0 diubah ke 62. */
export function normalizeWhatsapp(value: string): string {
    let digits = value.replace(/\D/g, "");
    if (digits.startsWith("0")) digits = `62${digits.slice(1)}`;
    if (digits.startsWith("8")) digits = `62${digits}`;
    return digits;
}

/** Baca pengaturan publik (hanya key yang diizinkan). */
export async function getSettings(): Promise<StoreSettings> {
    try {
        const rows = await prisma.storeConfig.findMany({
            where: { key: { in: [...SETTING_KEYS] } },
        });
        const settings = { ...DEFAULT_SETTINGS };
        for (const row of rows) {
            if (isSettingKey(row.key) && row.value.trim()) {
                settings[row.key] = row.value.trim();
            }
        }
        settings.WHATSAPP_NUMBER = normalizeWhatsapp(settings.WHATSAPP_NUMBER) || DEFAULT_WA_NUMBER;
        return settings;
    } catch (error) {
        console.error("Gagal membaca pengaturan:", error);
        return { ...DEFAULT_SETTINGS };
    }
}

export async function updateSettings(
    input: Record<string, string>
): Promise<{ ok: true; settings: StoreSettings } | { ok: false; error: string }> {
    await requireAdmin();

    const updates: { key: SettingKey; value: string }[] = [];
    for (const [key, rawValue] of Object.entries(input)) {
        if (!isSettingKey(key)) continue;
        let value = typeof rawValue === "string" ? rawValue.trim() : "";
        if (key === "WHATSAPP_NUMBER") {
            value = normalizeWhatsapp(value);
            if (!/^62\d{8,15}$/.test(value)) {
                return { ok: false, error: "Nomor WhatsApp harus diawali 62 dan berisi 10-17 digit." };
            }
        }
        if (key === "ORDER_CUTOFF_TIME" && !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) {
            return { ok: false, error: "Jam batas pemesanan harus format HH:MM, mis. 22:00." };
        }
        if (key.endsWith("_URL") && value && !/^https?:\/\//.test(value)) {
            return { ok: false, error: `${SETTING_LABELS[key]} harus diawali http:// atau https://` };
        }
        if (value.length > 500) {
            return { ok: false, error: `${SETTING_LABELS[key]} terlalu panjang.` };
        }
        updates.push({ key, value });
    }

    for (const { key, value } of updates) {
        await prisma.storeConfig.upsert({
            where: { key },
            update: { value },
            create: { key, value },
        });
    }

    revalidatePath("/", "layout");
    return { ok: true, settings: await getSettings() };
}
