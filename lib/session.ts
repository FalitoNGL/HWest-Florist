import { cookies } from "next/headers";
import { SESSION_COOKIE, SESSION_TTL_SECONDS, createSessionToken, verifySessionToken } from "./session-token";

export class UnauthorizedError extends Error {
    constructor() {
        super("Tidak terautentikasi. Silakan login sebagai admin.");
        this.name = "UnauthorizedError";
    }
}

export async function isAdmin(): Promise<boolean> {
    const store = await cookies();
    return verifySessionToken(store.get(SESSION_COOKIE)?.value);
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
    store.set(SESSION_COOKIE, await createSessionToken(), {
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
