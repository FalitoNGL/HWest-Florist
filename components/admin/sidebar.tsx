"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ExternalLink, LayoutDashboard, LogOut, Package, Settings, ShoppingBag, Wallet } from "lucide-react";
import { logoutAdmin } from "@/app/actions/auth";
import { cn } from "@/lib/utils";

const NAV = [
    { href: "/admin/dashboard", label: "Dasbor", icon: LayoutDashboard },
    { href: "/admin/orders", label: "Pesanan", icon: Package, badgeKey: "orders" as const },
    { href: "/admin/keuangan", label: "Keuangan", icon: Wallet },
    { href: "/admin/products", label: "Produk", icon: ShoppingBag },
    { href: "/admin/settings", label: "Pengaturan", icon: Settings },
];

export function AdminSidebar() {
    const pathname = usePathname();
    const [pending, setPending] = useState(0);

    useEffect(() => {
        let active = true;
        const load = async () => {
            try {
                const res = await fetch("/api/admin/pending-count", { cache: "no-store" });
                if (!res.ok) return;
                const data = (await res.json()) as { count?: number };
                if (active) setPending(typeof data.count === "number" ? data.count : 0);
            } catch {
                // abaikan kegagalan jaringan saat polling
            }
        };
        load();
        const timer = setInterval(load, 30000);
        return () => {
            active = false;
            clearInterval(timer);
        };
    }, [pathname]);

    return (
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line bg-white md:flex">
            <div className="flex h-16 items-center gap-2.5 border-b border-line px-5">
                <Image
                    src="/brand/logo-mawar-lambang.png"
                    alt=""
                    width={497}
                    height={260}
                    priority
                    className="h-8 w-auto object-contain"
                />
                <div className="min-w-0 leading-tight">
                    <p className="whitespace-nowrap font-display text-base font-semibold text-brand">HWest Florist</p>
                    <p className="text-xs text-subtle">Panel admin</p>
                </div>
            </div>

            <nav className="flex-1 space-y-1 p-3" aria-label="Navigasi admin">
                {NAV.map((item) => {
                    const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex min-h-[44px] items-center gap-3 rounded-btn px-3 text-base font-medium transition-colors",
                                active ? "bg-brand/10 text-brand" : "text-ink hover:bg-surface"
                            )}
                        >
                            <item.icon className="size-5" />
                            <span className="flex-1">{item.label}</span>
                            {item.badgeKey === "orders" && pending > 0 && (
                                <span className="inline-flex min-w-6 items-center justify-center rounded-chip bg-brand px-2 py-0.5 text-xs font-bold text-white">
                                    {pending}
                                </span>
                            )}
                        </Link>
                    );
                })}
            </nav>

            <div className="space-y-1 border-t border-line p-3">
                <a
                    href="/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[44px] items-center gap-3 rounded-btn px-3 text-base font-medium text-subtle hover:bg-surface hover:text-ink"
                >
                    <ExternalLink className="size-5" /> Lihat website
                </a>
                <form action={logoutAdmin}>
                    <button
                        type="submit"
                        className="flex min-h-[44px] w-full items-center gap-3 rounded-btn px-3 text-base font-medium text-subtle hover:bg-red-50 hover:text-red-700"
                    >
                        <LogOut className="size-5" /> Keluar
                    </button>
                </form>
            </div>
        </aside>
    );
}
