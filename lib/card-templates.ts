/**
 * Templat kartu ucapan untuk buket.
 * Semua teks di sini CONTOH untuk pelanggan, bukan janji toko.
 * Dipakai di form pesanan (client) dan boleh dipakai ulang di tempat lain.
 */
export type CardTemplate = {
    id: string;
    label: string;
    text: string;
};

export const CARD_TEMPLATES: CardTemplate[] = [
    {
        id: "wisuda",
        label: "Wisuda",
        text: "Selamat wisuda! Semoga ilmunya bermanfaat dan langkah berikutnya makin mantap.",
    },
    {
        id: "ulang-tahun",
        label: "Ulang tahun",
        text: "Selamat ulang tahun! Semoga sehat, bahagia, dan semua harapan tercapai.",
    },
    {
        id: "pernikahan",
        label: "Pernikahan",
        text: "Selamat menempuh hidup baru. Semoga menjadi keluarga yang sakinah, mawaddah, warahmah.",
    },
    {
        id: "terima-kasih",
        label: "Terima kasih",
        text: "Terima kasih banyak atas kebaikan dan bantuannya selama ini. Semoga dibalas berlipat.",
    },
];

export const CARD_MESSAGE_MAX = 500;

export type CardMode = "templat" | "sendiri" | "tanpa";

export const CARD_MODE_LABELS: Record<CardMode, string> = {
    templat: "Pakai templat",
    sendiri: "Tulis sendiri",
    tanpa: "Tanpa kartu",
};
