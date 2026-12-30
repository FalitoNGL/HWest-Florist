"use client";

import { useActionState, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/social";
import { createOrder, type OrderFormState } from "@/app/actions/order";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { PRODUCT_TYPES, PRODUCT_TYPE_LABELS, BOARD_TYPES, BOARD_PICKUP_NOTE, DP_NOTE, PAYMENT_NOTE } from "@/lib/constants";
import { downPaymentAmount, PAYMENT_METHOD_LABELS, PAYMENT_METHOD_VALUES, PAYMENT_OPTION_LABELS, PAYMENT_OPTION_VALUES } from "@/lib/payment";
import { formatDate, formatRupiah } from "@/lib/format";
import { computeUnitPrice, getPriceOptions, productOptionLabel } from "@/lib/price-options";
import { MAP_EMBED_URL, MAP_LINK_URL } from "@/lib/constants";
import { OptionButtons } from "@/components/shop/option-buttons";
import { freeGandengFor, GANDENG_PROMO_LABEL, isGandengPromoItem } from "@/lib/promo";
import { DeliveryNote } from "@/components/ui/delivery-note";
import { MapPicker, type MapPoint } from "@/components/order/map-picker";
import {
    FULFILLMENT_LABELS,
    isBoardType,
    isInBatam,
    OUT_OF_RANGE_MESSAGE,
    PICKUP_BOARD_BLOCKED,
    PICKUP_NOTE,
} from "@/lib/fulfillment";
import { CARD_MESSAGE_MAX, CARD_MODE_LABELS, CARD_TEMPLATES, type CardMode } from "@/lib/card-templates";
import { GREETING_BY_EVENT } from "@/lib/home-content";
import {
    earliestDate,
    earliestDeliverySlot,
    isOutsideStoreHours,
    leadGroupOf,
    leadMessage,
    OUTSIDE_HOURS_NOTE,
    STOCK_NOTE,
    URGENT_NOTE,
    validateDeliverySchedule,
    type LeadGroup,
    type ScheduleFieldErrors,
} from "@/lib/schedule";
import type { PublicProduct } from "@/lib/types";

// Contoh ucapan sekali klik; acaranya sama dengan beranda (lib/home-content.ts), lalu bisa diedit bebas.
const GREETING_SUGGESTIONS = Array.from(new Set(GREETING_BY_EVENT.flatMap((group) => group.texts)));

function todayJakarta(): string {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());
}

function FieldError({ message }: { message?: string }) {
    if (!message) return null;
    return <p className="field-error">{message}</p>;
}

type FormValues = {
    greetingType: string;
    targetName: string;
    senderName: string;
    cardMessage: string;
    theme: string;
    budget: string;
    notes: string;
    deliveryDate: string;
    deliveryTime: string;
    customerName: string;
    customerPhone: string;
    recipientName: string;
    recipientPhone: string;
    deliveryAddress: string;
};

const INITIAL_VALUES: FormValues = {
    greetingType: "",
    targetName: "",
    senderName: "",
    cardMessage: "",
    theme: "",
    budget: "",
    notes: "",
    deliveryDate: "",
    deliveryTime: "10:00",
    customerName: "",
    customerPhone: "",
    recipientName: "",
    recipientPhone: "",
    deliveryAddress: "",
};

