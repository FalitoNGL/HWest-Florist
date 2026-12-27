/** Ambil IP klien dari header request (fallback "lokal" untuk pengembangan). */
export function getClientIp(headers: { get(name: string): string | null }): string {
    const forwarded = headers.get("x-forwarded-for");
    if (forwarded) {
        const first = forwarded.split(",")[0]?.trim();
        if (first) return first;
    }
    const realIp = headers.get("x-real-ip")?.trim();
    return realIp || "lokal";
}
