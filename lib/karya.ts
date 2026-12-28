import fs from "node:fs";
import path from "node:path";

/**
 * Satu-satunya daftar foto karya galeri.
 * Untuk menambah foto: taruh file di public/karya/ lalu tambahkan satu baris di sini.
 * Selama daftar kosong (atau filenya belum ada), /galeri memakai foto produk berlabel "Foto contoh".
 */
export type KaryaKategori = "Papan Bunga" | "Buket" | "Dekorasi";

export type KaryaItem = {
    /** Nama file di public/karya/, mis. "papan-01.jpg". */
    file: string;
    kategori: KaryaKategori;
    /** Keterangan singkat. Jangan tulis nama atau nomor pelanggan. */
    keterangan: string;
};

export type KaryaView = KaryaItem & { src: string };

export const KARYA_KATEGORI: KaryaKategori[] = ["Papan Bunga", "Buket", "Dekorasi"];

export const KARYA_DATA: KaryaItem[] = [
    // Contoh baris (hapus tanda komentar setelah foto asli ditaruh di public/karya/):
    // { file: "papan-01.jpg", kategori: "Papan Bunga", keterangan: "Papan bunga ucapan selamat, rangka kayu." },
];

const KARYA_DIR = path.join(process.cwd(), "public", "karya");

/** Daftar karya yang filenya benar-benar ada di public/karya/. */
export function getKarya(): KaryaView[] {
    return KARYA_DATA.flatMap((item) => {
        try {
            if (!fs.existsSync(path.join(KARYA_DIR, item.file))) return [];
        } catch {
            return [];
        }
        return [{ ...item, src: `/karya/${item.file}` }];
    });
}
