import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session-token";

/**
 * Lapisan tambahan (bukan satu-satunya). Setiap server action, route handler,
 * dan halaman admin tetap memanggil requireAdmin().
 */
function publicUrl(path: string, request: NextRequest): URL {
    const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
    const protocol = forwardedProto || request.nextUrl.protocol.replace(/:$/, "");
    const host = request.headers.get("host")?.trim();
    const base = host ? `${protocol}://${host}` : request.url;
    return new URL(path, base);
}

export default async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const valid = await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);

    if (pathname.startsWith("/admin") && !valid) {
        const returnTo = `${pathname}${request.nextUrl.search}`;
        return NextResponse.redirect(publicUrl(`/login?next=${encodeURIComponent(returnTo)}`, request));
    }

    if (pathname === "/login" && valid) {
        return NextResponse.redirect(publicUrl("/admin/dashboard", request));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/admin/:path*", "/login"],
};
