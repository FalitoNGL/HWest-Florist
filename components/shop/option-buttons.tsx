"use client";

import type { PriceOption } from "@/lib/price-options";
import { formatRupiah } from "@/lib/format";

/**
 * Tombol pilihan ukuran, dipakai di halaman produk dan form pesanan.
 * Warna aktif memakai .chip-active (merah anggur / brand). Harga tetap per pilihan.
 */
export function OptionButtons({
    title,
    options,
    value,
    onChange,
    name,
    hideLabel = false,
}: {
    title: string;
    options: PriceOption[];
    value: string;
    onChange: (id: string) => void;
    /** Nama input hidden yang membawa pilihan ke server (opsional). */
    name?: string;
    hideLabel?: boolean;
}) {
    if (options.length === 0) return null;
    return (
        <div className="mt-4">
            {!hideLabel && <p className="field-label">{title}</p>}
            <div className="flex flex-wrap gap-2" role="group" aria-label={title}>
                {options.map((option) => {
                    const active = value === option.id;
                    return (
                        <button
                            key={option.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => onChange(option.id)}
                            className={`chip${active ? " chip-active" : ""}`}
                        >
                            <span>{option.label}</span>
                            <span className={`text-xs ${active ? "text-white/80" : "text-subtle"}`}>
                                {formatRupiah(option.price)}
                            </span>
                        </button>
                    );
                })}
            </div>
            {name && <input type="hidden" name={name} value={value} />}
        </div>
    );
}
