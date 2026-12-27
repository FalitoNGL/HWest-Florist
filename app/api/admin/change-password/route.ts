import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { changeAdminPassword } from "@/lib/auth";
import { SESSION_COOKIE } from "@/lib/session-token";
import { startAdminSession, verifyAdminToken } from "@/lib/session";

export async function POST(request: Request) {
    try {
        const body = (await request.json()) as { currentPassword?: string; newPassword?: string };
        const currentPassword = typeof body.currentPassword === "string" ? body.currentPassword : "";
        const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";

        const store = await cookies();
        if (!(await verifyAdminToken(store.get(SESSION_COOKIE)?.value))) {
            return NextResponse.json({ error: "Tidak terautentikasi" }, { status: 401 });
        }

        const result = await changeAdminPassword(currentPassword, newPassword);
        if (!result.ok) {
            return NextResponse.json({ error: result.error }, { status: 400 });
        }
        await startAdminSession();
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Ganti password (route) gagal:", error);
        return NextResponse.json({ error: "Gagal mengganti password" }, { status: 500 });
    }
}
