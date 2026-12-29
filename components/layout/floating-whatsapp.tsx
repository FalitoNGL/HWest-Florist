"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/social";
import { FAB_SIDE_EVENT } from "@/components/layout/fab-side";

/**
 * Tombol WhatsApp melayang:
 * - Ketukan pertama TIDAK membuka WhatsApp; muncul kartu kecil dengan tombol
 *   "Lanjut ke WhatsApp" (hanya tombol itu yang membuka wa.me) dan tombol tutup.
 * - Bisa digeser dengan jari atau mouse lalu menempel ke sisi kiri/kanan terdekat.
 * - Posisi diingat (localStorage dalam try/catch), tidak keluar layar, tidak menimpa
 *   header maupun navigasi bawah.
 * - Menggeser tidak dianggap ketukan; tetap bisa dipakai lewat keyboard.
 */
const STORAGE_KEY = "hwest-wa-fab";
const FAB_SIZE = 48;
const EDGE = 12;
const CARD_GAP = 8;
const DRAG_THRESHOLD = 6;

type Side = "left" | "right";
type Saved = { side: Side; y: number };

function readSaved(): Saved | null {
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw) as Partial<Saved>;
        if (
            (parsed.side === "left" || parsed.side === "right") &&
            typeof parsed.y === "number" &&
            Number.isFinite(parsed.y)
        ) {
            return { side: parsed.side, y: parsed.y };
        }
    } catch {
        // localStorage diblokir atau rusak: pakai posisi bawaan
    }
    return null;
}

function writeSaved(value: Saved) {
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    } catch {
        // abaikan bila localStorage tidak tersedia
    }
}

/** Batas aman: di bawah header dan di atas navigasi bawah (HP) / tepi bawah (desktop). */
function safeBounds() {
    const vh = window.innerHeight;
    const header = document.querySelector("header")?.getBoundingClientRect();
    const navEl = document.querySelector<HTMLElement>('nav[aria-label="Navigasi bawah"]');
    const nav = navEl && navEl.offsetHeight > 0 ? navEl.getBoundingClientRect() : null;
    const top = (header && header.height > 0 ? header.bottom : 64) + 12;
    const bottom = nav ? vh - nav.top + 12 : 16;
    return { top, bottom };
}

function clampY(y: number) {
    const { top, bottom } = safeBounds();
    const max = Math.max(top, window.innerHeight - FAB_SIZE - bottom);
    return Math.min(Math.max(y, top), max);
}

function xFor(side: Side) {
    return side === "left" ? EDGE : window.innerWidth - FAB_SIZE - EDGE;
}

function defaultY() {
    const { bottom } = safeBounds();
    return clampY(window.innerHeight - FAB_SIZE - bottom);
}

const subscribeNoop = () => () => {};
const getMounted = () => true;
const getServerMounted = () => false;

