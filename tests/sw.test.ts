import { describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

type WorkerEvent = {
    data?: { json?: () => unknown };
    notification?: { data?: { url?: string }; close: () => void };
    waitUntil?: (promise: Promise<unknown>) => void;
};

type Listener = (event: WorkerEvent) => void;

function loadWorker() {
    const listeners = new Map<string, Listener>();
    const notifications: { title: string; options: Record<string, unknown> }[] = [];
    const opened: string[] = [];
    const adminClient = {
        url: "https://florist.test/admin/orders?order=existing",
        focus: vi.fn(async () => undefined),
        navigate: vi.fn(async () => true),
    };

    const context = {
        self: {
            location: { origin: "https://florist.test" },
            addEventListener: (type: string, listener: Listener) => listeners.set(type, listener),
            registration: {
                showNotification: vi.fn(async (title: string, options: Record<string, unknown>) => {
                    notifications.push({ title, options });
                }),
            },
        },
        clients: {
            matchAll: vi.fn(async () => [adminClient]),
            openWindow: vi.fn(async (url: string) => {
                opened.push(url);
                return {};
            }),
        },
        URL,
        console,
    };

    vm.createContext(context);
    vm.runInContext(fs.readFileSync(path.resolve(process.cwd(), "public/sw.js"), "utf8"), context);

    return { listeners, notifications, opened, adminClient };
}

describe("service worker notifikasi", () => {
    it("memakai badge monokrom, tag per pesanan, requireInteraction, dan link internal", async () => {
        const workers = loadWorker();
        const waits: Promise<unknown>[] = [];
        workers.listeners.get("push")!({
            data: {
                json: () => ({
                    title: "Pesanan baru · Rp250.000",
                    body: "Mawar Merah +1 item\nAntar: Jadwal · HW-ABC234",
                    tag: "order-123",
                    url: "/admin/orders?order=order-123",
                }),
            },
            waitUntil: (promise: Promise<unknown>) => waits.push(promise),
        });
        await Promise.all(waits);

        const options = workers.notifications[0].options as {
            badge: string;
            icon: string;
            tag: string;
            requireInteraction: boolean;
            vibrate: number[];
            actions: { action: string; title: string }[];
            data: { url: string };
        };
        expect(options.badge).toBe("/badge.png");
        expect(options.icon).toBe("/icon.png");
        expect(options.tag).toBe("order-123");
        expect(options.requireInteraction).toBe(true);
        expect(options.vibrate).toEqual([200, 100, 200]);
        expect(options.actions).toEqual([{ action: "open", title: "Lihat pesanan" }]);
        expect(options.data.url).toBe("/admin/orders?order=order-123");
    });

    it("menolak URL eksternal dan memakai /admin/orders", async () => {
        const workers = loadWorker();
        const waits: Promise<unknown>[] = [];
        workers.listeners.get("push")!({
            data: {
                json: () => ({
                    title: "Pesanan baru",
                    body: "Kaktus",
                    url: "https://evil.example/admin/orders",
                }),
            },
            waitUntil: (promise: Promise<unknown>) => waits.push(promise),
        });
        await Promise.all(waits);

        expect((workers.notifications[0].options as { data: { url: string } }).data.url).toBe("/admin/orders");
    });

    it("ketuk jendela admin: focus, navigate, tidak buka jendela baru", async () => {
        const workers = loadWorker();
        const waits: Promise<unknown>[] = [];
        workers.listeners.get("notificationclick")!({
            notification: {
                data: { url: "/admin/orders?order=order-123" },
                close: vi.fn(),
            },
            waitUntil: (promise: Promise<unknown>) => waits.push(promise),
        });
        await Promise.all(waits);

        expect(workers.adminClient.focus).toHaveBeenCalled();
        expect(workers.adminClient.navigate).toHaveBeenCalledWith("/admin/orders?order=order-123");
        expect(workers.opened).toEqual([]);
    });

    it("navigate gagal: buka jendela baru dengan URL internal", async () => {
        const workers = loadWorker();
        workers.adminClient.navigate.mockResolvedValueOnce(false);
        const waits: Promise<unknown>[] = [];
        workers.listeners.get("notificationclick")!({
            notification: {
                data: { url: "/admin/orders?order=order-123" },
                close: vi.fn(),
            },
            waitUntil: (promise: Promise<unknown>) => waits.push(promise),
        });
        await Promise.all(waits);

        expect(workers.opened).toEqual(["/admin/orders?order=order-123"]);
    });
});
