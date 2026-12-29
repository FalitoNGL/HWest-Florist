"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CalendarX, Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteClosedDate, saveClosedDate, type AdminActionResult } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatDate } from "@/lib/format";

/** Tanggal tutup toko: tambah dan hapus dengan alasan singkat. */
export function ClosedDatesForm({ closedDates }: { closedDates: { date: string; reason: string | null }[] }) {
    const router = useRouter();
    const [state, formAction, pending] = useActionState<AdminActionResult | null, FormData>(saveClosedDate, null);
    const [, startTransition] = useTransition();
    const [busyDate, setBusyDate] = useState<string | null>(null);

    useEffect(() => {
        if (state?.ok) {
            toast.success("Tanggal tutup disimpan");
            router.refresh();
        }
        if (state && !state.ok) toast.error(state.error);
    }, [state, router]);

    const remove = (date: string) => {
        setBusyDate(date);
        startTransition(async () => {
            const result = await deleteClosedDate(date);
            setBusyDate(null);
            if (result.ok) {
                toast.success("Tanggal tutup dihapus");
                router.refresh();
            } else {
                toast.error(result.error);
            }
        });
    };

    return (
        <section className="surface-card space-y-4 p-5 md:p-6">
            <div>
                <h2 className="flex items-center gap-2 text-xl font-bold">
                    <CalendarX className="size-5 text-brand" /> Tanggal tutup toko
                </h2>
                <p className="mt-1 text-base text-subtle">
                    Tanggal di sini ditolak di form pesanan dan server. Pesanan lama tidak berubah.
                </p>
            </div>

            <form action={formAction} className="grid gap-3 sm:grid-cols-[180px_1fr_auto] sm:items-end">
                <div>
                    <Label htmlFor="closedDate">Tanggal</Label>
                    <Input id="closedDate" name="date" type="date" required />
                </div>
                <div>
                    <Label htmlFor="closedReason">Alasan singkat</Label>
                    <Input id="closedReason" name="reason" maxLength={200} placeholder="mis. libur Idul Fitri" required />
                </div>
                <Button type="submit" disabled={pending}>
                    {pending ? <Loader2 className="size-5 animate-spin" /> : <Plus className="size-5" />}
                    {pending ? "Menyimpan…" : "Tambah"}
                </Button>
            </form>

            {closedDates.length > 0 ? (
                <ul className="divide-y divide-line rounded-card border border-line">
                    {closedDates.map((entry) => (
                        <li key={entry.date} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                            <div className="min-w-0">
                                <p className="text-base font-semibold">{formatDate(`${entry.date}T00:00:00+07:00`)}</p>
                                <p className="text-sm text-subtle">{entry.reason ?? "—"}</p>
                            </div>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => remove(entry.date)}
                                disabled={busyDate === entry.date}
                            >
                                <Trash2 className="size-4" /> {busyDate === entry.date ? "Menghapus…" : "Hapus"}
                            </Button>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-base text-subtle">Belum ada tanggal tutup.</p>
            )}
        </section>
    );
}
