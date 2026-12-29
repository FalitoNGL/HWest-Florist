"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { saveProduct, type AdminActionResult } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FileUpload } from "@/components/upload/file-upload";
import { formatRupiah } from "@/lib/format";
import { PRODUCT_TYPES, PRODUCT_TYPE_LABELS } from "@/lib/constants";
import type { PublicProduct } from "@/lib/types";

export function ProductForm({
    initial,
    uploadEnabled = false,
}: {
    initial?: PublicProduct | null;
    uploadEnabled?: boolean;
}) {
    const router = useRouter();
    const [state, formAction, pending] = useActionState<AdminActionResult | null, FormData>(saveProduct, null);

    const [name, setName] = useState(initial?.name ?? "");
    const [price, setPrice] = useState(initial ? String(Math.round(initial.price)) : "");
    const [image, setImage] = useState(initial?.image ?? "");
    const [type, setType] = useState<string>(initial?.type ?? "BOARD_FLOWER");

    useEffect(() => {
        if (state?.ok) {
            toast.success(initial ? "Perubahan produk disimpan" : "Produk ditambahkan");
            router.push("/admin/products");
            router.refresh();
        }
    }, [state, initial, router]);

    const errors = state && !state.ok ? state.fieldErrors ?? {} : {};
    const previewImage = image.trim() || "/sementara/bunga-01.jpg";

    return (
        <form action={formAction} className="grid gap-6 lg:grid-cols-[1fr_300px] lg:items-start">
            {initial && <input type="hidden" name="id" value={initial.id} />}

            <div className="space-y-5">
                {state && !state.ok && (
                    <div role="alert" className="rounded-card border border-red-200 bg-red-50 px-4 py-3 text-base text-red-900">
                        {state.error}
                    </div>
                )}

                <section className="surface-card space-y-4 p-5 md:p-6">
                    <h2 className="text-lg font-bold">Data produk</h2>
                    <div>
                        <Label htmlFor="name">Nama produk</Label>
                        <Input
                            id="name"
                            name="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                            maxLength={150}
                        />
                        {errors.name && <p className="field-error">{errors.name}</p>}
                    </div>
                    <div>
                        <Label htmlFor="description">Deskripsi</Label>
                        <Textarea
                            id="description"
                            name="description"
                            defaultValue={initial?.description ?? ""}
                            maxLength={2000}
                            placeholder="Ukuran, isi, cara pasang, dll."
                        />
                        {errors.description && <p className="field-error">{errors.description}</p>}
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <Label htmlFor="type">Kategori</Label>
                            <select
                                id="type"
                                name="type"
                                value={type}
                                onChange={(e) => setType(e.target.value)}
                                className="h-11 w-full rounded-btn border border-line bg-white px-3.5 text-base text-ink outline-none focus-visible:border-brand"
                            >
                                {PRODUCT_TYPES.map((t) => (
                                    <option key={t} value={t}>
                                        {PRODUCT_TYPE_LABELS[t]}
                                    </option>
                                ))}
                            </select>
                            {errors.type && <p className="field-error">{errors.type}</p>}
                        </div>
                        <div>
                            <Label htmlFor="price">Harga mulai (Rp)</Label>
                            <Input
                                id="price"
                                name="price"
                                type="number"
                                min={0}
                                step={1000}
                                value={price}
                                onChange={(e) => setPrice(e.target.value)}
                                required
                            />
                            {errors.price && <p className="field-error">{errors.price}</p>}
                        </div>
                        <div>
                            <Label htmlFor="stock">Stok</Label>
                            <Input
                                id="stock"
                                name="stock"
                                type="number"
                                min={0}
                                defaultValue={initial ? String(initial.stock) : "0"}
                            />
                        </div>
                        <div>
                            <Label>Unggah foto produk</Label>
                            <div className="mt-1.5">
                                <FileUpload value={image} onChange={(url) => setImage(url ?? "")} uploadEnabled={uploadEnabled} />
                            </div>
                        </div>
                        <div>
                            <Label htmlFor="image">URL gambar</Label>
                            <Input
                                id="image"
                                name="image"
                                value={image}
                                onChange={(e) => setImage(e.target.value)}
                                placeholder="/sementara/bunga-01.jpg atau https://…"
                            />
                            {errors.image && <p className="field-error">{errors.image}</p>}
                        </div>
                    </div>
                    <label className="flex min-h-[44px] items-center gap-3 text-base font-medium">
                        <input
                            type="checkbox"
                            name="isAvailable"
                            defaultChecked={initial?.isAvailable ?? true}
                            className="size-5 accent-[#8E2F52]"
                        />
                        Produk tersedia di katalog (hapus centang untuk menyembunyikan)
                    </label>
                    <label className="flex min-h-[44px] items-center gap-3 text-base font-medium">
                        <input
                            type="checkbox"
                            name="outOfStock"
                            defaultChecked={initial?.outOfStock ?? false}
                            className="size-5 accent-[#8E2F52]"
                        />
                        Tandai stok habis
                    </label>
                </section>
            </div>

            <div className="space-y-5">
                <section className="surface-card space-y-3 p-5 md:p-6">
                    <h2 className="text-lg font-bold">Pratinjau</h2>
                    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-card border border-line bg-surface">
                        <img src={previewImage} alt="Pratinjau gambar produk" className="h-full w-full object-cover" />
                    </div>
                    <p className="text-base font-semibold">{name || "Nama produk"}</p>
                    <p className="text-base text-subtle">
                        <span className="font-bold text-ink">{formatRupiah(Number(price) || 0)}</span> ·{" "}
                        {PRODUCT_TYPE_LABELS[type as keyof typeof PRODUCT_TYPE_LABELS] ?? type}
                    </p>
                </section>

                <Button type="submit" className="w-full" size="lg" disabled={pending}>
                    {pending ? <Loader2 className="size-5 animate-spin" /> : <Save className="size-5" />}
                    {pending ? "Menyimpan…" : initial ? "Simpan perubahan" : "Tambah produk"}
                </Button>
            </div>
        </form>
    );
}
