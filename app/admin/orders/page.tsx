import { OrdersView } from "@/components/admin/orders-view";
import { getAdminOrder, getAdminOrders } from "@/lib/admin-data";
import { isUploadConfigured } from "@/lib/uploads";

export const dynamic = "force-dynamic";

type AdminOrdersSearchParams = { order?: string | string[] };

export default async function AdminOrdersPage({
    searchParams,
}: {
    searchParams: Promise<AdminOrdersSearchParams>;
}) {
    const params = await searchParams;
    const requested = Array.isArray(params.order) ? params.order[0] : params.order;
    const orders = await getAdminOrders();
    const initialOrder = requested
        ? orders.find((order) => order.id === requested) ?? (await getAdminOrder(requested))
        : null;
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
                <OrdersView
                    orders={orders}
                    uploadEnabled={uploadEnabled}
                    initialOrderId={initialOrder?.id ?? null}
                    initialOrder={initialOrder}
                    missingOrderId={requested && !initialOrder ? requested : null}
                />
            </div>
        </div>
    );
}
