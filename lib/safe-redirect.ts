/**
 * Path internal yang aman untuk redirect: harus berawalan /admin, bukan
 * protokol absolut, bukan //host, dan tidak memakai backslash.
 */
export function safeAdminPath(value: string | null | undefined): string | null {
    if (!value) return null;
    const trimmed = value.trim();
    if (!trimmed.startsWith("/admin") || trimmed.startsWith("//") || trimmed.includes("\\")) return null;
    try {
        const url = new URL(trimmed, "https://hwest.internal");
        if (url.origin !== "https://hwest.internal") return null;
        if (!url.pathname.startsWith("/admin")) return null;
        return `${url.pathname}${url.search}${url.hash}`;
    } catch {
        return null;
    }
}
