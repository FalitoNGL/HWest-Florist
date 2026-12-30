"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { changeAdminPassword, verifyAdminPassword } from "@/lib/auth";
import { checkLoginLimit, clearLoginFailures, recordLoginFailure } from "@/lib/rate-limit";
import { endAdminSession, requireAdmin, startAdminSession } from "@/lib/session";
import { loginSchema } from "@/lib/validation";
import { safeAdminPath } from "@/lib/safe-redirect";

export type LoginState = { error?: string } | null;
export type ChangePasswordState = { success?: boolean; error?: string } | null;

async function clientKey(): Promise<string> {
    const h = await headers();
    const forwarded = h.get("x-forwarded-for");
    const ip = forwarded?.split(",")[0]?.trim() || h.get("x-real-ip") || "lokal";
    return `login:${ip}`;
}

export async function loginAdmin(_prevState: LoginState, formData: FormData): Promise<LoginState> {
    const key = await clientKey();
    const limit = await checkLoginLimit(key);
    if (limit.blocked) {
        const minutes = Math.max(1, Math.ceil(limit.retryAfterSeconds / 60));
        return { error: `Terlalu banyak percobaan login. Coba lagi dalam ${minutes} menit.` };
    }

    const parsed = loginSchema.safeParse({ password: formData.get("password") ?? "" });
    if (!parsed.success) {
        return { error: "Password wajib diisi." };
    }

    const valid = await verifyAdminPassword(parsed.data.password);
    if (!valid) {
        const result = await recordLoginFailure(key);
        if (result.blocked) {
            return { error: "Terlalu banyak percobaan login. Login dikunci sementara selama 15 menit." };
        }
        return { error: "Password salah." };
    }

    const nextValue = formData.get("next");
    const next = safeAdminPath(typeof nextValue === "string" ? nextValue : null) ?? "/admin/dashboard";

    await clearLoginFailures(key);
    await startAdminSession();
    redirect(next);
}

export async function logoutAdmin(): Promise<void> {
    await endAdminSession();
    redirect("/login");
}

export async function changePasswordAdmin(
    _prevState: ChangePasswordState,
    formData: FormData
): Promise<ChangePasswordState> {
    await requireAdmin();
    const currentPassword = String(formData.get("currentPassword") ?? "");
    const newPassword = String(formData.get("newPassword") ?? "");
    const confirmPassword = String(formData.get("confirmPassword") ?? "");

    if (!currentPassword || !newPassword) {
        return { error: "Semua kolom wajib diisi." };
    }
    if (newPassword !== confirmPassword) {
        return { error: "Konfirmasi password baru tidak sama." };
    }

    const result = await changeAdminPassword(currentPassword, newPassword);
    if (!result.ok) return { error: result.error };
    // Password berubah → token lama gugur; admin yang mengganti mendapat sesi baru.
    await startAdminSession();
    return { success: true };
}
