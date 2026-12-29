"use client";

import { useEffect, useState } from "react";
import { Bell, BellOff } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

function urlBase64ToUint8Array(base64: string): Uint8Array {
    const padding = "=".repeat((4 - (base64.length % 4)) % 4);
    const normalized = (base64 + padding).replace(/-/g, "+").replace(/_/g, "/");
    const raw = atob(normalized);
    const out = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
}

/**
 * Tombol "Aktifkan notifikasi" untuk perangkat admin.
 * Mendaftarkan service worker lalu mengirim langganan push ke /api/admin/push
 * (hanya sesi admin yang diterima server).
 */
export function PushToggle({ vapidPublicKey }: { vapidPublicKey: string }) {
    const [supported, setSupported] = useState(false);
    const [enabled, setEnabled] = useState(false);
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        const ok =
            typeof window !== "undefined" &&
            "serviceWorker" in navigator &&
            "PushManager" in window &&
            "Notification" in window;
        setSupported(ok);
        if (!ok) return;
        navigator.serviceWorker
            .register("/sw.js")
            .then((registration) => registration.pushManager.getSubscription())
            .then((subscription) => setEnabled(Boolean(subscription)))
            .catch(() => undefined);
    }, []);

    if (!supported) {
        return (
            <p className="text-base text-subtle">
                Browser ini belum mendukung notifikasi. Pasang panel admin sebagai aplikasi (PWA) dari menu browser.
            </p>
        );
    }

    if (!vapidPublicKey) {
        return (
            <p className="text-base text-subtle">
                Kunci VAPID belum diisi di .env server. Isi VAPID_PUBLIC_KEY dan VAPID_PRIVATE_KEY lalu jalankan ulang
                aplikasi.
            </p>
        );
    }

    const enable = async () => {
        setBusy(true);
        try {
            const permission = await Notification.requestPermission();
            if (permission !== "granted") {
                toast.error("Izin notifikasi ditolak.");
                return;
            }
            const registration = await navigator.serviceWorker.register("/sw.js");
            await navigator.serviceWorker.ready;
            const subscription = await registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: urlBase64ToUint8Array(vapidPublicKey) as unknown as BufferSource,
            });
            const payload = subscription.toJSON();
            const response = await fetch("/api/admin/push", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ endpoint: payload.endpoint, keys: payload.keys }),
            });
            if (!response.ok) {
                const data = (await response.json().catch(() => ({}))) as { error?: string };
                toast.error(data.error ?? "Gagal mendaftarkan perangkat.");
                await subscription.unsubscribe();
                return;
            }
            setEnabled(true);
            toast.success("Notifikasi aktif untuk perangkat ini");
        } catch (error) {
            toast.error("Notifikasi tidak bisa diaktifkan: " + (error instanceof Error ? error.message : "kesalahan"));
        } finally {
            setBusy(false);
        }
    };

    const disable = async () => {
        setBusy(true);
        try {
            const registration = await navigator.serviceWorker.ready;
            const subscription = await registration.pushManager.getSubscription();
            if (subscription) {
                await fetch("/api/admin/push", {
                    method: "DELETE",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ endpoint: subscription.endpoint }),
                }).catch(() => undefined);
                await subscription.unsubscribe();
            }
            setEnabled(false);
            toast.success("Notifikasi dimatikan untuk perangkat ini");
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="flex flex-wrap items-center gap-3">
            {enabled ? (
                <Button type="button" variant="outline" onClick={disable} disabled={busy}>
                    <BellOff className="size-5" /> {busy ? "Memproses…" : "Matikan notifikasi"}
                </Button>
            ) : (
                <Button type="button" onClick={enable} disabled={busy}>
                    <Bell className="size-5" /> {busy ? "Memproses…" : "Aktifkan notifikasi"}
                </Button>
            )}
            <p className="text-sm text-subtle">
                Notifikasi hanya berisi kode pesanan dan jadwal. Pasang panel admin sebagai aplikasi (PWA) agar
                pemberitahuan lebih andal.
            </p>
        </div>
    );
}
