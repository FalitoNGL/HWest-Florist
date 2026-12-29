import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/session";
import { pushConfigured } from "@/lib/push";

/**
 * POST /api/admin/push — daftarkan perangkat admin untuk Web Push.
 * Hanya sesi admin yang boleh mendaftarkan perangkat.
 */
export async function POST(request: Request) {
    if (!(await isAdmin())) {
        return NextResponse.json({ error: "Tidak terautentikasi" }, { status: 401 });
    }
    if (!pushConfigured()) {
        return NextResponse.json({ error: "Kunci VAPID belum diisi di server." }, { status: 503 });
    }

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: "Body JSON tidak valid." }, { status: 400 });
    }
    const data = body as { endpoint?: string; keys?: { p256dh?: string; auth?: string } };
    if (!data?.endpoint || !data.keys?.p256dh || !data.keys?.auth) {
        return NextResponse.json({ error: "Data langganan tidak lengkap." }, { status: 400 });
    }

    try {
        await prisma.pushSubscription.upsert({
            where: { endpoint: data.endpoint },
            update: { p256dh: data.keys.p256dh, auth: data.keys.auth },
            create: { endpoint: data.endpoint, p256dh: data.keys.p256dh, auth: data.keys.auth },
        });
        return NextResponse.json({ ok: true }, { status: 201 });
    } catch (error) {
        console.error("Daftar push gagal:", error);
        return NextResponse.json({ error: "Gagal mendaftarkan perangkat." }, { status: 500 });
    }
}

/** DELETE /api/admin/push — hapus perangkat (matikan notifikasi). */
export async function DELETE(request: Request) {
    if (!(await isAdmin())) {
        return NextResponse.json({ error: "Tidak terautentikasi" }, { status: 401 });
    }
    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: "Body JSON tidak valid." }, { status: 400 });
    }
    const endpoint = (body as { endpoint?: string })?.endpoint;
    if (!endpoint) {
        return NextResponse.json({ error: "Endpoint wajib diisi." }, { status: 400 });
    }
    try {
        await prisma.pushSubscription.deleteMany({ where: { endpoint } });
        return NextResponse.json({ ok: true });
    } catch (error) {
        console.error("Hapus push gagal:", error);
        return NextResponse.json({ error: "Gagal menghapus perangkat." }, { status: 500 });
    }
}
