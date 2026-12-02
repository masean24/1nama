# 03 · Arsitektur frontend

Pemilik: tim frontend. Dokumen ini menggantikan bagian "Rekomendasi stack" dan "Struktur kode yang disarankan" di [docs/04](../docs/04-arsitektur-teknis.md) untuk sisi frontend. Bagian privasi, keamanan, dan aksesibilitas di docs/04 tetap berlaku.

## 1. Stack

| Lapisan | Pilihan | Catatan |
| --- | --- | --- |
| Framework | Next.js, App Router, versi stabil terbaru saat scaffold | `output` default (bukan `export`) agar ISR dan intercepting route tersedia |
| Bahasa | TypeScript, `strict: true`, `noUncheckedIndexedAccess: true` | |
| UI | React versi yang dibawa Next.js | Server Components default; `"use client"` hanya di komponen interaktif |
| Gaya | Tailwind CSS v4 (konfigurasi CSS-first lewat `@theme`) | Token dari Figma, lihat [05](05-implementasi-desain.md) |
| Font | `next/font/google`: Onest (teks) dan JetBrains Mono (nama) | Di-host sendiri oleh Next.js saat build, tanpa permintaan ke Google saat runtime |
| Peta | Leaflet + `react-leaflet`, ubin OpenStreetMap | Diimpor dinamis dengan `ssr: false` |
| Gerak | CSS keyframes untuk timeline hero dan pita tarif; `motion` (`motion/react`) untuk reveal saat gulir dan transisi bottom sheet | Semua dimatikan oleh `prefers-reduced-motion` |
| State klien | Zustand dengan middleware `persist` (sessionStorage / localStorage) | Satu store per domain, lihat §5 |
| Validasi data API | Zod, skema diturunkan dari `plan/api/openapi.yaml` | Respons API divalidasi sebelum dipakai |
| OCR (P2) | Tesseract.js bahasa `ind` di Web Worker | Dimuat hanya saat tombol Pindai ditekan |
| Anti-spam | Cloudflare Turnstile (widget klien) | Hanya di `/lapor` |
| Mock API | MSW (Mock Service Worker) di browser dan Node | Aktif bila `NEXT_PUBLIC_API_MOCK=1` |
| Uji unit | Vitest + Testing Library | Mesin aturan dan util |
| Uji e2e | Playwright + `@axe-core/playwright` | Skenario A, B, C; privasi; aksesibilitas |
| Lint/format | ESLint (konfigurasi Next.js) + Prettier + `prettier-plugin-tailwindcss` | |
| Paket | npm (Node 24 sudah terpasang) | Satu `package-lock.json` di `web/` |
| Hosting | Vercel (tier gratis) | Preview per branch |

Versi persis setiap paket dicatat di `web/package.json` saat scaffold, bukan di dokumen ini.

## 2. Struktur folder `web/`

