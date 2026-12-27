const rupiahFormatter = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

export function formatRupiah(value: number): string {
    return `Rp ${rupiahFormatter.format(Math.round(Number.isFinite(value) ? value : 0))}`;
}

const dateTimeFormatter = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
});

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
});

const shortDateFormatter = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
});

export function formatDateTime(value: Date | string): string {
    const date = typeof value === "string" ? new Date(value) : value;
    if (Number.isNaN(date.getTime())) return "-";
    return `${dateTimeFormatter.format(date)} WIB`;
}

export function formatDate(value: Date | string): string {
    const date = typeof value === "string" ? new Date(value) : value;
    if (Number.isNaN(date.getTime())) return "-";
    return dateFormatter.format(date);
}

export function formatShortDateTime(value: Date | string): string {
    const date = typeof value === "string" ? new Date(value) : value;
    if (Number.isNaN(date.getTime())) return "-";
    return shortDateFormatter.format(date);
}

export function normalizePhone(phone: string): string {
    let digits = phone.replace(/\D/g, "");
    if (digits.startsWith("0")) digits = `62${digits.slice(1)}`;
    if (digits.startsWith("8")) digits = `62${digits}`;
    return digits;
}

export function whatsappLink(phone: string, text: string): string {
    return `https://wa.me/${normalizePhone(phone)}?text=${encodeURIComponent(text)}`;
}

export function waChatLink(phone: string, text = "Halo HWest Florist, saya mau tanya tentang produk."): string {
    return whatsappLink(phone, text);
}
