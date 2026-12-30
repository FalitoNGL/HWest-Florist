"use client";

import { useEffect, useRef, useState } from "react";
import { LocateFixed, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { WhatsAppIcon } from "@/components/icons/social";
import {
    DELIVERY_MAP_NOTE,
    isInBatam,
    OUT_OF_RANGE_MESSAGE,
    parseMapInput,
    SERVICE_AREA_LABEL,
    STORE_LAT,
    STORE_LNG,
} from "@/lib/fulfillment";
import { whatsappLink } from "@/lib/format";

export type MapPoint = { lat: number; lng: number };

/**
 * Peta Leaflet + OpenStreetMap (tanpa API key, atribusi tetap tampil).
 * Pin bisa digeser; "Pakai lokasi saya" memakai geolokasi browser; kolom tempel
 * link/koordinat Google Maps jadi cadangan bila peta atau GPS tidak tersedia.
 */
export function MapPicker({
    point,
    onChange,
    error,
    waPhone = "",
    productName = "",
}: {
    point: MapPoint | null;
    onChange: (point: MapPoint | null) => void;
    error?: string;
    waPhone?: string;
    productName?: string;
}) {
    const containerRef = useRef<HTMLDivElement>(null);
    const mapRef = useRef<import("leaflet").Map | null>(null);
    const markerRef = useRef<import("leaflet").Marker | null>(null);
    const iconRef = useRef<import("leaflet").DivIcon | null>(null);
    const leafletRef = useRef<typeof import("leaflet") | null>(null);
    const onChangeRef = useRef(onChange);
    onChangeRef.current = onChange;
    const [ready, setReady] = useState(false);
    const [mapError, setMapError] = useState("");
    const [pasteValue, setPasteValue] = useState("");
    const [pasteError, setPasteError] = useState("");
    const [locating, setLocating] = useState(false);
    const [locError, setLocError] = useState("");

    /** Buat marker bila belum ada, lalu pasang di titik tertentu. */
    function placeMarker(L: typeof import("leaflet"), map: import("leaflet").Map, lat: number, lng: number) {
        if (!markerRef.current) {
            const icon = iconRef.current;
            if (!icon) return null;
            const created = L.marker([lat, lng], { icon, draggable: true }).addTo(map);
            created.on("dragend", () => {
                const pos = created.getLatLng();
                onChangeRef.current({ lat: pos.lat, lng: pos.lng });
            });
            markerRef.current = created;
        }
        markerRef.current.setLatLng([lat, lng]);
        return markerRef.current;
    }

    // Peta dimuat di klien saja (Leaflet butuh window).
    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const L = (await import("leaflet")).default;
                await import("leaflet/dist/leaflet.css");
                if (cancelled || !containerRef.current || mapRef.current) return;

                const map = L.map(containerRef.current, {
                    center: [STORE_LAT, STORE_LNG],
                    zoom: 12,
                    scrollWheelZoom: false,
                });
                L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
                    maxZoom: 19,
                    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
                }).addTo(map);

                leafletRef.current = L;

                // Ikon pin sendiri (tanpa file gambar bawaan Leaflet).
                iconRef.current = L.divIcon({
                    className: "",
                    html: '<span style="display:block;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:#8E2F52;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35)"></span>',
                    iconSize: [26, 26],
                    iconAnchor: [13, 26],
                });

                // Pin TIDAK dibuat di sini: baru muncul setelah pelanggan mengetuk peta.
                map.on("click", (event) => {
                    const { lat, lng } = event.latlng;
                    placeMarker(L, map, lat, lng);
                    onChangeRef.current({ lat, lng });
                });

                mapRef.current = map;
                setReady(true);
            } catch {
                setMapError("Peta tidak bisa dimuat. Tempel link/koordinat Google Maps di kolom bawah.");
            }
        })();
        return () => {
            cancelled = true;
            mapRef.current?.remove();
            mapRef.current = null;
            markerRef.current = null;
            iconRef.current = null;
            leafletRef.current = null;
        };
    }, []);

    // Sinkronkan pin dengan nilai dari luar (tempel link, lokasi saya, atau hapus).
    useEffect(() => {
        if (!ready || !mapRef.current) return;
        const L = leafletRef.current;
        const map = mapRef.current;
        if (!L) return;
        if (!point) {
            if (markerRef.current) {
                markerRef.current.remove();
                markerRef.current = null;
            }
            return;
        }
        placeMarker(L, map, point.lat, point.lng);
        map.panTo([point.lat, point.lng]);
    }, [ready, point]);

    const applyPaste = () => {
        const parsed = parseMapInput(pasteValue);
        if (!parsed) {
            setPasteError("Koordinat tidak terbaca. Contoh: 1.0368, 103.9621 atau link Google Maps.");
            return;
        }
        setPasteError("");
        onChange(parsed);
    };

    const useMyLocation = () => {
        if (!navigator.geolocation) {
            setLocError("Perangkat tidak mendukung lokasi. Ketuk peta atau tempel link Google Maps.");
            return;
        }
        setLocating(true);
        setLocError("");
        navigator.geolocation.getCurrentPosition(
            (position) => {
                setLocating(false);
                onChange({ lat: position.coords.latitude, lng: position.coords.longitude });
            },
            () => {
                setLocating(false);
                setLocError("Lokasi tidak bisa dibaca. Ketuk peta atau tempel link Google Maps.");
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    };

    const outOfRange = point !== null && !isInBatam(point.lat, point.lng);
    const waHref = waPhone
        ? whatsappLink(
              waPhone,
              `Halo HWest Florist, saya mau tanya pengiriman${productName ? ` ${productName}` : ""} ke lokasi di luar ${SERVICE_AREA_LABEL}.`
          )
        : "";

    return (
        <div className="sm:col-span-2">
            <Label>Titik peta alamat antar</Label>
            <p className="field-hint">{DELIVERY_MAP_NOTE}</p>

            <div className="mt-2 overflow-hidden rounded-card border border-line bg-surface">
                <div ref={containerRef} className="h-[260px] w-full" aria-label="Peta lokasi antar" />
            </div>

            {mapError && <p className="field-error mt-2">{mapError}</p>}
            {error && <p className="field-error">{error}</p>}

            {outOfRange && (
                <div
                    role="alert"
                    className="mt-3 rounded-card border border-amber-200 bg-amber-50 p-4 text-base text-amber-900"
                >
                    <p className="font-semibold">{OUT_OF_RANGE_MESSAGE}</p>
                    <p className="mt-1 text-sm">
                        Form ini melayani {SERVICE_AREA_LABEL}. Titik yang dipilih di luar wilayah itu.
                    </p>
                    {waHref && (
                        <a
                            href={waHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-btn bg-wa px-5 text-base font-semibold text-white transition-colors hover:bg-wa-dark"
                        >
                            <WhatsAppIcon className="size-5" /> Hubungi lewat WhatsApp
                        </a>
                    )}
                </div>
            )}

            <div className="mt-2 flex flex-wrap items-center gap-3">
                <Button type="button" variant="outline" size="sm" onClick={useMyLocation} disabled={locating}>
                    <LocateFixed className="size-4" /> {locating ? "Mencari lokasi…" : "Pakai lokasi saya"}
                </Button>
                <span className="text-sm text-subtle">
                    {point ? (
                        <span className="inline-flex items-center gap-1">
                            <MapPin className="size-4 text-brand" />
                            {point.lat.toFixed(5)}, {point.lng.toFixed(5)}
                        </span>
                    ) : (
                        "Belum ada titik. Ketuk peta untuk menaruh pin."
                    )}
                </span>
            </div>
            {locError && <p className="field-error">{locError}</p>}

            <div className="mt-3">
                <Label htmlFor="mapInput">Atau tempel link/koordinat Google Maps</Label>
                <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                    <Input
                        id="mapInput"
                        value={pasteValue}
                        onChange={(event) => setPasteValue(event.target.value)}
                        placeholder="Tempel link Maps atau 1.0368, 103.9621"
                        className="min-w-0 flex-1"
                    />
                    <Button type="button" variant="outline" onClick={applyPaste} className="sm:w-auto">
                        Ambil titik
                    </Button>
                </div>
                {pasteError && <p className="field-error">{pasteError}</p>}
            </div>

            <input type="hidden" name="deliveryLatitude" value={point?.lat ?? ""} />
            <input type="hidden" name="deliveryLongitude" value={point?.lng ?? ""} />
        </div>
    );
}