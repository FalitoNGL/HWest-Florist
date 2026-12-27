"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ShoppingBag, Images, PackageSearch } from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
    { href: "/", label: "Beranda", icon: Home },
    { href: "/shop", label: "Belanja", icon: ShoppingBag },
    { href: "/galeri", label: "Galeri", icon: Images },
    { href: "/track", label: "Lacak", icon: PackageSearch },
];

/** Navigasi bawah khusus HP. */
export function BottomNav() {
    const pathname = usePathname();
    if (pathname.startsWith("/admin") || pathname === "/login") return null;

    return (
        <nav
            aria-label="Navigasi bawah"
            className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 backdrop-blur md:hidden"
        >
            {/* Ruang bawah agar tombol hamburger/tombol lain tidak menutupi isi halaman */}
            <ul className="grid grid-cols-4">
                {ITEMS.map(({ href, label, icon: Icon }) => {
                    const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
                    return (
                        <li key={href}>
                            <Link
                                href={href}
                                aria-current={active ? "page" : undefined}
                                className={cn(
                                    "flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-sm font-semibold transition-colors",
                                    active ? "text-brand" : "text-subtle hover:text-ink"
                                )}
                            >
                                <Icon className={cn("size-5", active && "stroke-[2.4]")} />
                                {label}
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}
