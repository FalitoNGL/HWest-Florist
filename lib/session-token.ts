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

export async function createSessionToken(): Promise<string> {
    const now = Math.floor(Date.now() / 1000);
    const payload = bytesToB64Url(
        encoder.encode(JSON.stringify({ sub: "admin", iat: now, exp: now + SESSION_TTL_SECONDS }))
    );
    const signature = await sign(payload);
    return `${payload}.${signature}`;
}

export async function verifySessionToken(token: string | undefined | null): Promise<boolean> {
    if (!token) return false;
    const parts = token.split(".");
    if (parts.length !== 2) return false;
    const [payload, signature] = parts;
    if (!payload || !signature) return false;

    try {
        const expected = await sign(payload);
        if (expected.length !== signature.length) return false;
        let diff = 0;
        for (let i = 0; i < expected.length; i++) {
            diff |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
        }
        if (diff !== 0) return false;

        const data = JSON.parse(decoder.decode(b64UrlToBytes(payload))) as {
            sub?: string;
            exp?: number;
        };
        if (data.sub !== "admin" || typeof data.exp !== "number") return false;
        return data.exp > Math.floor(Date.now() / 1000);
    } catch {
        return false;
    }
}