export function FloatingWhatsapp({ phone }: { phone: string }) {
    const pathname = usePathname();
    const hidden = pathname.startsWith("/admin") || pathname === "/login";

    // Hidrasi aman: posisi dari localStorage baru dipakai setelah komponen terpasang di klien.
    const mounted = useSyncExternalStore(subscribeNoop, getMounted, getServerMounted);

    const [side, setSide] = useState<Side>("right");
    const [y, setY] = useState<number | null>(null);
    // Kartu diikat ke pathname saat dibuka: pindah halaman otomatis menutupnya.
    const [openOn, setOpenOn] = useState<string | null>(null);
    const [cardPos, setCardPos] = useState<{ top: number; left: number; width: number } | null>(null);
    const [dragging, setDragging] = useState(false);
    const open = openOn === pathname;

    const fabRef = useRef<HTMLButtonElement>(null);
    const cardRef = useRef<HTMLDivElement>(null);
    const dragRef = useRef<{ startX: number; startY: number; originY: number; moved: boolean } | null>(null);
    const suppressClickRef = useRef(false);

    // Posisi awal setelah mount: dari localStorage atau bawaan kanan bawah.
    useEffect(() => {
        if (!mounted || hidden) return;
        const saved = readSaved();
        const initialSide: Side = saved?.side ?? "right";
        const initialY = clampY(saved ? saved.y : defaultY());
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSide(initialSide);
        setY(initialY);
        window.dispatchEvent(new CustomEvent(FAB_SIDE_EVENT, { detail: initialSide }));
    }, [mounted, hidden]);

    // Jaga posisi saat ukuran layar berubah.
    useEffect(() => {
        if (hidden) return;
        const onResize = () => setY((prev) => clampY(prev ?? defaultY()));
        window.addEventListener("resize", onResize);
        return () => window.removeEventListener("resize", onResize);
    }, [hidden]);

    const tutupKartu = useCallback(() => {
        setOpenOn(null);
        setCardPos(null);
        fabRef.current?.focus();
    }, []);

    // Kartu: tutup dengan Escape atau ketuk di luar.
    useEffect(() => {
        if (!open) return;
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                event.preventDefault();
                tutupKartu();
            }
        };
        const onPointerDown = (event: PointerEvent) => {
            const target = event.target as Node | null;
            if (!target) return;
            if (cardRef.current?.contains(target) || fabRef.current?.contains(target)) return;
            setOpenOn(null);
            setCardPos(null);
        };
        document.addEventListener("keydown", onKey);
        document.addEventListener("pointerdown", onPointerDown);
        return () => {
            document.removeEventListener("keydown", onKey);
            document.removeEventListener("pointerdown", onPointerDown);
        };
    }, [open, tutupKartu]);

    // Hitung posisi kartu setelah kartu terlihat: selalu utuh di dalam layar, di sisi tombol.
    useLayoutEffect(() => {
        if (!open || y === null) return;
        const card = cardRef.current;
        if (!card) return;
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const width = Math.min(300, vw - EDGE * 2);
        const height = card.offsetHeight;
        const { top: topLimit, bottom: bottomLimit } = safeBounds();
        let top = y - height - CARD_GAP;
        if (top < topLimit) top = y + FAB_SIZE + CARD_GAP;
        top = Math.min(Math.max(top, topLimit), Math.max(topLimit, vh - height - bottomLimit));
        const left = side === "left" ? EDGE : vw - EDGE - width;
        setCardPos({ top, left, width });
    }, [open, y, side]);

    if (hidden || !mounted) return null;

    const waHref = `https://wa.me/${phone}?text=${encodeURIComponent(
        "Halo HWest Florist, saya mau tanya tentang produk bunga."
    )}`;

    const posY = y ?? defaultY();
    const left = xFor(side);

    function onPointerDown(event: React.PointerEvent<HTMLButtonElement>) {
        if (event.button !== 0 && event.pointerType === "mouse") return;
        dragRef.current = {
            startX: event.clientX,
            startY: event.clientY,
            originY: posY,
            moved: false,
        };
        suppressClickRef.current = false;
        event.currentTarget.setPointerCapture(event.pointerId);
    }

    function onPointerMove(event: React.PointerEvent<HTMLButtonElement>) {
        const drag = dragRef.current;
        if (!drag) return;
        const dx = event.clientX - drag.startX;
        const dy = event.clientY - drag.startY;
        if (!drag.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
        if (!drag.moved) {
            drag.moved = true;
            setDragging(true);
            setOpenOn(null);
            setCardPos(null);
        }
        setY(clampY(drag.originY + dy));
    }

    function endDrag(event: React.PointerEvent<HTMLButtonElement>) {
        const drag = dragRef.current;
        dragRef.current = null;
        setDragging(false);
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
        }
        if (drag?.moved) {
            // Menggeser tidak dianggap ketukan: jangan buka kartu.
            suppressClickRef.current = true;
            const nextSide: Side = event.clientX < window.innerWidth / 2 ? "left" : "right";
            const nextY = clampY(posY);
            setSide(nextSide);
            setY(nextY);
            writeSaved({ side: nextSide, y: nextY });
            window.dispatchEvent(new CustomEvent(FAB_SIDE_EVENT, { detail: nextSide }));
        }
    }

    function onClick() {
        if (suppressClickRef.current) {
            suppressClickRef.current = false;
            return;
        }
        setOpenOn((current) => {
            const next = current === pathname ? null : pathname;
            if (next === null) setCardPos(null);
            return next;
        });
    }

    return (
        <>
            <button
                ref={fabRef}
                type="button"
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onClick={onClick}
                aria-label="Chat WhatsApp HWest Florist"
                aria-haspopup="dialog"
                aria-expanded={open}
                style={{ left, top: posY, touchAction: "none" }}
                className={`fixed z-40 inline-flex h-12 w-12 items-center justify-center rounded-full bg-wa text-white shadow-lift transition-[transform,background-color] duration-200 hover:bg-wa-dark active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wa focus-visible:ring-offset-2 ${
                    dragging ? "cursor-grabbing scale-105" : "cursor-grab"
                }`}
            >
                <WhatsAppIcon className="size-6" />
            </button>

            {open && (
                <div
                    ref={cardRef}
                    role="dialog"
                    aria-label="Tanya lewat WhatsApp"
                    aria-modal="false"
                    style={
                        cardPos
                            ? { top: cardPos.top, left: cardPos.left, width: cardPos.width }
                            : { top: 0, left: 0, width: 300, visibility: "hidden" }
                    }
                    className="fixed z-40 rounded-card border border-line bg-white p-4 shadow-float"
                >
                    <div className="flex items-start gap-2">
                        <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-wa text-white">
                            <WhatsAppIcon className="size-4" />
                        </span>
                        <p className="min-w-0 flex-1 text-sm text-ink">
                            Halo! Ada yang mau ditanyakan? Kami bantu lewat WhatsApp.
                        </p>
                        <button
                            type="button"
                            onClick={tutupKartu}
                            aria-label="Tutup kartu WhatsApp"
                            className="-mr-1 -mt-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-subtle hover:bg-surface hover:text-ink"
                        >
                            <X className="size-4" />
                        </button>
                    </div>
                    <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-btn bg-wa px-4 text-base font-semibold text-white transition-colors hover:bg-wa-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-wa focus-visible:ring-offset-2"
                    >
                        <WhatsAppIcon className="size-5" /> Lanjut ke WhatsApp
                    </a>
                </div>
            )}
        </>
    );
}
