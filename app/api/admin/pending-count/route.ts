import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/session";

/** Status yang masih perlu ditangani: semua kecuali selesai dan dibatalkan. */
const DONE_STATUSES = ["COMPLETED", "CANCELLED"] as const;

export async function GET() {
    if (!(await isAdmin())) {
        return NextResponse.json({ error: "Tidak terautentikasi" }, { status: 401 });
    }

    try {
        const count = await prisma.order.count({
            where: {
                status: { notIn: [...DONE_STATUSES] },
            },
        });

        return NextResponse.json({ count });
    } catch (error) {
        console.error("Hitung pesanan tertunda gagal:", error);
        return NextResponse.json({ error: "Gagal menghitung pesanan" }, { status: 500 });
    }
}
