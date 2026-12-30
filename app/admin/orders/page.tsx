import { OrdersView } from "@/components/admin/orders-view";
import { getAdminOrders } from "@/lib/admin-data";
import { isUploadConfigured } from "@/lib/uploads";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
    const orders = await getAdminOrders();
    const uploadEnabled = isUploadConfigured();

    return (
        <div>
            <header>
                <h1 className="text-[28px] font-bold md:text-3xl">Papan pesanan</h1>
                <p className="mt-1 text-base text-subtle">
                    Kelola pesanan dari masuk sampai selesai. Semua perubahan langsung tersimpan.
                </p>
            </header>
            <div className="mt-6">
                <OrdersView orders={orders} uploadEnabled={uploadEnabled} />
            </div>
        </div>
    );
}
