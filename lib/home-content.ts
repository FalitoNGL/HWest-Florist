import type { ProductTypeValue } from "@/lib/constants";

// Data tetap beranda: foto contoh, acara, dan panel kategori.
// Dipisah dari komponen "use client" agar bisa dibaca server component.

/** Foto hero: bunga tenang (bukan mawar pelangi), dipakai sekali saja di beranda. */
export const HERO_PHOTO = "/sementara/bunga-12.jpg";

export type Acara = {
    label: string;
    photo: string;
    caption: string;
    kategori: ProductTypeValue;
    cta: string;
};

export const ACARA: Acara[] = [
    {
        label: "Pernikahan",
        photo: "/sementara/bunga-08.jpg",
        caption: "Papan bunga dan rangkaian untuk hari akad dan resepsi.",
        kategori: "BOARD_FLOWER",
        cta: "Lihat papan bunga",
    },
    {
        label: "Wisuda",
        photo: "/sementara/bunga-09.jpg",
        caption: "Buket bunga untuk ucapan kelulusan.",
        kategori: "BOUQUET",
        cta: "Lihat buket",
    },
    {
        label: "Peresmian",
        photo: "/sementara/bunga-03.jpg",
        caption: "Papan bunga ucapan selamat untuk pembukaan usaha atau kantor.",
        kategori: "BOARD_FLOWER",
        cta: "Lihat papan bunga",
    },
    {
        label: "Duka cita",
        photo: "/sementara/bunga-02.jpg",
        caption: "Papan bunga dan karangan untuk ucapan duka cita.",
        kategori: "BOARD_FLOWER",
        cta: "Lihat papan bunga",
    },
];

export type Panel = {
    type: ProductTypeValue;
    label: string;
    photo: string;
    subTypes: ProductTypeValue[];
};

export const PANELS: Panel[] = [
    {
        type: "BOARD_FLOWER",
        label: "Papan Bunga",
        photo: "/sementara/bunga-01.jpg",
        subTypes: ["BOARD_RUSTIC", "BOARD_ACRYLIC"],
    },
    {
        type: "BOUQUET",
        label: "Buket",
        photo: "/sementara/bunga-07.jpg",
        subTypes: ["BOUQUET_MONEY", "BOUQUET_SNACK"],
    },
    {
        type: "DECORATION",
        label: "Dekorasi Bunga",
        photo: "/sementara/bunga-11.jpg",
        subTypes: ["TABLE_FLOWER", "STANDING_FLOWER"],
    },
];
