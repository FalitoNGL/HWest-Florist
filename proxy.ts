import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session-token";

/**
 * Lapisan tambahan (bukan satu-satunya). Setiap server action, route handler,
 * dan halaman admin tetap memanggil requireAdmin().
 */
export default async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const valid = await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);

    if (pathname.startsWith("/admin") && !valid) {
        const url = new URL("/login", request.url);
        return NextResponse.redirect(url);
    }

    if (pathname === "/login" && valid) {
        return NextResponse.redirect(new URL("/admin/dashboard", request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/admin/:path*", "/login"],
};
