import { createHash, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";

const PASSWORD_HASH_KEY = "ADMIN_PASSWORD_HASH";

function safeEqual(a: string, b: string): boolean {
    const ha = createHash("sha256").update(a).digest();
    const hb = createHash("sha256").update(b).digest();
    return timingSafeEqual(ha, hb);
}

/**
 * Sidik versi password admin (berubah otomatis setiap password diganti).
 * Dipakai untuk mengikat token sesi ke password yang berlaku saat login.
 */
export async function getPasswordVersion(): Promise<string> {
    const stored = await prisma.storeConfig.findUnique({ where: { key: PASSWORD_HASH_KEY } });
    const source = stored?.value ? `hash:${stored.value}` : `env:${process.env.ADMIN_PASSWORD ?? ""}`;
    return createHash("sha256").update(source).digest("hex").slice(0, 16);
}

/**
 * Password admin: hash bcrypt di StoreConfig diutamakan.
 * ADMIN_PASSWORD env hanya dipakai sebagai password awal; tanpa nilai default.
 */
export async function verifyAdminPassword(password: string): Promise<boolean> {
    if (!password) return false;
    const stored = await prisma.storeConfig.findUnique({ where: { key: PASSWORD_HASH_KEY } });
    if (stored?.value) {
        try {
            return await bcrypt.compare(password, stored.value);
        } catch {
            return false;
        }
    }
    const envPassword = process.env.ADMIN_PASSWORD;
    if (!envPassword) return false;
    return safeEqual(password, envPassword);
}

export async function changeAdminPassword(
    currentPassword: string,
    newPassword: string
): Promise<{ ok: true } | { ok: false; error: string }> {
    if (newPassword.length < 8) {
        return { ok: false, error: "Password baru minimal 8 karakter." };
    }
    const valid = await verifyAdminPassword(currentPassword);
    if (!valid) {
        return { ok: false, error: "Password saat ini salah." };
    }
    const hash = await bcrypt.hash(newPassword, 10);
    await prisma.storeConfig.upsert({
        where: { key: PASSWORD_HASH_KEY },
        update: { value: hash },
        create: { key: PASSWORD_HASH_KEY, value: hash },
    });
    return { ok: true };
}
