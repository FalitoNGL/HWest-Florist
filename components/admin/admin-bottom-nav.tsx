"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Package, Settings, ShoppingBag, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
    { href: "/admin/dashboard", label: "Dasbor", icon: LayoutDashboard },
    { href: "/admin/orders", label: "Pesanan", icon: Package },
    { href: "/admin/keuangan", label: "Keuangan", icon: Wallet },
    { href: "/admin/products", label: "Produk", icon: ShoppingBag },
    { href: "/admin/settings", label: "Atur", icon: Settings },
];

export function AdminBottomNav() {
    const pathname = usePathname();

    return (
        <nav
            aria-label="Navigasi admin bawah"
            className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 backdrop-blur md:hidden"
        >
            <ul className="grid grid-cols-5">
                {ITEMS.map(({ href, label, icon: Icon }) => {
                    const active = pathname === href || pathname.startsWith(`${href}/`);
                    return (
                        <li key={href}>
                            <Link
                                href={href}
                                className={cn(
                                    "flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-xs font-semibold",
                                    active ? "text-brand" : "text-subtle"
                                )}
                            >
                                <Icon className="size-5" />
                                {label}
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}
