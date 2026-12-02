# 04 · Arsitektur teknis

> Status: **sebagian diganti.** Stack frontend sudah diputuskan: Next.js (App Router) + Tailwind CSS + TypeScript, dan backend dikerjakan teman backend. Rekomendasi stack, struktur kode, dan tabel `laporan` di bawah diganti oleh [plan/03-arsitektur-frontend.md](../plan/03-arsitektur-frontend.md) dan [plan/04-kontrak-api.md](../plan/04-kontrak-api.md). Prinsip, data yang tidak meninggalkan perangkat, keamanan, dan aksesibilitas di dokumen ini tetap berlaku.

## Prinsip (dari konsep awal)

1. **Privacy-first.** Pencocokan nama (dan OCR opsional) berjalan di browser. Tidak ada salinan KTP, KK, atau Akta di server.
2. **Rule-based.** Jalur dan urutan kantor ditentukan aturan regulasi yang deterministik dan teruji ([03](03-rule-engine.md)).
3. **Peta gratis.** Leaflet.js + OpenStreetMap, tanpa kartu kredit atau kuota API berbayar saat penjurian.
4. **Pelaporan terstruktur dan anti-fitnah.** Kategori objektif, anonim, tanpa nama petugas.

## Rekomendasi stack

| Lapisan | Rekomendasi | Alasan | Alternatif |
| --- | --- | --- | --- |
| Front-end | Vite + React + TypeScript | Hampir semuanya berjalan di klien; build statis mudah di-hosting gratis | Next.js (bila tim ingin SSR untuk SEO beranda) |
| Gaya | CSS biasa dengan token dari `prototype/css/tokens.css` | Token sudah final; tanpa dependensi | Tailwind v4 dengan token yang sama |
| Peta | Leaflet 1.9 + ubin OSM | Gratis, tanpa kunci API | MapLibre GL + ubin vektor |
| Mesin aturan | Modul TS murni hasil port `rules.js` + Vitest | Bisa diuji tanpa browser | — |
| OCR (opsional) | Tesseract.js, bahasa `ind`, di Web Worker | Tetap di perangkat | Tanpa OCR (input manual saja) |
| Laporan warga | Supabase (Postgres + Row Level Security) | Tier gratis, API instan | Firebase Firestore |
| Hosting | Vercel / Netlify / GitHub Pages | Gratis untuk statis | — |

## Data yang **tidak** pernah meninggalkan perangkat

- Nama di kelima dokumen (memori + `sessionStorage`, hilang saat tab ditutup).
- Gambar dokumen untuk OCR (bila fitur OCR dibangun).
- Centang checklist (`localStorage`, tanpa data pribadi).

## Data yang dikirim ke server: laporan anonim

```sql
create table laporan (
  id           uuid primary key default gen_random_uuid(),
  kota         text not null,          -- 'jakarta-timur'
  kantor       text not null,          -- 'dukcapil' | 'sekolah' | 'pn' | 'bpjs' | 'mpp'
  kategori     text not null check (kategori in ('pungli','lambat','baik')),
  layanan      text not null,          -- 'Pembetulan KTP-el', 'Surat keterangan ijazah', ...
  bulan        date not null,          -- tanggal 1 pada bulan kunjungan (bukan tanggal persis)
  lama_hari    smallint not null check (lama_hari between 0 and 365),
  kisaran_rp   text check (kisaran_rp in ('<50rb','50-150rb','150-500rb','>500rb')),
  status       text not null default 'tayang' check (status in ('tayang','ditandai')),
  dibuat_pada  timestamptz not null default now()
);
-- Tanpa kolom nama, email, IP, perangkat, atau teks bebas.
```

Indeks per kantor dihitung dari baris berstatus `tayang`:

- `rata_hari = avg(lama_hari)`
- `persen_tidak_diminta = 100 * count(*) filter (where kategori <> 'pungli') / count(*)`
- `n = count(*)`; indeks baru tampil bila `n ≥ 5` agar satu laporan tidak mendominasi.

Prototipe menghitung indeks dengan rumus yang sama dari `prototype/js/data.js` (`REPORTS`) di fungsi `indexFor` di `app.js`. Bedanya, prototipe sudah menampilkan indeks sejak ada 1 laporan; ambang `n ≥ 5` baru diterapkan di produksi.

## Keamanan dan anti-penyalahgunaan

| Risiko | Mitigasi |
| --- | --- |
| Fitnah terhadap petugas | Tidak ada kolom teks bebas atau nama petugas sama sekali; jumlah berupa kisaran; publik hanya melihat angka agregat. Detail kejadian hanya ditulis warga di draf SP4N-LAPOR! miliknya sendiri |
| Spam laporan | Satu laporan per kantor per hari (prototipe: per perangkat), rate limit per IP di edge function (IP tidak disimpan), Cloudflare Turnstile pada formulir |
| XSS dari input warga | Semua nama yang diketik warga di-escape sebelum masuk DOM (`esc()` di `app.js`); draf surat dan draf SP4N hanya ditulis ke `<textarea>` |
| Kebocoran nama | Nama tidak pernah dikirim; tidak ada analitik yang merekam isian |
| Data kantor keliru | Setiap kantor punya `verified` dan sumber; UI menampilkan "data simulasi" sampai terverifikasi |
| Mengaku situs resmi | Footer menyatakan "Prototipe Techcomfest 2027. Bukan situs resmi pemerintah." Tidak memakai logo instansi |

## Aksesibilitas (target WCAG 2.2 AA)

- Kontras teks ≥ 4.5:1 di semua token (diperiksa oleh `inspect.mjs`).
- Fokus terlihat (outline 3px), tautan "Lewati ke konten", satu `h1` per layar.
- Target sentuh ≥ 44px di ponsel; label di atas setiap field; galat dalam teks, bukan hanya warna.
- Sel huruf memakai `role="img"` + `aria-label` berisi nama lengkap agar pembaca layar membaca nama, bukan huruf satu per satu.
- `prefers-reduced-motion` mematikan semua animasi.

## Struktur kode yang disarankan saat porting

```
src/
├── rules/          rules.ts, rules.test.ts      (port langsung dari prototype/js/rules.js)
├── data/           offices.ts, checklists.ts    (dari prototype/js/data.js, plus sumber & verified)
├── features/
│   ├── cek/        CekPage.tsx, LetterRow.tsx
│   ├── diagnosis/  DiagnosisPage.tsx
│   ├── rute/       RutePage.tsx, OfficeMap.tsx, OfficeCard.tsx
│   ├── berkas/     BerkasPage.tsx, LetterDraft.tsx
│   └── lapor/      LaporPage.tsx, Sp4nDraft.ts
├── styles/         tokens.css, app.css
└── pages/          index (beranda), app
```
