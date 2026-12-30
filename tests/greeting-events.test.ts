import { describe, expect, it } from "vitest";
import { GREETING_BY_EVENT } from "@/lib/home-content";

const BARU = ["Syukuran & rumah baru", "Kenaikan jabatan", "Pensiun & perpisahan", "Lekas sembuh", "Hari raya (Idul Fitri, Natal, Imlek)", "Hari Ibu & Guru"];

describe("GREETING_BY_EVENT (5-6 ucapan per acara)", () => {
    it("mempertahankan acara lama", () => {
        const daftar = GREETING_BY_EVENT.map((g) => g.acara);
        for (const acara of ["Pernikahan", "Lamaran & anniversary", "Ulang tahun", "Kelahiran & aqiqah", "Wisuda", "Peresmian", "Pelantikan", "Duka cita", "Lainnya"]) {
            expect(daftar).toContain(acara);
        }
    });

    it("menambah 6 acara baru dengan 5-6 ucapan", () => {
        const daftar = GREETING_BY_EVENT.map((g) => g.acara);
        for (const acara of BARU) expect(daftar, `acara "${acara}" ada`).toContain(acara);
        for (const acara of BARU) {
            const group = GREETING_BY_EVENT.find((g) => g.acara === acara);
            expect(group?.texts.length, `${acara}: jumlah ucapan`).toBeGreaterThanOrEqual(5);
            expect(group?.texts.length, `${acara}: jumlah ucapan`).toBeLessThanOrEqual(6);
        }
    });

    it("tidak ada ucapan kosong dan semua unik di dalam satu acara", () => {
        for (const group of GREETING_BY_EVENT) {
            for (const text of group.texts) expect(text.trim().length, `${group.acara}: kosong`).toBeGreaterThan(3);
            expect(new Set(group.texts).size, `${group.acara}: duplikat`).toBe(group.texts.length);
        }
    });

    it("teks contoh terpilih bisa diisi kolom dan tetap diedit (kontrak UI)", () => {
        const wisuda = GREETING_BY_EVENT.find((g) => g.acara === "Wisuda");
        expect(wisuda?.texts).toContain("Selamat Wisuda");
        const hariRaya = GREETING_BY_EVENT.find((g) => g.acara === "Hari raya (Idul Fitri, Natal, Imlek)");
        expect(hariRaya?.texts).toEqual(expect.arrayContaining(["Selamat Idul Fitri", "Selamat Natal", "Selamat Imlek"]));
    });
});
