import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/admin/sidebar";
import { AdminBottomNav } from "@/components/admin/admin-bottom-nav";
import { isAdmin } from "@/lib/session";

export const metadata = {
    title: "Admin",
    robots: { index: false, follow: false },
    // Panel admin bisa dipasang sebagai aplikasi (PWA).
    manifest: "/manifest-admin.json",
    appleWebApp: { capable: true, title: "HWest Admin", statusBarStyle: "default" },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
    if (!(await isAdmin())) {
        redirect("/login");
    }

    return (
        <div className="min-h-screen bg-surface md:pl-64">
            <AdminSidebar />
            <div className="mx-auto w-full max-w-6xl px-4 pb-24 pt-5 sm:px-6 md:pb-10 md:pt-8">{children}</div>
            <AdminBottomNav />
        </div>
    );
}
