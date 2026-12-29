import { SettingsForms } from "@/components/admin/settings-forms";
import { ClosedDatesForm } from "@/components/admin/closed-dates-form";
import { getSettings } from "@/lib/settings";
import { getClosedDates } from "@/lib/closed-dates";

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
        </div>
    );
}
