import { SettingsForms } from "@/components/admin/settings-forms";
import { ClosedDatesForm } from "@/components/admin/closed-dates-form";
import { getSettings } from "@/lib/settings";
import { getClosedDates } from "@/lib/closed-dates";
import { pushPublicKey } from "@/lib/push";
import { PushToggle } from "@/components/admin/push-toggle";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
    const [settings, closedDates] = await Promise.all([getSettings(), getClosedDates()]);

    return (
        <div>
            <header>
                <h1 className="text-[28px] font-bold md:text-3xl">Pengaturan toko</h1>
                <p className="mt-1 text-base text-subtle">
                    Ubah informasi toko, nomor WhatsApp, dan tautan sosial media. Perubahan langsung berlaku di website.
                </p>
            </header>
            <div className="mt-6">
                <SettingsForms settings={settings} />
            </div>
            <div className="mt-6">
                <ClosedDatesForm closedDates={closedDates} />
            </div>
            <section className="surface-card mt-6 space-y-3 p-5 md:p-6">
                <h2 className="text-xl font-bold">Notifikasi admin</h2>
                <p className="text-base text-subtle">
                    Aktifkan notifikasi di perangkat ini agar pesanan baru langsung masuk, termasuk saat panel admin
                    dipasang sebagai aplikasi.
                </p>
                <PushToggle vapidPublicKey={pushPublicKey()} />
            </section>
        </div>
    );
}
