# Catatan HWest Florist (27 Desember 2026)
## Keputusan
1. Bangun ulang di repo github.com/FalitoNGL/HWest-Florist (commit diperiksa: e1e3107).
2. Alasan: tampilan "AI slop", belum memakai awesome-design-md.
3. Airbnb + galeri Pinterest, tema terang.
4. Motion, interaktivitas, dan esensi lama tidak boleh turun.
5. Dokumen: AGENTS, PRD, TSD (gabung SDD), DESIGN, PLAN. BRD masuk PRD.
6. Agent: Hermes. Kerja sekuensial, berhenti tiap tahap.
7. Usulan Claude yang dimasukkan: admin input harga akhir; galeri dari foto produk.
## Temuan awal
Celah login dan bug: lihat docs/TSD.md. Dari membaca kode, belum diuji.
## Status
Paket setup selesai. Belum ada kode website diubah. Berikutnya: Tahap 0.

- Data dari source code dan Google Maps: jam 08.00-22.00 setiap hari, WA +62 821-6951-2800. Nomor cadangan di order.ts berbeda (masuk TSD bug 10). Instagram belum bisa dibuka Claude.

- Keputusan: nomor WA resmi mengikuti Google Maps (+62 821-6951-2800).
- Keputusan: agent mengambil sendiri foto sementara dari profil milik HWest (aturan di docs/PRD.md). Website asli belum diubah.

- Keputusan terbaru: foto sementara dari Unsplash (menggantikan scraping); fokus development, tanpa deploy; agent mode mandiri penuh tanpa berhenti.
