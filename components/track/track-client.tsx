"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Check, Loader2, PackageSearch, Search } from "lucide-react";
import { trackOrder } from "@/app/actions/track";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SmartImage } from "@/components/ui/smart-image";
import { cn } from "@/lib/utils";
import { ORDER_STATUS_LABELS, ORDER_STATUS_STYLES, TRACK_STEPS } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";
import type { TrackOrderView } from "@/lib/types";

export function TrackClient({ initialCode = "" }: { initialCode?: string }) {
    const [code, setCode] = useState(initialCode);
    const [result, setResult] = useState<TrackOrderView | null>(null);
    const [error, setError] = useState("");
    const [pending, startTransition] = useTransition();
    const didAutoSearch = useRef(false);

    const search = (value: string) => {
        const trimmed = value.trim();
        if (!trimmed) {
            setError("Masukkan kode pesanan terlebih dahulu.");
            setResult(null);
            return;
        }
        setError("");
        startTransition(async () => {
            const res = await trackOrder(trimmed);
            if (res.success) {
                setResult(res.data);
            } else {
                setResult(null);
                setError(res.error);
            }
        });
    };

    useEffect(() => {
        if (!initialCode || didAutoSearch.current) return;
        didAutoSearch.current = true;
        const timer = setTimeout(() => search(initialCode), 0);
        return () => clearTimeout(timer);
    }, [initialCode]);

    const currentStepIndex = result
        ? result.status === "CANCELLED"
            ? -1
            : TRACK_STEPS.findIndex((step) => step.statuses.includes(result.status))
        : -1;

    return (
        <div className="mx-auto max-w-2xl">
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    search(code);
                }}
                className="surface-card p-5 md:p-6"
            >
                <label htmlFor="order-code" className="field-label">
                    Kode pesanan
                </label>
                <div className="flex flex-col gap-3 sm:flex-row">
                    <Input
                        id="order-code"
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        placeholder="mis. HW-ABC234"
                        autoCapitalize="characters"
                        autoComplete="off"
                        className="font-mono uppercase"
                    />
                    <Button type="submit" disabled={pending} className="sm:w-36">
                        {pending ? <Loader2 className="size-5 animate-spin" /> : <Search className="size-5" />}
                        {pending ? "Mencari…" : "Lacak"}
                    </Button>
                </div>
                <p className="field-hint">
                    Kode pesanan diberikan setelah form pemesanan dikirim dan tercantum di pesan WhatsApp Anda.
                </p>
                {error && (
                    <p role="alert" className="mt-3 rounded-btn border border-red-200 bg-red-50 px-3 py-2 text-base text-red-900">
                        {error}
                    </p>
                )}
            </form>

            {result && (
                <div className="mt-6 space-y-6">
                    <div className="surface-card p-5 md:p-6">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <p className="text-sm text-subtle">Kode pesanan</p>
                                <p className="font-mono text-xl font-bold">{result.code}</p>
                            </div>
                            <span
                                className={cn(
                                    "rounded-chip border px-3 py-1 text-sm font-semibold",
                                    ORDER_STATUS_STYLES[result.status]
                                )}
                            >
                                {ORDER_STATUS_LABELS[result.status]}
                            </span>
                        </div>

                        <p className="mt-4 text-base">
                            <span className="text-subtle">Jadwal kirim:</span>{" "}
                            <span className="font-semibold">{formatDateTime(result.deliveryTime)}</span>
                        </p>
                        <p className="text-sm text-subtle">Dipesan pada {formatDateTime(result.createdAt)}</p>

                        {result.status === "CANCELLED" ? (
                            <p className="mt-5 rounded-btn border border-line bg-surface px-4 py-3 text-base">
                                Pesanan ini dibatalkan. Hubungi kami lewat WhatsApp bila ada pertanyaan.
                            </p>
                        ) : (
                            <ol className="mt-6 grid gap-3 sm:grid-cols-5">
                                {TRACK_STEPS.map((step, index) => {
                                    const done = index <= currentStepIndex;
                                    return (
                                        <li key={step.label} className="flex items-center gap-2 sm:flex-col sm:text-center">
                                            <span
                                                className={cn(
                                                    "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-bold",
                                                    done
                                                        ? "border-brand bg-brand text-white"
                                                        : "border-line bg-white text-subtle"
                                                )}
                                            >
                                                {done ? <Check className="size-4" /> : index + 1}
                                            </span>
                                            <span
                                                className={cn(
                                                    "text-sm font-medium",
                                                    done ? "text-ink" : "text-subtle"
                                                )}
                                            >
                                                {step.label}
                                            </span>
                                        </li>
                                    );
                                })}
                            </ol>
                        )}
                    </div>

                    <div className="surface-card p-5 md:p-6">
                        <h2 className="text-lg font-bold">Item pesanan</h2>
                        <ul className="mt-3 divide-y divide-line">
                            {result.items.map((item) => (
                                <li key={item.id} className="py-3">
                                    <p className="text-base font-semibold">
                                        {item.name}
                                        {item.quantity > 1 ? ` ×${item.quantity}` : ""}
                                    </p>
                                    {(item.greetingType || item.targetName) && (
                                        <p className="mt-1 text-sm text-subtle">
                                            {[item.greetingType, item.targetName].filter(Boolean).join(" — ")}
                                        </p>
                                    )}
                                    {item.senderName && (
                                        <p className="text-sm text-subtle">Pengirim: {item.senderName}</p>
                                    )}
                                    {item.cardMessage && (
                                        <p className="mt-1 text-sm italic text-subtle">“{item.cardMessage}”</p>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="surface-card p-5 md:p-6">
                        <h2 className="text-lg font-bold">Foto bukti kirim</h2>
                        {result.proofPhotoUrl ? (
                            <>
                                <div className="relative mt-3 aspect-[4/3] w-full overflow-hidden rounded-card border border-line bg-surface">
                                    <SmartImage
                                        src={result.proofPhotoUrl}
                                        alt="Foto bukti pengiriman pesanan"
                                        sizes="(max-width: 768px) 100vw, 640px"
                                        className="object-cover"
                                    />
                                </div>
                                <p className="mt-3 text-base">
                                    Diterima oleh <span className="font-semibold">{result.receiverName || "penerima"}</span>
                                    {result.arrivedTime ? ` pada ${formatDateTime(result.arrivedTime)}` : ""}.
                                </p>
                            </>
                        ) : (
                            <p className="mt-2 flex items-start gap-2 text-base text-subtle">
                                <PackageSearch className="mt-0.5 size-5 shrink-0" />
                                Foto bukti kirim akan muncul di sini setelah pesanan diantar dan ditandai selesai oleh
                                admin.
                            </p>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
