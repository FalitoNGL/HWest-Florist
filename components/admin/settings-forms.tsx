"use client";

import { useActionState, useEffect } from "react";
import { KeyRound, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { changePasswordAdmin, type ChangePasswordState } from "@/app/actions/auth";
import { saveSettingsAction, type AdminActionResult } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SETTING_KEYS, SETTING_LABELS, type StoreSettings } from "@/lib/settings-keys";

export function SettingsForms({ settings }: { settings: StoreSettings }) {
    const [state, formAction, pending] = useActionState<AdminActionResult | null, FormData>(saveSettingsAction, null);
    const [pwState, pwAction, pwPending] = useActionState<ChangePasswordState, FormData>(changePasswordAdmin, null);

    useEffect(() => {
        if (state?.ok) toast.success("Pengaturan disimpan");
    }, [state]);

    useEffect(() => {
        if (pwState?.success) toast.success("Password admin berhasil diubah");
    }, [pwState]);

    const errors = state && !state.ok ? state.fieldErrors ?? {} : {};

    return (
        <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
            <form action={formAction} className="surface-card space-y-4 p-5 md:p-6">
                <h2 className="text-xl font-bold">Informasi toko</h2>
                <p className="text-base text-subtle">
                    Dipakai di header, footer, halaman kontak, dan pesan WhatsApp.
                </p>
                {state && !state.ok && (
                    <div role="alert" className="rounded-btn border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-900">
                        {state.error}
                    </div>
                )}

                {SETTING_KEYS.map((key) => (
                    <div key={key}>
                        <Label htmlFor={key}>{SETTING_LABELS[key]}</Label>
                        <Input
                            id={key}
                            name={key}
                            defaultValue={settings[key]}
                            type={
                                key === "WHATSAPP_NUMBER"
                                    ? "tel"
                                    : key.includes("URL")
                                      ? "url"
                                      : key === "ORDER_CUTOFF_TIME"
                                        ? "time"
                                        : "text"
                            }
                            inputMode={key === "WHATSAPP_NUMBER" ? "tel" : undefined}
                            placeholder={key === "WHATSAPP_NUMBER" ? "628xxxxxxxxx" : undefined}
                        />
                        {errors[key] && <p className="field-error">{errors[key]}</p>}
                    </div>
                ))}

                <Button type="submit" disabled={pending}>
                    {pending ? <Loader2 className="size-5 animate-spin" /> : <Save className="size-5" />}
                    {pending ? "Menyimpan…" : "Simpan pengaturan"}
                </Button>
            </form>

            <form action={pwAction} className="surface-card space-y-4 p-5 md:p-6">
                <h2 className="text-xl font-bold">Ganti password admin</h2>
                <p className="text-base text-subtle">Minimal 8 karakter. Password lama wajib benar.</p>

                {pwState?.error && (
                    <div role="alert" className="rounded-btn border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-900">
                        {pwState.error}
                    </div>
                )}
                {pwState?.success && (
                    <div role="status" className="rounded-btn border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800">
                        Password berhasil diubah.
                    </div>
                )}

                <div>
                    <Label htmlFor="currentPassword">Password saat ini</Label>
                    <Input id="currentPassword" name="currentPassword" type="password" autoComplete="current-password" required />
                </div>
                <div>
                    <Label htmlFor="newPassword">Password baru</Label>
                    <Input id="newPassword" name="newPassword" type="password" autoComplete="new-password" minLength={8} required />
                </div>
                <div>
                    <Label htmlFor="confirmPassword">Ulangi password baru</Label>
                    <Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" minLength={8} required />
                </div>

                <Button type="submit" variant="outline" disabled={pwPending}>
                    {pwPending ? <Loader2 className="size-5 animate-spin" /> : <KeyRound className="size-5" />}
                    {pwPending ? "Menyimpan…" : "Ganti password"}
                </Button>
            </form>
        </div>
    );
}
