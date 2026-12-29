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

/**
 * Delapan acara untuk "Untuk acara apa?" di beranda.
 * Daftar ini juga dipakai sebagai acuan acara contoh ucapan di form pesanan.
 */
export const ACARA: Acara[] = [
    {
        label: "Pernikahan",
                photo: "/sementara/bunga-01.jpg",
        caption: "Papan bunga dan rangkaian untuk hari akad dan resepsi.",
        kategori: "BOARD_FLOWER",
        cta: "Lihat papan bunga",
    },
    {
        label: "Lamaran & anniversary",
        photo: "/sementara/bunga-12.jpg",
        caption: "Buket bunga untuk momen lamaran dan ulang tahun pernikahan.",
        kategori: "BOUQUET",
        cta: "Lihat buket",
    },
    {
        label: "Ulang tahun",
        photo: "/sementara/bunga-09.jpg",
        caption: "Buket bunga dan papan bunga ucapan ulang tahun.",
        kategori: "BOUQUET",
        cta: "Lihat buket",
    },
    {
        label: "Kelahiran & aqiqah",
                photo: "/sementara/bunga-08.jpg",
        caption: "Rangkaian bunga ucapan untuk kelahiran dan aqiqah.",
        kategori: "BOUQUET",
        cta: "Lihat buket",
    },
    {
        label: "Wisuda",
                photo: "/sementara/bunga-07.jpg",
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
        label: "Pelantikan",
        photo: "/sementara/bunga-04.jpg",
        caption: "Papan bunga ucapan selamat untuk pelantikan dan jabatan baru.",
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

/** Contoh ucapan per acara: dipakai form pesanan (2 contoh tiap acara + "Lainnya"). */
export type GreetingGroup = { acara: string; texts: string[] };

export const GREETING_BY_EVENT: GreetingGroup[] = [
    { acara: "Pernikahan", texts: ["Selamat Menempuh Hidup Baru", "Semoga Sakinah Mawaddah Warahmah"] },
    { acara: "Lamaran & anniversary", texts: ["Selamat Menempuh Hidup Baru", "Happy Anniversary"] },
    { acara: "Ulang tahun", texts: ["Selamat Ulang Tahun", "Semoga Panjang Umur & Bahagia"] },
    { acara: "Kelahiran & aqiqah", texts: ["Selamat atas Kelahiran Buah Hati", "Semoga Menjadi Anak yang Saleh & Sehat"] },
    { acara: "Wisuda", texts: ["Selamat Wisuda", "Sukses Selalu"] },
    { acara: "Peresmian", texts: ["Selamat Grand Opening", "Selamat & Sukses"] },
    { acara: "Pelantikan", texts: ["Selamat atas Pelantikan", "Sukses Mengemban Amanah"] },
    { acara: "Duka cita", texts: ["Duka Cita Mendalam", "Turut Berduka Cita"] },
    { acara: "Lainnya", texts: ["Selamat & Sukses", "Semoga Lekas Sembuh"] },
];
