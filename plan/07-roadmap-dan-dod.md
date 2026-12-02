# 07 · Roadmap, pembagian kerja, dan definisi selesai

Tanggal tenggat lomba belum dicatat di repositori ([08](08-keputusan.md) K-10), jadi roadmap ditulis per minggu relatif terhadap hari pembangunan dimulai (M1 = minggu pertama). Bila tenggat lebih pendek dari enam minggu, potong dari bawah: P2 dulu, lalu P1.

## 1. Jalur kerja

| Jalur | Pemilik | Ruang lingkup |
| --- | --- | --- |
| FE | Tim frontend | `web/`: semua layar, mesin aturan, mock API, uji |
| BE | Teman backend | Implementasi `openapi.yaml`, basis data, Turnstile server, batas laju, data seed, hosting API |
| DATA | Ditentukan tim | Verifikasi kantor dan checklist ([docs/05](../docs/05-data-wilayah-demo.md)), sumber dan tanggal cek |
| DEMO | Ditentukan tim | Naskah dan latihan skenario A, B, C, materi lomba |

## 2. Urutan kerja

| Minggu | FE | BE | DATA / DEMO | Gerbang keluar |
| --- | --- | --- | --- | --- |
| M0 (sekarang) | Perencanaan ini | Membaca `plan/04` dan `openapi.yaml`, memberi masukan | Tutup keputusan terbuka K-10, K-12, K-16; daftar kandidat kantor di lima kota DKI | Rencana disetujui pemilik proyek dan teman backend |
| M1 | Scaffold `web/` (Next.js, Tailwind, ESLint, Vitest, Playwright, MSW); token dan font; `ThemeToggle`, `Button`, `Chip`, `Field`, `Callout`, `TopBar`; port `rules.js` + semua uji lulus | Pilih stack backend; skema DB; endpoint GET dengan data seed | Verifikasi kantor Jakarta Timur (kota demo) dan Jakarta Pusat; buat akun Cloudflare Turnstile (K-05) | **Kontrak dibekukan** (`1.0`); uji aturan lulus di TS |
| M2 | `/cek` dan `/cek/diagnosis` dengan semua state; R1 guardrail, R3 skor; Beranda kerangka statis | `POST /v1/laporan` + validasi + batas laju; staging internal | Verifikasi Jakarta Selatan, Jakarta Barat, Jakarta Utara, dan MPP | Skenario A dan B jalan sampai diagnosis (mock) |
| M3 | `/cek/rute` (Leaflet, kartu kantor, R4 Rute Hemat, R5 tenggat); `/cek/berkas` (checklist, surat, SPTJM, cetak) | Turnstile server; indeks; **URL staging untuk FE** | Checklist resmi per kantor; sisa kantor yang belum terverifikasi tampil berlabel perkiraan | Skenario A, B, C jalan penuh dengan mock; staging API hidup |
| M4 | `/lapor` (wizard, modal desktop, batas harian, draf SP4N); `/peta`; `/tentang`; integrasi API staging | Perbaikan dari uji kontrak; pemantauan dasar | Data terverifikasi masuk seed | Semua P0 jalan dengan API staging |
| M5 | Beranda penuh (hero, kerumunan, Meja Huruf, pita tarif, gerak); `/progres` (P1); "Letak nama" (P1) | Produksi API; cadangan data | Latihan demo pertama | Semua P0 + P1 lulus DoD |
| M6 | Pindai OCR (P2, opsional); perbaikan a11y dan kinerja; uji di ponsel asli | Pembekuan produksi | Latihan demo final, video dan tangkapan layar cadangan | Rilis untuk penjurian |

Ketergantungan kunci:

- FE tidak pernah menunggu BE: semua layar dibangun dengan mock MSW dari `openapi.yaml`.
- BE butuh kontrak beku di akhir M1. Perubahan setelah itu harus disetujui keduanya dan dicatat di [04 §8](04-kontrak-api.md#8-riwayat-perubahan-kontrak).
- Integrasi FE–BE dimulai M4 dan butuh staging API di akhir M3.

## 3. Definisi selesai (DoD)

### Per layar atau fitur

Sebuah layar dianggap selesai bila **semua** butir terpenuhi dan buktinya dilampirkan di PR atau laporan agen:

1. Semua state di [02 §5](02-arsitektur-informasi.md#5-state-per-layar) untuk layar itu ada dan bisa dipicu.
2. Cocok dengan frame Figma Light dan Dark di 390 dan 1280 px; perbedaan yang disengaja dicatat.
3. Tidak ada pelanggaran axe berderajat serius atau kritis, terang dan gelap.
4. Bisa dipakai penuh dengan keyboard; fokus selalu terlihat; satu `h1`.
5. `prefers-reduced-motion` diuji: konten langsung di keadaan akhir.
6. Setiap angka di layar bisa ditelusuri ke data sumber (API, mesin aturan, atau data skenario), dan data kurasi menampilkan Source Note.
7. `privacy-guard` tidak menemukan kebocoran; uji privasi lulus.
8. `npm run lint`, `npm run typecheck`, `npm run test`, `npm run test:e2e` lulus.
9. Teks diperiksa `copy-id`.

### Per rilis

1. Skenario A, B, C lulus e2e di Chromium dan WebKit, desktop dan ponsel (emulasi).
2. Lighthouse mobile untuk `/` dan `/cek`: LCP ≤ 2,5 s, CLS ≤ 0,1, Accessibility ≥ 95.
3. Diuji manual di minimal satu ponsel Android dan satu iPhone asli.
4. Audit lisensi aset selesai ([05 §6](05-implementasi-desain.md#6-aset-dan-lisensi)).
5. Semua kantor yang tampil punya `sumber` dan `dicekPada`; yang belum terverifikasi berlabel perkiraan.

## 4. Rencana uji

| Uji | Alat | Isi |
| --- | --- | --- |
| Unit mesin aturan | Vitest | Semua kasus `rules.test.mjs` + R1–R5 |
| Unit util | Vitest | Hari kerja, format tanggal/rupiah, status indeks, draf SP4N, draf surat |
| Komponen | Vitest + Testing Library | Komparator (aria-label), form Lapor (validasi kondisional), ThemeToggle (`aria-pressed`) |
| E2E skenario | Playwright | A: Nur Hidayah → Dukcapil + Sekolah, tenggat keburu, draf surat. B: Dewi Lestari → pilih nama, PN, Rute Hemat, ganti ke ikuti acuan. C: lapor pungli, indeks berubah 92% → 88%, batas harian, salin draf |
| Privasi | Playwright | Rekam semua permintaan jaringan selama A, B, C; gagal bila ada body, URL, atau header yang memuat nama yang diketik (dalam bentuk asli, huruf besar, atau ter-encode URL) |
| Aksesibilitas | Playwright + axe | Semua rute, terang dan gelap |
| Tema | Playwright | Tidak ada kedip tema; pilihan bertahan antarhalaman |
| Offline | Playwright (`context.setOffline`) | Peta gagal → pesan pengganti, daftar langkah tetap; API mati → data cadangan |
| Kontrak | Playwright terhadap staging | Respons divalidasi skema Zod |

## 5. Ritme tim

- Sinkron FE–BE dua kali seminggu, 15 menit: status kontrak, blokir, staging.
- Setiap perubahan kontrak lewat usulan tertulis (diff `openapi.yaml` + baris riwayat).
- Demo internal di akhir setiap minggu memakai skenario A, B, C.