```
web/
├── app/
│   ├── layout.tsx                 html, font, skrip tema di <head>, skip link
│   ├── globals.css                @import "tailwindcss"; @theme token; utilitas dasar
│   ├── page.tsx                   Beranda (/)
│   ├── not-found.tsx
│   ├── error.tsx
│   ├── (alat)/                    grup rute dengan TopBar Nav/Flow dan Tab Bar mobile
│   │   ├── layout.tsx
│   │   ├── cek/
│   │   │   ├── page.tsx           langkah 1
│   │   │   ├── diagnosis/page.tsx langkah 2
│   │   │   ├── rute/page.tsx      langkah 3
│   │   │   └── berkas/page.tsx    langkah 4
│   │   ├── progres/page.tsx
│   │   ├── lapor/page.tsx
│   │   ├── peta/page.tsx
│   │   ├── tentang/page.tsx
│   │   └── @modal/                slot modal Lapor (intercepting route, opsional)
│   │       ├── default.tsx
│   │       └── (.)lapor/page.tsx
│   └── icon.svg
├── components/
│   ├── ui/                        komponen dasar dari halaman Components Figma (Button, Chip, Field, Select,
│   │                              Checkbox, Radio, Toggle, OptionPill, Callout, SourceNote, Stepper, Logo,
│   │                              ThemeToggle, TopBar, TabBar, Dialog, BottomSheet)
│   ├── nama/                      CharHighlight, NameRow, Comparator, DokumenIlustrasi, DokumenKecil
│   ├── peta/                      MapView (klien, dinamis), Pin, VisitLine, OfficeCard, StepCard
│   └── beranda/                   Hero, Crowd, Peep, CrowdBubble, Marquee, MejaHuruf, FeeBand, Odometer,
│                                  Receipt, TigaJalan, CtaAkhir, Footer
├── features/                      logika per fitur; tiap folder berisi komponen layar, hook, dan util miliknya
│   ├── cek/                       DocumentCard, SetupPanel, ConsentBox, LetakNama, Pindai (+ ocr.worker.ts)
│   ├── diagnosis/                 DiagnosisView, PilihNama, KonfirmasiPemilik, GuardrailAcuan, CekFormat
│   ├── rute/                      RuteView, CekTenggat, RuteHemat, hari-kerja.ts
│   ├── berkas/                    ChecklistView, SuratPermohonan, Sptjm, print.css
│   ├── progres/                   ProgresView, TandaiSelesai, HapusData
│   ├── lapor/                     LaporWizard, LangkahKategori, LangkahDetail, LangkahPeriksa, Terkirim,
│   │                              draf-sp4n.ts, batas-harian.ts
│   └── transparansi/              PetaTransparansi, DaftarKantor, Legenda
├── lib/
│   ├── rules/                     port TypeScript dari prototype/js/rules.js (murni, tanpa DOM)
│   │   ├── index.ts               tidy, classify, align, levenshtein, validateFormat, diagnose, shortOf
│   │   ├── types.ts
│   │   └── rules.test.ts          semua kasus dari rules.test.mjs + kasus baru
│   ├── api/
│   │   ├── client.ts              fetch wrapper: base URL, timeout, galat bertipe, tanpa cookie
│   │   ├── schemas.ts             skema Zod sesuai openapi.yaml
│   │   └── endpoints.ts           getMeta, getWilayah, getKantor, getBerkas, postLaporan
│   ├── data/
│   │   ├── fallback/              salinan statis wilayah, kantor, berkas, meta untuk N8 (tanpa indeks)
│   │   └── scenarios.ts           skenario demo a, b, c
│   ├── storage/                   kunci dan versi penyimpanan lokal (§6)
│   ├── indeks.ts                  status warna indeks dari data API
│   └── format.ts                  tanggal Indonesia, rupiah, hari kerja
├── stores/                        Zustand: useCekStore, useProgresStore, useChecklistStore, useTemaStore
├── mocks/                         MSW: handlers dari openapi.yaml, data seed dari prototype/js/data.js
├── public/
│   ├── img/                       hasil optimasi aset Figma (lihat 05 §6)
│   └── fonts/                     hanya bila ada font yang tidak tersedia lewat next/font
├── tests/
│   ├── e2e/                       skenario-a.spec.ts, skenario-b.spec.ts, skenario-c.spec.ts,
│   │                              privasi.spec.ts, a11y.spec.ts, tema.spec.ts, offline.spec.ts
│   └── fixtures/
├── .env.example
├── next.config.ts                 header keamanan (CSP), images, typedRoutes
├── playwright.config.ts
├── vitest.config.ts
├── tsconfig.json
└── package.json
```

Aturan letak file:

- Komponen yang dipakai di lebih dari satu fitur masuk `components/`. Komponen milik satu fitur tetap di `features/<fitur>/`.
- `lib/rules/` tidak boleh mengimpor React, Next.js, atau API browser. Ia harus bisa diuji di Node murni.
- Hanya `lib/api/` yang boleh memanggil `fetch` ke backend.
- `app/**/page.tsx` tipis: mengambil data (bila server), lalu merender komponen dari `features/`.

## 3. Server dan klien

| Bagian | Jenis | Alasan |
| --- | --- | --- |
| Beranda, Tentang | Server Component, statis | SEO dan LCP; animasi hero di CSS |
| Data kantor untuk `/peta` | Server fetch dengan `revalidate: 600` | Data publik, jarang berubah |
| `/cek/*`, `/progres`, `/lapor` | Komponen klien di dalam shell server | Butuh state nama yang hanya ada di browser |
| Peta Leaflet | Klien, `dynamic(..., { ssr: false })` | Leaflet butuh `window` |
| Mesin aturan | Dipanggil di klien | Nama tidak boleh sampai ke server, termasuk server Next.js sendiri |

