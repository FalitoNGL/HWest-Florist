import { SettingsForms } from "@/components/admin/settings-forms";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
    const settings = await getSettings();

    return (
        <div>
            <header>
                <p className="eyebrow">Pengaturan</p>
                <h1 className="mt-1 text-[28px] font-bold md:text-3xl">Pengaturan toko</h1>
                <p className="mt-1 text-base text-subtle">
                    Ubah informasi toko, nomor WhatsApp, dan tautan sosial media. Perubahan langsung berlaku di website.
                </p>
            </header>
            <div className="mt-6">
                <SettingsForms settings={settings} />
            </div>
        </div>
    );
}
