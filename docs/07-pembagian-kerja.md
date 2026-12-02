# 07 · Pembagian kerja dan keputusan tersisa

Diturunkan dari "Agenda Diskusi & Pembagian Kerja Tim" di konsep awal. Kolom penanggung jawab sengaja dikosongkan untuk diisi tim.

> **Diperbarui 2 Des 2026.** Identitas visual sekarang mengikuti desain teman di Figma (Onest, palet biru-abu dengan stabilo kuning), tech stack sudah diputuskan (Next.js + Tailwind, backend oleh teman backend), dan urutan kerja diganti roadmap baru. Keputusan dan pertanyaan yang masih terbuka ada di [plan/08-keputusan.md](../plan/08-keputusan.md); roadmap di [plan/07-roadmap-dan-dod.md](../plan/07-roadmap-dan-dod.md). Tabel di bawah disimpan sebagai riwayat.

## Keputusan yang masih terbuka

| Topik | Usulan dari pekerjaan v2 | Yang harus disepakati | Penanggung jawab | Status |
| --- | --- | --- | --- | --- |
| Identitas produk | Nama "Satu Nama"; kalimat "Cek beda nama di KTP, KK, Akta, Ijazah, BPJS."; palet green-black + bone + stabilo kuning; font Atkinson Hyperlegible ([DESIGN-SYSTEM](../design/DESIGN-SYSTEM.md)) | Setujui atau ganti | | Usulan |
| Dataset wilayah demo | Jakarta Timur + Jakarta Selatan (dari Figma v1) | Kota ketiga? Siapa memverifikasi tiap kantor ([05](05-data-wilayah-demo.md)) | | Belum |
| Tech stack | Vite + React + TS, Leaflet/OSM, Supabase untuk laporan ([04](04-arsitektur-teknis.md)) | Pilih stack final | | Belum |
| Skenario demo | Tiga skenario siap latih ([06](06-skenario-demo-juri.md)) | Siapa presenter, siapa operator | | Siap |
| Figma | v1 tetap sebagai arsip; v2 hidup sebagai prototipe kode | Perlu memindahkan v2 ke Figma untuk dokumen lomba? | | Belum |

## Modul dan pemilik

| Modul | Isi | Sumber di prototipe | Pemilik |
| --- | --- | --- | --- |
| UI/UX & design system | Token, komponen, beranda, aksesibilitas | `prototype/css/*`, `design/` | |
| Rule engine | Klasifikasi selisih, diagnosis, validasi format, uji | `prototype/js/rules.js`, `rules.test.mjs` | |
| Peta | Leaflet, pin bernomor, rute, MPP, data kantor | `app.js` (bagian Rute), `data.js` | |
| Berkas & surat | Checklist, progres, draf surat | `app.js` (bagian Berkas) | |
| Laporan & indeks | Formulir anonim, anti-fitnah, indeks, draf SP4N-LAPOR!, backend | `app.js` (bagian Lapor), `docs/04` | |
| Data & verifikasi | Alamat, jam, SLA, checklist resmi | `data.js`, `docs/05` | |

## Urutan kerja yang disarankan

1. **Minggu 1:** putuskan stack dan identitas; mulai verifikasi data kantor (paralel).
2. **Minggu 2:** port `rules.js` + uji ke stack terpilih; bangun Cek dan Diagnosis.
3. **Minggu 3:** Rute & peta dengan data terverifikasi; Berkas & surat.
4. **Minggu 4:** Lapor + backend Supabase + moderasi; beranda.
5. **Minggu 5:** uji aksesibilitas, uji di ponsel asli, latihan demo, video/screenshot cadangan.

## Definisi selesai per layar

- Lulus `inspect.mjs` tanpa FAIL di 1440, 768, dan 390 px.
- Semua angka di layar dapat ditelusuri ke data sumber.
- Semua state ada: kosong, terisi, galat, dan offline (untuk peta).
- Bisa dipakai dengan keyboard saja; fokus selalu terlihat.