Larangan: Server Action, Route Handler, atau `fetch` server yang menerima nama warga. Route Handler Next.js tidak dipakai untuk proksi API kecuali untuk kebutuhan CORS yang disepakati dengan backend; bila dipakai, ia hanya meneruskan laporan anonim.

## 4. Lapisan API

- Base URL dari `NEXT_PUBLIC_API_BASE_URL`. Semua path diawali `/v1`.
- `credentials: "omit"`; tidak ada cookie atau header identitas.
- Timeout 8 detik untuk GET, 15 detik untuk POST.
- Galat dipetakan ke tipe `ApiError` dengan `kode` dari kontrak ([04](04-kontrak-api.md) §5) agar UI bisa menampilkan pesan yang tepat.
- Respons divalidasi Zod. Respons tidak valid diperlakukan seperti API mati (pakai cadangan bila ada).
- GET data publik memakai cache Next.js di server dan cache memori di klien selama sesi.

## 5. State klien

| Store | Isi | Penyimpanan | Masa hidup |
| --- | --- | --- | --- |
| `useCekStore` | Nama per dokumen, flag "di luar Jakarta", kota, keperluan, tenggat, persetujuan, keputusan warga (pilihan nama, konfirmasi pemilik), Rute Hemat | `sessionStorage` | Hilang saat tab ditutup |
| `useChecklistStore` | ID butir berkas yang dicentang per langkah | `localStorage` | Sampai dihapus; tanpa data pribadi |
| `useProgresStore` | Langkah, status, riwayat bertanggal, nama baru per dokumen | `localStorage` | Hanya setelah opt-in "Mulai pantau progres"; dihapus lewat "Hapus semua data saya" |
| `useTemaStore` | `terang`, `gelap`, atau `sistem` | `localStorage` | Sampai diubah |
| Batas lapor harian | ID kantor + tanggal lokal laporan terakhir | `localStorage` | Dibersihkan otomatis setelah 2 hari |

Hasil diagnosis tidak disimpan; ia dihitung ulang dari `useCekStore` setiap render (memoized).

## 6. Kunci penyimpanan lokal

Semua kunci diawali `satunama:` dan diberi versi agar bisa dimigrasi.

| Kunci | Tempat | Isi |
| --- | --- | --- |
| `satunama:v1:cek` | sessionStorage | State `useCekStore` |
| `satunama:v1:checklist` | localStorage | `{ [langkahId]: string[] }` |
| `satunama:v1:progres` | localStorage | State `useProgresStore` |
| `satunama:v1:tema` | localStorage | `"terang" \| "gelap" \| "sistem"` |
| `satunama:v1:lapor-terakhir` | localStorage | `{ [kantorId]: "YYYY-MM-DD" }` |

"Hapus semua data saya" menghapus semua kunci berawalan `satunama:` di kedua penyimpanan.

## 7. Mesin aturan

Port dari `prototype/js/rules.js` ke `web/lib/rules/`, mengikuti [docs/03](../docs/03-rule-engine.md) §8:

1. Pertahankan nama fungsi publik: `tidy`, `classify`, `align`, `levenshtein`, `validateFormat`, `diagnose`, `shortOf`, beserta `DOCS` dan `KIND_LABEL`.
2. Pindahkan semua kasus `rules.test.mjs` ke `rules.test.ts` tanpa mengubah harapan. Uji harus lulus sebelum ada perubahan perilaku.
3. Setiap aturan baru membawa kasus ujinya sendiri dan rujukan pasal di komentar.

### Perubahan yang dibutuhkan desain teman

