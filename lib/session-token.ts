// Token sesi admin bertanda tangan HMAC-SHA256.
// File ini murni Web Crypto agar bisa dipakai di server action, route handler,
// maupun proxy (edge).

export const SESSION_COOKIE = "admin_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 jam

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function getSecret(): string {
    const secret = process.env.SESSION_SECRET;
    if (!secret || secret.length < 16) {
        throw new Error("SESSION_SECRET belum diatur (minimal 16 karakter)");
    }
    return secret;
}

function bytesToB64Url(bytes: Uint8Array): string {
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function b64UrlToBytes(value: string): Uint8Array {
    const padded = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
    const bin = atob(padded);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
}

async function sign(data: string): Promise<string> {
    const key = await crypto.subtle.importKey(
        "raw",
        encoder.encode(getSecret()),
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["sign"]
    );
    const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(data));
    return bytesToB64Url(new Uint8Array(signature));
}

export type SessionPayload = { sub: "admin"; iat: number; exp: number; pv: string };

/**
 * @param pv versi password admin saat token dibuat (lihat `getPasswordVersion`).
 *           Token dengan `pv` lama ditolak di server setelah password diganti.
 */
export async function createSessionToken(pv: string): Promise<string> {
    const now = Math.floor(Date.now() / 1000);
    const payload = bytesToB64Url(
        encoder.encode(JSON.stringify({ sub: "admin", iat: now, exp: now + SESSION_TTL_SECONDS, pv }))
    );
    const signature = await sign(payload);
    return `${payload}.${signature}`;
}

/** Cek tanda tangan + masa berlaku saja (tanpa database), untuk proxy/edge. */
export async function verifySessionToken(token: string | undefined | null): Promise<boolean> {
    return (await readSessionPayload(token)) !== null;
}

/**
 * Baca payload token setelah tanda tangan dan masa berlaku terverifikasi.
 * Mengembalikan null bila token tidak sah, kedaluwarsa, atau tanpa `pv`.
 */
export async function readSessionPayload(token: string | undefined | null): Promise<SessionPayload | null> {
    if (!token) return null;
    const parts = token.split(".");
    if (parts.length !== 2) return null;
    const [payload, signature] = parts;
    if (!payload || !signature) return null;

    try {
        const expected = await sign(payload);
        if (expected.length !== signature.length) return null;
        let diff = 0;
        for (let i = 0; i < expected.length; i++) {
            diff |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
        }
        if (diff !== 0) return null;

        const data = JSON.parse(decoder.decode(b64UrlToBytes(payload))) as Partial<SessionPayload>;
        if (data.sub !== "admin" || typeof data.exp !== "number" || typeof data.pv !== "string") return null;
        if (!(data.exp > Math.floor(Date.now() / 1000))) return null;
        return data as SessionPayload;
    } catch {
        return null;
    }
}
