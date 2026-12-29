/* Service worker admin HWest Florist: notifikasi Web Push.
 * Isi notifikasi hanya kode pesanan dan jadwal (dikirim server).
 */
self.addEventListener("push", (event) => {
    let data = {};
    try {
        data = event.data ? event.data.json() : {};
    } catch (error) {
        data = { title: "Pesanan baru", body: "Ada pesanan baru." };
    }
    const title = data.title || "Pesanan baru";
    const options = {
        body: data.body || "",
        icon: "/icon.png",
        badge: "/icon.png",
        data: { url: data.url || "/admin/orders" },
    };
    event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
    event.notification.close();
    const url = (event.notification.data && event.notification.data.url) || "/admin/orders";
    event.waitUntil(
        clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
            for (const client of list) {
                if (client.url.includes("/admin") && "focus" in client) return client.focus();
            }
            return clients.openWindow(url);
        })
    );
});
