/* Service worker admin HWest Florist: notifikasi Web Push. */
const DEFAULT_URL = "/admin/orders";

function safeAdminUrl(value) {
    if (typeof value !== "string") return DEFAULT_URL;
    const raw = value.trim();
    if (!raw.startsWith("/admin") || raw.startsWith("//") || raw.includes("\\")) return DEFAULT_URL;
    try {
        const url = new URL(raw, self.location.origin);
        if (url.origin !== self.location.origin) return DEFAULT_URL;
        if (!url.pathname.startsWith("/admin")) return DEFAULT_URL;
        return `${url.pathname}${url.search}${url.hash}`;
    } catch {
        return DEFAULT_URL;
    }
}

self.addEventListener("push", (event) => {
    let data = {};
    try {
        data = event.data ? event.data.json() : {};
    } catch {
        data = { title: "Pesanan baru", body: "Ada pesanan baru.", url: DEFAULT_URL };
    }

    const title = data.title || "Pesanan baru";
    const body = data.body || "";
    const tag = typeof data.tag === "string" && data.tag ? data.tag : data.orderCode || "default";
    const options = {
        body,
        icon: "/icon.png",
        badge: "/badge.png",
        tag,
        requireInteraction: true,
        vibrate: [200, 100, 200],
        actions: [{ action: "open", title: "Lihat pesanan" }],
        data: { url: safeAdminUrl(data.url) },
    };
    event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
    event.notification.close();
    const url = safeAdminUrl(event.notification.data && event.notification.data.url);

    event.waitUntil(
        (async () => {
            const windows = await clients.matchAll({ type: "window", includeUncontrolled: true });
            const adminWindow = windows.find((client) => {
                try {
                    const clientUrl = new URL(client.url);
                    return clientUrl.origin === self.location.origin && clientUrl.pathname.startsWith("/admin");
                } catch {
                    return false;
                }
            });

            if (adminWindow) {
                try {
                    await adminWindow.focus();
                    const navigated = await adminWindow.navigate?.(url);
                    if (navigated) return;
                } catch {
                    // Fallback ke jendela baru di bawah.
                }
            }

            await clients.openWindow(url);
        })()
    );
});

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(clients.claim()));
