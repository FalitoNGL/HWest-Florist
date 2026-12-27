import { cookies } from "next/headers";
import { SESSION_COOKIE, SESSION_TTL_SECONDS, createSessionToken, readSessionPayload, verifySessionToken } from "./session-token";
import { getPasswordVersion } from "./auth";

export class UnauthorizedError extends Error {
    constructor() {
        super("Tidak terautentikasi. Silakan login sebagai admin.");
        this.name = "UnauthorizedError";
    }
}

/**
 * Verifikasi sesi di server: tanda tangan + masa berlaku + `pv` harus sama dengan
 * versi password admin yang sekarang. Password diganti → semua token lama gugur.
 */
export async function verifyAdminToken(token: string | undefined | null): Promise<boolean> {
    if (!(await verifySessionToken(token))) return false;
    const payload = await readSessionPayload(token);
    if (!payload) return false;
    return payload.pv === (await getPasswordVersion());
}

export async function isAdmin(): Promise<boolean> {
    const store = await cookies();
    return verifyAdminToken(store.get(SESSION_COOKIE)?.value);
}

/**
 * Wajib dipanggil di setiap server action dan route handler admin.
 * Melempar UnauthorizedError bila sesi tidak valid.
 */
export async function requireAdmin(): Promise<void> {
    if (!(await isAdmin())) {
        throw new UnauthorizedError();
    }
}

export async function startAdminSession(): Promise<void> {
    const store = await cookies();
    store.set(SESSION_COOKIE, await createSessionToken(await getPasswordVersion()), {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: SESSION_TTL_SECONDS,
    });
}

export async function endAdminSession(): Promise<void> {
    const store = await cookies();
    store.set(SESSION_COOKIE, "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 0,
    });
}
