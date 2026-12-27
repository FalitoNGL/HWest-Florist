// Pembatas percobaan login (in-memory). Cukup untuk satu instance server;
// bila nanti berjalan di banyak instance, ganti dengan penyimpanan bersama.

type Attempt = {
    failures: number;
    firstFailureAt: number;
    blockedUntil: number;
};

const globalForLimit = globalThis as unknown as { __hwestLoginAttempts?: Map<string, Attempt> };
const attempts: Map<string, Attempt> = globalForLimit.__hwestLoginAttempts ?? new Map();
globalForLimit.__hwestLoginAttempts = attempts;

const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 5;
const BLOCK_MS = 15 * 60 * 1000;

export function checkLoginLimit(key: string): { blocked: boolean; retryAfterSeconds: number } {
    const entry = attempts.get(key);
    if (!entry) return { blocked: false, retryAfterSeconds: 0 };
    const now = Date.now();
    if (entry.blockedUntil > now) {
        return { blocked: true, retryAfterSeconds: Math.ceil((entry.blockedUntil - now) / 1000) };
    }
    if (entry.blockedUntil > 0 && entry.blockedUntil <= now) {
        attempts.delete(key);
    }
    return { blocked: false, retryAfterSeconds: 0 };
}

export function recordLoginFailure(key: string): { blocked: boolean; retryAfterSeconds: number } {
    const now = Date.now();
    const entry = attempts.get(key);
    if (!entry || now - entry.firstFailureAt > WINDOW_MS) {
        attempts.set(key, { failures: 1, firstFailureAt: now, blockedUntil: 0 });
        return { blocked: false, retryAfterSeconds: 0 };
    }
    entry.failures += 1;
    if (entry.failures >= MAX_FAILURES) {
        entry.blockedUntil = now + BLOCK_MS;
        return { blocked: true, retryAfterSeconds: Math.ceil(BLOCK_MS / 1000) };
    }
    return { blocked: false, retryAfterSeconds: 0 };
}

export function clearLoginFailures(key: string): void {
    attempts.delete(key);
}

// --- Pembatas umum (mis. pembuatan pesanan dari route handler) ---

type WindowEntry = { count: number; resetAt: number };
const globalForWindow = globalThis as unknown as { __hwestWindowLimits?: Map<string, WindowEntry> };
const windowLimits: Map<string, WindowEntry> = globalForWindow.__hwestWindowLimits ?? new Map();
globalForWindow.__hwestWindowLimits = windowLimits;

export function checkRateLimit(
    bucket: string,
    key: string,
    max: number,
    windowMs: number
): { allowed: boolean; retryAfterSeconds: number } {
    const now = Date.now();
    const id = `${bucket}:${key}`;
    const entry = windowLimits.get(id);
    if (!entry || entry.resetAt <= now) {
        windowLimits.set(id, { count: 1, resetAt: now + windowMs });
        return { allowed: true, retryAfterSeconds: 0 };
    }
    if (entry.count >= max) {
        return { allowed: false, retryAfterSeconds: Math.ceil((entry.resetAt - now) / 1000) };
    }
    entry.count += 1;
    return { allowed: true, retryAfterSeconds: 0 };
}

/**
 * Pembatas frekuensi persisten di database (tabel RateLimit), agar tetap berlaku
 * di lingkungan serverless tanpa memori bersama. Bila database gagal, jatuh ke
 * pembatas memori daripada memblokir pesanan yang sah.
 */
export async function checkPersistentRateLimit(
    bucket: string,
    key: string,
    max: number,
    windowMs: number
): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
    const id = `${bucket}:${key}`;
    const now = new Date();
    try {
        const { prisma } = await import("./prisma");
        const row = await prisma.rateLimit.findUnique({ where: { key: id } });
        if (!row || row.resetAt <= now) {
            const resetAt = new Date(now.getTime() + windowMs);
            await prisma.rateLimit.upsert({
                where: { key: id },
                update: { count: 1, resetAt },
                create: { key: id, count: 1, resetAt },
            });
            return { allowed: true, retryAfterSeconds: 0 };
        }
        if (row.count >= max) {
            return {
                allowed: false,
                retryAfterSeconds: Math.max(1, Math.ceil((row.resetAt.getTime() - now.getTime()) / 1000)),
            };
        }
        await prisma.rateLimit.update({ where: { key: id }, data: { count: { increment: 1 } } });
        return { allowed: true, retryAfterSeconds: 0 };
    } catch (error) {
        console.error("Pembatas frekuensi database gagal, memakai memori:", error);
        return checkRateLimit(bucket, key, max, windowMs);
    }
}