export function OrderForm({
    products,
    initialProductId = "",
    initialCategory = "",
    initialUkuran = "",
    storeHours = "08.00–22.00",
    cutoffTime = "22:00",
    waPhone = "",
    storeName = "HWest Florist",
    storeAddress = "",
    closedDates = [],
}: {
    products: PublicProduct[];
    initialProductId?: string;
    initialCategory?: string;
    initialUkuran?: string;
    storeHours?: string;
    cutoffTime?: string;
    waPhone?: string;
    storeName?: string;
    storeAddress?: string;
    closedDates?: string[];
}) {
    const [state, formAction, pending] = useActionState<OrderFormState, FormData>(createOrder, null);
    const [productId, setProductId] = useState(() => products.find((p) => p.id === initialProductId)?.id ?? "");
    const [category, setCategory] = useState<string>(() => {
        if (initialProductId && products.some((p) => p.id === initialProductId)) return "";
        return (PRODUCT_TYPES as readonly string[]).includes(initialCategory) ? initialCategory : "";
    });
    const [quantity, setQuantity] = useState(1);
    const [ukuranId, setUkuranId] = useState(initialUkuran);
    const [fulfillment, setFulfillment] = useState<"DELIVERY" | "PICKUP">("DELIVERY");
    const [mapPoint, setMapPoint] = useState<MapPoint | null>(null);
    const [mapError, setMapError] = useState("");
    // Penerima: default "saya sendiri yang menerima". Papan bunga dan
    // ambil di toko tidak meminta nama/nomor penerima (server mengisi).
    const [recipientSelf, setRecipientSelf] = useState(true);
    const [paymentMethod, setPaymentMethod] = useState<string>("TRANSFER_BANK");
    const [paymentOption, setPaymentOption] = useState<string>("FULL");
    // Simpan isian form:
    // - React 19 mereset field native setelah <form action>, jadi semua kolom teks wajib
    //   controlled (value + onChange) agar tidak terhapus saat server menolak pesanan.
    // - Select produk perlu dipulihkan manual lewat ref karena prop value tidak berubah.
    const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
    // Jadwal tercepat yang sah diisi otomatis dan mengikuti aturan produk yang dipilih.
    const [scheduleTouched, setScheduleTouched] = useState(false);
    // Templat tidak menimpa ketikan pelanggan tanpa konfirmasi.
    function applyTemplate(text: string) {
        const current = values.cardMessage.trim();
        const isTemplate = CARD_TEMPLATES.some((t) => t.text === current);
        if (!current || isTemplate) {
            setValues((prev) => ({ ...prev, cardMessage: text }));
            setPendingTemplate("");
        } else {
            setPendingTemplate(text);
        }
    }

    const setValue = (field: keyof FormValues) => (event: { target: { value: string } }) => {
        setValues((prev) => ({ ...prev, [field]: event.target.value }));
        if (field === "deliveryDate" || field === "deliveryTime") {
            setScheduleTouched(true);
            setClientErrors((prev) => ({ ...prev, [field]: undefined }));
        }
    };
    const [clientErrors, setClientErrors] = useState<ScheduleFieldErrors>({});
    const [deliveryErrors, setDeliveryErrors] = useState<{ deliveryAddress?: string; map?: string }>({});
    // Contoh ucapan: acara dipilih dulu, contoh hanya untuk acara itu (hemat tinggi di HP).
    const [acaraUcapan, setAcaraUcapan] = useState("");
    // Kartu ucapan buket: templat, tulis sendiri, atau tanpa kartu.
    const [cardMode, setCardMode] = useState<CardMode>("sendiri");
    const [pendingTemplate, setPendingTemplate] = useState("");
    const openedRef = useRef(false);
    const productSelectRef = useRef<HTMLSelectElement>(null);

    // React 19 mengosongkan field native setelah <form action>. Select produk tidak ikut
    // di-render ulang karena prop value tidak berubah, jadi nilainya dipulihkan manual.
    useEffect(() => {
        if (state && !state.success && productSelectRef.current && productSelectRef.current.value !== productId) {
            productSelectRef.current.value = productId;
        }
    }, [state, productId]);

    const selectedProduct = useMemo(() => products.find((p) => p.id === productId) ?? null, [products, productId]);
    // Kelompok aturan waktu mengikuti produk/kategori yang dipilih (bawaan H-1 / custom).
    const leadGroup: LeadGroup = leadGroupOf(selectedProduct?.type ?? (category as never)) ?? "H1";
    const isStockGroup = leadGroup === "HOURS3";

    // Isi otomatis tanggal/jam dengan jadwal tercepat yang sah, selama pelanggan belum mengubahnya.
    // Dijalankan di effect (bukan saat render) agar nilai dari server dan klien tidak berbeda.
    useEffect(() => {
        if (scheduleTouched) return;
        const slot = earliestDeliverySlot(new Date(), leadGroup, cutoffTime);
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setValues((prev) =>
            prev.deliveryDate === slot.date && prev.deliveryTime === slot.time
                ? prev
                : { ...prev, deliveryDate: slot.date, deliveryTime: slot.time }
        );
    }, [leadGroup, cutoffTime, scheduleTouched]);
    const contohUcapan = GREETING_BY_EVENT.find((group) => group.acara === acaraUcapan)?.texts ?? [];
    const priceOptions = selectedProduct ? getPriceOptions(selectedProduct.type) : { ukuran: [], mulai: false };
    const effectiveUkuran = priceOptions.ukuran.some((o) => o.id === ukuranId) ? ukuranId : priceOptions.ukuran[0]?.id ?? "";
    const unitPrice = selectedProduct
        ? computeUnitPrice(selectedProduct.price, selectedProduct.type, effectiveUkuran)
        : 0;
    const effectiveType = selectedProduct?.type ?? (productId ? null : category || null);

    const isBoard = effectiveType ? BOARD_TYPES.includes(effectiveType as (typeof BOARD_TYPES)[number]) : false;
    // Papan bunga tidak bisa diambil di toko: pilihan PICKUP diabaikan untuk papan bunga.
    const effectiveFulfillment: "DELIVERY" | "PICKUP" = isBoard && fulfillment === "PICKUP" ? "DELIVERY" : fulfillment;
    const isStanding = effectiveType === "STANDING_FLOWER" || effectiveType === "TABLE_FLOWER";
    const isBouquet = effectiveType?.startsWith("BOUQUET") ?? false;
    const showTextFields = isBoard || isStanding;
    const showCardFields = isBouquet;
    const showCustomFields = effectiveType === "CUSTOM" || effectiveType === "DECORATION";
    // Nomor bagian tidak boleh loncat: bagian 3 hanya muncul bila ada isinya.
    const showBagianUcapan = showTextFields || showCardFields || showCustomFields;

    const serverErrors = state && !state.success ? state.fieldErrors ?? {} : {};
    const errors: Record<string, string> = { ...serverErrors, ...clientErrors };

    // Validasi jadwal di client sebelum dikirim; server memeriksa ulang dengan aturan yang sama.
    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        const scheduleErrors = validateDeliverySchedule(values.deliveryDate, values.deliveryTime, new Date(), {
            group: leadGroup,
            cutoffTime,
        });
        // Tanggal tutup toko ditolak (server memeriksa ulang).
        if (closedDates.includes(values.deliveryDate)) {
            scheduleErrors.deliveryDate = "Toko tutup pada tanggal ini. Pilih tanggal lain.";
        }
        const hasScheduleError = Boolean(scheduleErrors.deliveryDate || scheduleErrors.deliveryTime);
        setClientErrors(scheduleErrors);

        // Validasi penerimaan: diantar wajib alamat + titik peta; ambil di toko tidak perlu alamat.
        const deliveryErrors: { deliveryAddress?: string; map?: string } = {};
        if (effectiveFulfillment === "DELIVERY") {
            if (values.deliveryAddress.trim().length < 10) {
                deliveryErrors.deliveryAddress = "Alamat lengkap minimal 10 karakter";
            }
            if (!mapPoint) {
                deliveryErrors.map = "Titik peta alamat antar wajib ditandai";
            } else if (!isInBatam(mapPoint.lat, mapPoint.lng)) {
                deliveryErrors.map = OUT_OF_RANGE_MESSAGE;
            }
        }
        setDeliveryErrors(deliveryErrors);
        setMapError(deliveryErrors.map ?? "");

        if (hasScheduleError || deliveryErrors.deliveryAddress || deliveryErrors.map) {
            event.preventDefault();
            const firstInvalid = scheduleErrors.deliveryDate
                ? "deliveryDate"
                : scheduleErrors.deliveryTime
                  ? "deliveryTime"
                  : deliveryErrors.deliveryAddress
                    ? "deliveryAddress"
                    : "mapInput";
            document.getElementById(firstInvalid)?.focus();
        }
    }

    // Buka WhatsApp otomatis sekali saat pesanan berhasil disimpan.
    useEffect(() => {
        if (state?.success && !openedRef.current) {
            openedRef.current = true;
            try {
                window.open(state.waUrl, "_blank", "noopener,noreferrer");
            } catch {
                // popup diblokir: tombol manual tetap tersedia
            }
        }
    }, [state]);

    if (state?.success) {
        return (
            <div className="surface-card mx-auto max-w-xl p-6 text-center md:p-8">
                <h2 className="mt-4 text-2xl font-bold">Pesanan tersimpan</h2>
                <p className="mt-2 text-base text-subtle">
                    Simpan kode pesanan berikut untuk melacak status dan melihat foto bukti kirim.
                </p>
                <p className="mt-4 rounded-btn border border-dashed border-brand bg-brand/5 px-4 py-3 font-mono text-2xl font-bold tracking-wider text-brand">
                    {state.orderCode}
                </p>
                <p className="mt-4 text-base text-subtle">
                    Jendela WhatsApp biasanya terbuka otomatis. Jika tidak, tekan tombol di bawah untuk mengirim
                    rincian pesanan ke admin.
                </p>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
                    <Button asChild size="lg" variant="wa">
                        <a href={state.waUrl} target="_blank" rel="noopener noreferrer">
                            <WhatsAppIcon className="size-5" /> Buka WhatsApp
                        </a>
                    </Button>
                    <Button asChild size="lg" variant="outline">
                        <Link href={`/track?kode=${encodeURIComponent(state.orderCode)}`}>
                            Lacak pesanan ini
                        </Link>
                    </Button>
                </div>
                <p className="mt-6 text-sm text-subtle">
                    Ingin memesan lagi? <Link href="/order" className="font-semibold text-brand hover:underline">Buat pesanan baru</Link>.
                </p>
            </div>
        );
    }

    return (
        <form
            action={formAction}
            onSubmit={handleSubmit}
            className="grid gap-8 lg:grid-cols-[1fr_340px] lg:items-start"
            noValidate
        >
            {/* Honeypot anti-spam: tersembunyi dari pengguna, hanya terisi oleh bot */}
            <div aria-hidden="true" className="pointer-events-none absolute -left-[9999px] top-auto h-px w-px overflow-hidden">
                <label htmlFor="website">Website</label>
                <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
            </div>
            <div className="space-y-8">
                {state && !state.success && (
                    <div role="alert" className="rounded-card border border-red-200 bg-red-50 px-4 py-3 text-base text-red-900">
                        {state.error}
                    </div>
                )}

                {/* 1. Produk / kategori */}
                <fieldset className="surface-card p-5 md:p-6">
                    <legend className="sr-only">Produk</legend>
                    <h2 className="text-xl font-bold">1. Pilih produk</h2>
                    <p className="mt-1 text-base text-subtle">Pilih dari katalog, atau ajukan permintaan custom.</p>

                    <div className="mt-4">
                        <Label htmlFor="productId">Produk</Label>
                        <select
                            id="productId"
                            name="productId"
                            ref={productSelectRef}
                            value={productId}
                            onChange={(e) => {
                                setProductId(e.target.value);
                                setUkuranId("");
                            }}
                            className="h-11 w-full rounded-btn border border-line bg-white px-3.5 text-base text-ink outline-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/25"
                        >
                            <option value="">— Permintaan custom —</option>
                            {products
                                .filter((p) => p.isAvailable)
                                .map((product) => {
                                    return (
                                        <option key={product.id} value={product.id}>
                                            {productOptionLabel(product.name, product.type, product.price)}
                                        </option>
                                    );
                                })}
                        </select>
                        <FieldError message={errors.productId} />
                    </div>

                    {!productId && (
                        <div className="mt-4">
                            <p className="field-label">Kategori permintaan</p>
                            <div className="flex flex-wrap gap-2">
                                {PRODUCT_TYPES.map((type) => (
                                    <button
                                        key={type}
                                        type="button"
                                        onClick={() => setCategory(type)}
                                        aria-pressed={category === type}
                                        className={cn("chip", category === type && "chip-active")}
                                    >
                                        {PRODUCT_TYPE_LABELS[type]}
                                    </button>
                                ))}
                            </div>
                            <input type="hidden" name="category" value={productId ? "" : category} />
                            <FieldError message={errors.category} />
                        </div>
                    )}

                    {selectedProduct && (
                        <input type="hidden" name="category" value={selectedProduct.type} />
                    )}

                    {selectedProduct && priceOptions.ukuran.length > 0 && (
                        <div className="mt-4">
                            <OptionButtons
                                title="Ukuran"
                                name="optionUkuran"
                                options={priceOptions.ukuran}
                                value={effectiveUkuran}
                                onChange={setUkuranId}
                            />
                            <FieldError message={errors.optionUkuran} />
                            <p className="mt-2 text-sm font-semibold text-ink">
                                Harga terpilih:{" "}
                                {formatRupiah(priceOptions.ukuran.find((o) => o.id === effectiveUkuran)?.price ?? unitPrice)}
                                {priceOptions.ukuran.find((o) => o.id === effectiveUkuran)?.label
                                    ? ` (${priceOptions.ukuran.find((o) => o.id === effectiveUkuran)?.label})`
                                    : ""}
                            </p>
                        </div>
                    )}
                    {selectedProduct?.outOfStock && (
                        <p className="mt-3 rounded-btn border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm text-amber-900">
                            Stok sedang habis. Tergantung stok, kami pastikan lewat WhatsApp.
                        </p>
                    )}
                    {selectedProduct && isGandengPromoItem(selectedProduct.type, effectiveUkuran) && (
                        <p className="mt-3 text-sm font-semibold text-brand">{GANDENG_PROMO_LABEL}.</p>
                    )}
                </fieldset>

                {/* 2. Cara terima & jadwal: pilih cara terima dulu, lalu tanggal/jam, lalu alamat/peta atau kartu toko */}
                <fieldset className="surface-card p-5 md:p-6">
                    <legend className="sr-only">Cara terima dan jadwal</legend>
                    <h2 className="text-xl font-bold">2. Cara terima & jadwal</h2>

                    <div className="mt-4">
                        <p className="text-sm font-semibold text-ink">Cara menerima</p>
                        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Cara menerima pesanan">
                            {(["DELIVERY", "PICKUP"] as const).map((mode) => {
                                const disabled = mode === "PICKUP" && isBoard;
                                return (
                                    <button
                                        key={mode}
                                        type="button"
                                        aria-pressed={effectiveFulfillment === mode}
                                        disabled={disabled}
                                        onClick={() => {
                                            setFulfillment(mode);
                                            setDeliveryErrors({});
                                            setMapError("");
                                        }}
                                        className={cn("chip", effectiveFulfillment === mode && "chip-active", disabled && "cursor-not-allowed opacity-45")}
                                    >
                                        {FULFILLMENT_LABELS[mode]}
                                    </button>
                                );
                            })}
                        </div>
                        <input type="hidden" name="fulfillment" value={effectiveFulfillment} />
                        {isBoard && <p className="field-hint">{PICKUP_BOARD_BLOCKED}</p>}
                        {effectiveFulfillment === "PICKUP" && <p className="field-hint">{PICKUP_NOTE}</p>}
                        <FieldError message={errors.fulfillment} />
                    </div>

                    <div className="mt-4 grid gap-4 sm:grid-cols-3">
                        <div>
                            <Label htmlFor="deliveryDate">{effectiveFulfillment === "PICKUP" ? "Tanggal ambil" : "Tanggal antar"}</Label>
                            <Input
                                id="deliveryDate"
                                name="deliveryDate"
                                type="date"
                                required
                                min={isStockGroup ? todayJakarta() : earliestDate(new Date(), leadGroup, cutoffTime)}
                                value={values.deliveryDate}
                                onChange={setValue("deliveryDate")}
                                aria-invalid={Boolean(errors.deliveryDate)}
                            />
                            <FieldError message={errors.deliveryDate} />
                        </div>
                        <div>
                            <Label htmlFor="deliveryTime">{effectiveFulfillment === "PICKUP" ? "Jam ambil (WIB)" : "Jam antar (WIB)"}</Label>
                            <Input
                                id="deliveryTime"
                                name="deliveryTime"
                                type="time"
                                required
                                value={values.deliveryTime}
                                onChange={setValue("deliveryTime")}
                                aria-invalid={Boolean(errors.deliveryTime)}
                            />
                            <FieldError message={errors.deliveryTime} />
                        </div>
                        <div>
                            <Label htmlFor="quantity">Jumlah</Label>
                            <Input
                                id="quantity"
                                name="quantity"
                                type="number"
                                min={1}
                                max={50}
                                value={quantity}
                                onChange={(e) => setQuantity(Math.max(1, Math.min(50, Number(e.target.value) || 1)))}
                                aria-invalid={Boolean(errors.quantity)}
                            />
                            <FieldError message={errors.quantity} />
                        </div>
                    </div>
                    <p className="field-hint">
                        {leadMessage(leadGroup, cutoffTime)} Jam antar bebas 24 jam. Jam toko {storeHours} WIB; bila di
                        luar jam buka, akan dikonfirmasi lewat WhatsApp.
                    </p>
                    {isOutsideStoreHours(values.deliveryTime) && (
                        <p className="mt-2 text-sm font-medium text-brand">{OUTSIDE_HOURS_NOTE}.</p>
                    )}
                    {closedDates.length > 0 && (
                        <p className="mt-2 text-sm text-subtle">
                            Toko tutup pada:{" "}
                            {closedDates
                                .filter((date) => date >= todayJakarta())
                                .map((date) => formatDate(`${date}T00:00:00+07:00`))
                                .join(", ")}
                            .
                        </p>
                    )}
                    <p className="mt-2 text-sm font-semibold text-ink">
                        {URGENT_NOTE}{" "}
                        <a
                            href={`https://wa.me/${waPhone}?text=${encodeURIComponent(
                                `Halo HWest Florist, saya butuh segera${selectedProduct ? `: ${selectedProduct.name}` : ""}.`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[32px] items-center gap-1 font-semibold text-wa underline-offset-2 hover:underline"
                        >
                            <WhatsAppIcon className="size-4" /> Chat sekarang
                        </a>
                    </p>

                    {effectiveFulfillment === "DELIVERY" && (
                        <>
                            <div className="mt-4">
                                <Label htmlFor="deliveryAddress">Alamat lengkap pengiriman</Label>
                                <Textarea
                                    id="deliveryAddress"
                                    name="deliveryAddress"
                                    required
                                    placeholder="Nama jalan, nomor rumah, patokan, kelurahan, kota"
                                    minLength={10}
                                    value={values.deliveryAddress}
                                    onChange={setValue("deliveryAddress")}
                                />
                                <FieldError message={errors.deliveryAddress ?? deliveryErrors.deliveryAddress} />
                            </div>
                            <MapPicker
                                point={mapPoint}
                                onChange={(next) => {
                                    setMapPoint(next);
                                    setMapError("");
                                }}
                                error={mapError}
                                waPhone={waPhone}
                                productName={selectedProduct?.name ?? ""}
                            />
                            {isBoard ? (
                                <p className="mt-3 text-sm text-subtle">
                                    Penerima diisi otomatis dari data pemesan. Dihubungi kurir saat pengantaran.
                                </p>
                            ) : (
                                <fieldset className="mt-4 border-0 p-0 m-0">
                                    <legend className="text-sm font-semibold text-ink">Penerima</legend>
                                    <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Penerima pesanan">
                                        <button
                                            type="button"
                                            aria-pressed={recipientSelf}
                                            onClick={() => setRecipientSelf(true)}
                                            className={cn("chip", recipientSelf && "chip-active")}
                                        >
                                            Saya sendiri yang menerima
                                        </button>
                                        <button
                                            type="button"
                                            aria-pressed={!recipientSelf}
                                            onClick={() => setRecipientSelf(false)}
                                            className={cn("chip", !recipientSelf && "chip-active")}
                                        >
                                            Lainnya
                                        </button>
                                    </div>
                                    <input type="hidden" name="recipientSelf" value={recipientSelf ? "1" : "0"} />
                                    {!recipientSelf && (
                                        <div className="mt-3 grid gap-4 sm:grid-cols-2">
                                            <div>
                                                <Label htmlFor="recipientName">Nama penerima</Label>
                                                <Input
                                                    id="recipientName"
                                                    name="recipientName"
                                                    value={values.recipientName}
                                                    onChange={setValue("recipientName")}
                                                    required={!recipientSelf}
                                                />
                                                <FieldError message={errors.recipientName} />
                                            </div>
                                            <div>
                                                <Label htmlFor="recipientPhone">WhatsApp penerima</Label>
                                                <Input
                                                    id="recipientPhone"
                                                    name="recipientPhone"
                                                    type="tel"
                                                    inputMode="tel"
                                                    placeholder="08xx xxxx xxxx"
                                                    value={values.recipientPhone}
                                                    onChange={setValue("recipientPhone")}
                                                    required={!recipientSelf}
                                                />
                                                <FieldError message={errors.recipientPhone} />
                                            </div>
                                        </div>
                                    )}
                                    {recipientSelf && (
                                        <p className="mt-2 text-sm text-subtle">
                                            Penerima diisi otomatis dari data pemesan. Dihubungi kurir saat pengantaran.
                                        </p>
                                    )}
                                </fieldset>
                            )}
                        </>
                    )}
                    {effectiveFulfillment === "PICKUP" && (
                        <div className="mt-4 rounded-card border border-line bg-ivory p-4 sm:p-5">
                            <p className="font-semibold text-ink">Ambil di {storeName}</p>
                            <p className="mt-1 text-sm text-subtle">{storeAddress}</p>
                            <div className="mt-3 overflow-hidden rounded-btn border border-line">
                                <iframe
                                    src={MAP_EMBED_URL}
                                    title={`Lokasi ${storeName}`}
                                    loading="lazy"
                                    referrerPolicy="no-referrer-when-downgrade"
                                    className="h-56 w-full"
                                />
                            </div>
                            <div className="mt-3 flex flex-wrap gap-2">
                                <a
                                    href={MAP_LINK_URL}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex min-h-[44px] items-center gap-2 rounded-btn border border-line px-4 text-sm font-semibold text-ink hover:bg-surface"
                                >
                                    Buka di Google Maps
                                </a>
                            </div>
                            <p className="mt-2 text-xs text-subtle">Jam buka: {storeHours}</p>
                        </div>
                    )}
                </fieldset>

                {/* 3. Ucapan / permintaan khusus (hanya untuk jenis produk tertentu) */}
                {showBagianUcapan && (
                    <fieldset className="surface-card p-5 md:p-6">
                        <legend className="sr-only">Ucapan dan permintaan khusus</legend>
                        <h2 className="text-xl font-bold">3. Ucapan & permintaan</h2>

                        {showTextFields && (
                            <div className="mt-4 space-y-4">
                                <div>
                                    <Label htmlFor="greetingType">Jenis ucapan</Label>
                                    <Input
                                        id="greetingType"
                                        name="greetingType"
                                        list="greeting-suggestions"
                                        placeholder="mis. Selamat Grand Opening"
                                        value={values.greetingType}
                                        onChange={setValue("greetingType")}
                                    />
                                    <datalist id="greeting-suggestions">
                                        {GREETING_SUGGESTIONS.map((item) => (
                                            <option key={item} value={item} />
                                        ))}
                                    </datalist>
                                    <div className="mt-2 space-y-2">
                                        <p className="field-hint">Pilih acara dulu untuk melihat contoh ucapan (bisa diedit):</p>
                                        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Acara untuk contoh ucapan">
                                            {GREETING_BY_EVENT.map((group) => (
                                                <button
                                                    key={group.acara}
                                                    type="button"
                                                    onClick={() =>
                                                        setAcaraUcapan((prev) =>
                                                            prev === group.acara ? "" : group.acara
                                                        )
                                                    }
                                                    aria-pressed={acaraUcapan === group.acara}
                                                    className={cn(
                                                        "chip h-9 min-h-0 px-3 text-sm",
                                                        acaraUcapan === group.acara && "chip-active"
                                                    )}
                                                >
                                                    {group.acara}
                                                </button>
                                            ))}
                                        </div>
                                        {contohUcapan.length > 0 && (
                                            <div className="flex flex-wrap items-center gap-1.5">
                                                {contohUcapan.map((text) => (
                                                    <button
                                                        key={text}
                                                        type="button"
                                                        onClick={() =>
                                                            setValues((prev) => ({ ...prev, greetingType: text }))
                                                        }
                                                        aria-pressed={values.greetingType === text}
                                                        className={cn(
                                                            "chip h-9 min-h-0 px-3 text-sm",
                                                            values.greetingType === text && "chip-active"
                                                        )}
                                                    >
                                                        {text}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    <FieldError message={errors.greetingType} />
                                </div>
                                <div>
                                    <Label htmlFor="targetName">Teks utama papan</Label>
                                    <Input
                                        id="targetName"
                                        name="targetName"
                                        placeholder="mis. Budi & Siti / PT Maju Jaya"
                                        value={values.targetName}
                                        onChange={setValue("targetName")}
                                    />
                                    <FieldError message={errors.targetName} />
                                </div>
                                <div>
                                    <Label htmlFor="senderName">Pengirim</Label>
                                    <Input
                                        id="senderName"
                                        name="senderName"
                                        placeholder="mis. Keluarga Besar"
                                        value={values.senderName}
                                        onChange={setValue("senderName")}
                                    />
                                    <FieldError message={errors.senderName} />
                                </div>
                            </div>
                        )}

                        {showCardFields && (
                            <div className="mt-4 space-y-4">
                                <div>
                                    <Label htmlFor="cardMessage">Kartu ucapan</Label>
                                    <div className="mt-1.5 flex flex-wrap gap-2" role="group" aria-label="Jenis kartu ucapan">
                                        {(Object.keys(CARD_MODE_LABELS) as CardMode[]).map((mode) => (
                                            <button
                                                key={mode}
                                                type="button"
                                                aria-pressed={cardMode === mode}
                                                onClick={() => setCardMode(mode)}
                                                className={cn("chip", cardMode === mode && "chip-active")}
                                            >
                                                {CARD_MODE_LABELS[mode]}
                                            </button>
                                        ))}
                                    </div>
                                    <p className="field-hint">
                                        {cardMode === "tanpa"
                                            ? "Buket dikirim tanpa kartu. Teks yang sudah ditulis tidak dikirim."
                                            : cardMode === "templat"
                                              ? "Pilih templat, lalu sunting teksnya bila perlu."
                                              : "Tulis ucapan sendiri, maksimal 500 karakter."}
                                    </p>

                                    {cardMode === "templat" && (
                                        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Templat kartu">
                                            {CARD_TEMPLATES.map((template) => (
                                                <button
                                                    key={template.id}
                                                    type="button"
                                                    aria-pressed={values.cardMessage === template.text}
                                                    onClick={() => applyTemplate(template.text)}
                                                    className={cn(
                                                        "chip h-9 min-h-0 px-3 text-sm",
                                                        values.cardMessage === template.text && "chip-active"
                                                    )}
                                                >
                                                    {template.label}
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {pendingTemplate && (
                                        <div
                                            role="alert"
                                            className="mt-3 rounded-btn border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm text-amber-900"
                                        >
                                            <p>Ganti ucapan yang sudah ditulis dengan templat ini?</p>
                                            <div className="mt-2 flex gap-2">
                                                <button
                                                    type="button"
                                                    className="chip h-9 min-h-0 px-3 text-sm chip-active"
                                                    onClick={() => {
                                                        setValues((prev) => ({ ...prev, cardMessage: pendingTemplate }));
                                                        setPendingTemplate("");
                                                    }}
                                                >
                                                    Ganti
                                                </button>
                                                <button
                                                    type="button"
                                                    className="chip h-9 min-h-0 px-3 text-sm"
                                                    onClick={() => setPendingTemplate("")}
                                                >
                                                    Batal
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    {cardMode !== "tanpa" && (
                                        <>
                                            <Textarea
                                                id="cardMessage"
                                                name="cardMessage"
                                                placeholder="Tulis pesan yang akan dicetak di kartu"
                                                maxLength={CARD_MESSAGE_MAX}
                                                value={values.cardMessage}
                                                onChange={setValue("cardMessage")}
                                                className="mt-3"
                                            />
                                            <p className="field-hint text-right">
                                                {values.cardMessage.length}/{CARD_MESSAGE_MAX}
                                            </p>
                                        </>
                                    )}
                                    {cardMode === "tanpa" && <input type="hidden" name="cardMessage" value="" />}
                                    <FieldError message={errors.cardMessage} />

                                    {cardMode !== "tanpa" && (
                                        <div className="mt-4 rounded-card border border-line bg-ivory p-5">
                                            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">
                                                Pratinjau kartu
                                            </p>
                                            <p className="mt-2 whitespace-pre-line font-display text-xl leading-snug text-ink">
                                                {values.cardMessage.trim() || "Teks kartu akan tampil di sini."}
                                            </p>
                                            {values.senderName.trim() && (
                                                <p className="mt-3 text-sm text-subtle">— {values.senderName.trim()}</p>
                                            )}
                                        </div>
                                    )}
                                </div>
                                <div>
                                    <Label htmlFor="senderName">Pengirim</Label>
                                    <Input
                                        id="senderName"
                                        name="senderName"
                                        placeholder="mis. Rina"
                                        value={values.senderName}
                                        onChange={setValue("senderName")}
                                    />
                                    <FieldError message={errors.senderName} />
                                </div>
                            </div>
                        )}

                        {(showCustomFields || showTextFields || showCardFields) && (
                            <div className="mt-4 grid gap-4 sm:grid-cols-2">
                                {(showCustomFields || showTextFields) && (
                                    <div>
                                        <Label htmlFor="theme">Tema / warna</Label>
                                        <Input
                                            id="theme"
                                            name="theme"
                                            placeholder="mis. putih-hijau, nuansa elegan"
                                            value={values.theme}
                                            onChange={setValue("theme")}
                                        />
                                        <FieldError message={errors.theme} />
                                    </div>
                                )}
                                {showCustomFields && (
                                    <div>
                                        <Label htmlFor="budget">Budget</Label>
                                        <Input
                                            id="budget"
                                            name="budget"
                                            placeholder="mis. Rp 500.000 – 750.000"
                                            value={values.budget}
                                            onChange={setValue("budget")}
                                        />
                                        <FieldError message={errors.budget} />
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="mt-4">
                            <Label htmlFor="notes">Catatan tambahan</Label>
                            <Textarea
                                id="notes"
                                name="notes"
                                placeholder="Pantangan bunga, patokan lokasi, atau permintaan lain"
                                maxLength={500}
                                value={values.notes}
                                onChange={setValue("notes")}
                            />
                            <FieldError message={errors.notes} />
                        </div>
                    </fieldset>
                )}

                {/* Data pemesan (penerima sudah di bagian cara terima) */}
                <fieldset className="surface-card p-5 md:p-6">
                    <legend className="sr-only">Data pemesan</legend>
                    <h2 className="text-xl font-bold">{showBagianUcapan ? 4 : 3}. Data pemesan</h2>

                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <div>
                            <Label htmlFor="customerName">Nama pemesan</Label>
                            <Input
                                id="customerName"
                                name="customerName"
                                required
                                autoComplete="name"
                                value={values.customerName}
                                onChange={setValue("customerName")}
                            />
                            <FieldError message={errors.customerName} />
                        </div>
                        <div>
                            <Label htmlFor="customerPhone">WhatsApp pemesan</Label>
                            <Input
                                id="customerPhone"
                                name="customerPhone"
                                type="tel"
                                required
                                inputMode="tel"
                                autoComplete="tel"
                                placeholder="08xx xxxx xxxx"
                                value={values.customerPhone}
                                onChange={setValue("customerPhone")}
                            />
                            <FieldError message={errors.customerPhone} />
                        </div>
                    </div>
                </fieldset>
            </div>

            {/* Ringkasan */}
            <aside className="surface-card p-5 md:sticky md:top-20 md:p-6">
                <h2 className="text-lg font-bold">5. Ringkasan & pembayaran</h2>
                <dl className="mt-4 space-y-3 text-base">
                    <div className="flex justify-between gap-3">
                        <dt className="text-subtle">Produk</dt>
                        <dd className="text-right font-semibold">
                            {selectedProduct
                                ? selectedProduct.name
                                : category
                                  ? `Permintaan ${PRODUCT_TYPE_LABELS[category as keyof typeof PRODUCT_TYPE_LABELS]}`
                                  : "Belum dipilih"}
                        </dd>
                    </div>
                    {selectedProduct && effectiveUkuran && (
                        <div className="flex justify-between gap-3">
                            <dt className="text-subtle">Pilihan</dt>
                            <dd className="text-right font-semibold">
                                {priceOptions.ukuran.find((o) => o.id === effectiveUkuran)?.label}
                            </dd>
                        </div>
                    )}
                    <div className="flex justify-between gap-3">
                        <dt className="text-subtle">Penerimaan</dt>
                        <dd className="text-right font-semibold">{FULFILLMENT_LABELS[effectiveFulfillment]}</dd>
                    </div>
                    {selectedProduct && effectiveUkuran && (
                        <div className="flex justify-between gap-3">
                            <dt className="text-subtle">Harga terpilih</dt>
                            <dd className="text-right font-semibold">
                                {formatRupiah(priceOptions.ukuran.find((o) => o.id === effectiveUkuran)?.price ?? unitPrice)}
                            </dd>
                        </div>
                    )}
                    <div className="flex justify-between gap-3">
                        <dt className="text-subtle">Jumlah</dt>
                        <dd className="font-semibold">{quantity}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                        <dt className="text-subtle">Jadwal kirim</dt>
                        <dd className="text-right font-semibold">
                            {values.deliveryDate ? `${values.deliveryDate} ${values.deliveryTime}` : "Belum diisi"}
                            {isOutsideStoreHours(values.deliveryTime) && (
                                <span className="block text-xs font-normal text-subtle">{OUTSIDE_HOURS_NOTE}.</span>
                            )}
                        </dd>
                    </div>
                    {selectedProduct && isGandengPromoItem(selectedProduct.type, effectiveUkuran) && freeGandengFor(quantity) > 0 && (
                        <div className="flex justify-between gap-3">
                            <dt className="text-subtle">Promo</dt>
                            <dd className="text-right font-semibold text-brand">
                                Gratis {freeGandengFor(quantity)} gandeng (diantar {quantity + freeGandengFor(quantity)})
                            </dd>
                        </div>
                    )}
                    <div className="flex justify-between gap-3 border-t border-line pt-3">
                        <dt className="text-subtle">Estimasi</dt>
                        <dd className="font-bold">
                            {selectedProduct ? formatRupiah(unitPrice * quantity) : "Dikonfirmasi admin"}
                        </dd>
                    </div>
                </dl>
                <p className="mt-2 text-sm text-subtle">
                    Harga akhir dikonfirmasi toko lewat WhatsApp.
                </p>

                <div className="mt-4 border-t border-line pt-3">
                    <p className="field-label">Metode bayar</p>
                    <div className="mt-1.5 flex flex-wrap gap-2" role="group" aria-label="Metode bayar">
                        {PAYMENT_METHOD_VALUES.map((method) => (
                            <button
                                key={method}
                                type="button"
                                aria-pressed={paymentMethod === method}
                                onClick={() => setPaymentMethod(method)}
                                className={cn("chip", paymentMethod === method && "chip-active")}
                            >
                                {PAYMENT_METHOD_LABELS[method]}
                            </button>
                        ))}
                    </div>
                    <input type="hidden" name="paymentMethod" value={paymentMethod} />

                    <p className="field-label mt-3">Cara bayar</p>
                    <div className="mt-1.5 flex flex-wrap gap-2" role="group" aria-label="Cara bayar">
                        {PAYMENT_OPTION_VALUES.map((option) => (
                            <button
                                key={option}
                                type="button"
                                aria-pressed={paymentOption === option}
                                onClick={() => setPaymentOption(option)}
                                className={cn("chip", paymentOption === option && "chip-active")}
                            >
                                {PAYMENT_OPTION_LABELS[option]}
                            </button>
                        ))}
                    </div>
                    <input type="hidden" name="paymentOption" value={paymentOption} />

                    {paymentOption === "DP" && selectedProduct && (
                        <p className="mt-2 text-sm font-semibold text-ink">
                            DP yang dibayar sekarang: {formatRupiah(downPaymentAmount(unitPrice * quantity))}, sisa{" "}
                            {formatRupiah(unitPrice * quantity - downPaymentAmount(unitPrice * quantity))}.
                        </p>
                    )}
                    <p className="mt-2 text-xs text-subtle">{DP_NOTE}</p>
                    <p className="mt-1 text-xs text-subtle">{PAYMENT_NOTE}</p>
                </div>

                <DeliveryNote className="mt-3 text-sm" />
                {isBoard && <p className="mt-2 text-sm text-subtle">{BOARD_PICKUP_NOTE}</p>}

                <Button type="submit" size="lg" className="mt-5 w-full" disabled={pending}>
                    {pending ? "Menyimpan…" : "Simpan & Lanjut ke WhatsApp"}
                    {!pending && <ArrowRight className="size-5" />}
                </Button>
                <ul className="mt-4 space-y-2 text-sm text-subtle">
                    <li className="flex gap-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true" />
                        Semua isian tersimpan di sistem kami.
                    </li>
                    <li className="flex gap-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true" />
                        Anda mendapat kode pesanan untuk lacak status.
                    </li>
                    <li className="flex gap-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true" />
                        Tidak ada pembayaran online; konfirmasi via WhatsApp.
                    </li>
                </ul>
            </aside>
        </form>
    );
}