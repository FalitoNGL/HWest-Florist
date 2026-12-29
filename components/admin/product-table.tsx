"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Copy, Pencil, Search, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { deleteProduct, duplicateProduct } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SmartImage } from "@/components/ui/smart-image";
import { formatRupiah } from "@/lib/format";
import { PRODUCT_TYPE_LABELS, type ProductTypeValue } from "@/lib/constants";
import type { PublicProduct } from "@/lib/types";

export function ProductTable({ products }: { products: PublicProduct[] }) {
    const router = useRouter();
    const [query, setQuery] = useState("");
    const [deleteTarget, setDeleteTarget] = useState<PublicProduct | null>(null);
    const [busyId, setBusyId] = useState<string | null>(null);
    const [, startTransition] = useTransition();

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return products;
        return products.filter(
            (p) =>
                p.name.toLowerCase().includes(q) ||
                (PRODUCT_TYPE_LABELS[p.type as ProductTypeValue] ?? "").toLowerCase().includes(q)
        );
    }, [products, query]);

    const handleDuplicate = (product: PublicProduct) => {
        setBusyId(product.id);
        startTransition(async () => {
            const result = await duplicateProduct(product.id);
            setBusyId(null);
            if (result.ok) {
                toast.success("Produk diduplikat");
                router.refresh();
            } else {
                toast.error(result.error);
            }
        });
    };

    const handleDelete = () => {
        if (!deleteTarget) return;
        const target = deleteTarget;
        setBusyId(target.id);
        startTransition(async () => {
            const result = await deleteProduct(target.id);
            setBusyId(null);
            setDeleteTarget(null);
            if (result.ok) {
                toast.success("Produk dihapus");
                router.refresh();
            } else {
                toast.error(result.error);
            }
        });
    };

    return (
        <div>
            <div className="relative w-full sm:max-w-sm">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-subtle" />
                <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Cari nama atau kategori…"
                    aria-label="Cari produk"
                    className="pl-11 pr-10"
                />
                {query && (
                    <button
                        type="button"
                        onClick={() => setQuery("")}
                        aria-label="Hapus pencarian"
                        className="absolute right-2 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-subtle hover:bg-surface"
                    >
                        <X className="size-4" />
                    </button>
                )}
            </div>

            {products.length === 0 ? (
                <div className="mt-5 rounded-card border-2 border-dashed border-line bg-white p-10 text-center">
                    <p className="text-base font-semibold">Belum ada produk</p>
                    <p className="mt-1 text-base text-subtle">Tambahkan produk pertama lewat tombol Tambah produk.</p>
                </div>
            ) : filtered.length === 0 ? (
                <div className="mt-5 rounded-card border border-line bg-white p-8 text-center">
                    <p className="text-base text-subtle">Tidak ada produk yang cocok dengan “{query}”.</p>
                </div>
            ) : (
                <ul className="mt-5 space-y-2">
                    {filtered.map((product) => (
                        <li
                            key={product.id}
                            className="flex flex-wrap items-center gap-4 rounded-card border border-line bg-white p-3"
                        >
                            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-btn border border-line bg-surface">
                                {product.image ? (
                                    <SmartImage src={product.image} alt="" sizes="64px" className="object-cover" />
                                ) : (
                                    <span className="flex h-full w-full items-center justify-center text-xs text-subtle">
                                        Tanpa foto
                                    </span>
                                )}
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-base font-semibold">{product.name}</p>
                                <p className="text-sm text-subtle">
                                    {PRODUCT_TYPE_LABELS[product.type as ProductTypeValue] ?? product.type} · Stok{" "}
                                    {product.stock}
                                </p>
                                <div className="mt-1 flex flex-wrap items-center gap-2">
                                    <span className="text-base font-bold">{formatRupiah(product.price)}</span>
                                    <span
                                        className={`rounded-chip border px-2 py-0.5 text-xs font-semibold ${
                                            product.isAvailable
                                                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                                                : "border-line bg-surface text-subtle"
                                        }`}
                                    >
                                        {product.isAvailable ? "Tersedia" : "Disembunyikan"}
                                    </span>
                                    {product.isSamplePhoto && (
                                        <span className="rounded-chip border border-line bg-surface px-2 py-0.5 text-xs font-semibold text-subtle">
                                            Foto contoh
                                        </span>
                                    )}
                                    {product.outOfStock && (
                                        <span className="rounded-chip border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800">
                                            Stok habis
                                        </span>
                                    )}
                                </div>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <Button asChild variant="outline" size="sm">
                                    <Link href={`/admin/products/${product.id}`}>
                                        <Pencil className="size-4" /> Ubah
                                    </Link>
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleDuplicate(product)}
                                    disabled={busyId === product.id}
                                >
                                    <Copy className="size-4" /> Duplikat
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="text-red-700 hover:bg-red-50"
                                    onClick={() => setDeleteTarget(product)}
                                    disabled={busyId === product.id}
                                >
                                    <Trash2 className="size-4" /> Hapus
                                </Button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Hapus produk?</DialogTitle>
                        <DialogDescription>
                            “{deleteTarget?.name}” akan dihapus permanen. Produk yang pernah dipakai pesanan tidak bisa
                            dihapus.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteTarget(null)}>
                            Batal
                        </Button>
                        <Button variant="destructive" onClick={handleDelete} disabled={Boolean(busyId)}>
                            Hapus
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
