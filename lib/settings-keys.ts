/**
 * Konstanta pengaturan yang aman diimpor oleh komponen client.
 * Jangan menambahkan akses server (prisma/next/cache) di file ini.
 */
export const SETTING_KEYS = [
    "STORE_NAME",
    "STORE_ADDRESS",
    "OPERATING_HOURS",
    "ORDER_CUTOFF_TIME",
    "BUSINESS_EMAIL",
    "WHATSAPP_NUMBER",
    "INSTAGRAM_URL",
    "TIKTOK_URL",
    "FACEBOOK_URL",
] as const;

export type SettingKey = (typeof SETTING_KEYS)[number];
export type StoreSettings = Record<SettingKey, string>;

export const SETTING_LABELS: Record<SettingKey, string> = {
    STORE_NAME: "Nama toko",
    STORE_ADDRESS: "Alamat toko",
    OPERATING_HOURS: "Jam buka",
    ORDER_CUTOFF_TIME: "Jam batas pemesanan H-1 (WIB)",
    BUSINESS_EMAIL: "Email bisnis",
    WHATSAPP_NUMBER: "Nomor WhatsApp",
    INSTAGRAM_URL: "Tautan Instagram",
    TIKTOK_URL: "Tautan TikTok",
    FACEBOOK_URL: "Tautan Facebook",
};

export function isSettingKey(key: string): key is SettingKey {
    return (SETTING_KEYS as readonly string[]).includes(key);
}