| ID | Perubahan | Spesifikasi | Kasus uji minimal |
| --- | --- | --- | --- |
| R1 | Guardrail Akta ≠ KK | Bila Akta dan KK sama-sama diisi dan `classify(kk, akta) !== "cocok"`, hasil `diagnose` memuat `guardrail: "acuan-tidak-selaras"`. Acuan tetap Akta. Langkah pertama selalu Dukcapil dengan dokumen KK (dan KTP-el bila berbeda dari Akta). Bila jenis selisih KK adalah `kata` atau `beda-jauh`, hasil juga memuat `sarankanKonsultasi: true` untuk panel Posbakum/LBH | Akta "Muhammad Rizki", KK "Muhamad Rizki", KTP "Muhamad Rizki", Ijazah "Muhamad Rizki" → guardrail, langkah 1 Dukcapil (KK, KTP), langkah 2 Sekolah |
| R2 | Ijazah kedua | `DOCS` boleh memuat `ijazah-2`; diperlakukan seperti ijazah untuk jalur (Sekolah) | Dua ijazah berbeda → satu langkah Sekolah dengan dua dokumen |
| R3 | Skor keselarasan | `skor = { cocok, total }`, `cocok` = dokumen terisi yang `kind === "cocok"` (acuan termasuk), `total` = dokumen terisi | Skenario A dengan 4 dokumen → 2 dari 4 |
| R4 | Rute Hemat | Fungsi murni `gabungMpp(steps, kota)` di luar `diagnose`: bila `steps` memuat `dukcapil` dan `bpjs` dan kota punya MPP dengan kedua loket, keduanya diganti satu langkah `mpp` di posisi langkah Dukcapil; langkah `pn` tetap pertama | Skenario B ubah acuan + Rute Hemat → PN, MPP, Sekolah |
| R5 | Tenggat | Fungsi murni `perkiraanSelesai(hariIni, steps, kantor)` dalam hari kerja Sen–Jum; mengembalikan `null` bila ada langkah `pn` | Hari ini Senin 7 Des 2026, SLA maks. 3 + 7 = 10 hari kerja → Senin 21 Des 2026; dengan PN → `null` |

R1 mengubah perilaku prototipe dan sudah disetujui ([08](08-keputusan.md) K-06).

## 8. Variabel lingkungan

| Nama | Contoh | Wajib | Keterangan |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_API_BASE_URL` | `https://api.satunama.example` | Ya (kecuali mock) | Tanpa garis miring di akhir |
| `NEXT_PUBLIC_API_MOCK` | `1` | Tidak | `1` = pakai MSW |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | `1x00000000000000000000AA` (kunci uji Cloudflare) | Ya untuk Lapor | Kunci publik |
| `NEXT_PUBLIC_SITE_URL` | `https://satunama.vercel.app` | Ya | Untuk metadata dan tautan kanonis |

`.env.example` berisi semua nama di atas dengan nilai kosong atau kunci uji. File `.env*` lain tidak di-commit (sudah di `.gitignore`).

## 9. Keamanan frontend

- CSP: `default-src 'self'`; `img-src 'self' data: https://*.tile.openstreetmap.org`; `connect-src 'self' <API_BASE_URL> https://challenges.cloudflare.com`; `script-src 'self' https://challenges.cloudflare.com` plus nonce untuk skrip tema; `frame-src https://challenges.cloudflare.com`; `worker-src 'self' blob:` (OCR).
- Header: `Referrer-Policy: no-referrer`, `X-Content-Type-Options: nosniff`, `Permissions-Policy: camera=(self), geolocation=(self), microphone=()`.
- Tidak ada `dangerouslySetInnerHTML` untuk teks warga. Draf surat dan SP4N disusun sebagai string dan ditampilkan sebagai teks.
- Tautan keluar (`lapor.go.id`, Google Maps, sumber resmi) memakai `rel="noopener noreferrer"`.

## 10. Glosarium

Istilah di kode (identifier Inggris atau Indonesia mengikuti tabel) dan di UI harus konsisten.

| Istilah UI | Identifier kode | Arti |
| --- | --- | --- |
| Dokumen acuan | `reference` | Dokumen pembanding: Akta, lalu KK, lalu KTP-el |
| Jenis selisih | `kind` | `cocok`, `spasi`, `ejaan`, `singkatan`, `huruf`, `kata`, `beda-jauh` |
| Jalur | `path` | `pembetulan` (tanpa sidang) atau `perubahan` (lewat PN) |
| Langkah | `step` | Satu kunjungan ke satu kantor |
| Kantor | `kantor` | Satu lokasi layanan, ID dari API |
| Jenis kantor | `jenis` | `dukcapil`, `sekolah`, `pn`, `bpjs`, `mpp` |
| Waktu proses resmi | `sla` | Rentang hari kerja `[min, max]` dari standar pelayanan |
| Indeks versi warga | `indeks` | Agregat laporan per kantor dari API |
| Rute Hemat 1 Lokasi | `ruteHemat` | Penggabungan Dukcapil + BPJS di MPP |
| Skor keselarasan | `skor` | "x dari y cocok" |
| Data simulasi | `simulasi: true` | Data contoh, wajib berlabel di UI |
