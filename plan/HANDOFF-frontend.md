# Serah terima frontend · 4 Desember 2026

Dokumen ini untuk teman yang melanjutkan `web/` sementara. Isinya: keadaan kode di commit `168ad93`, cara menjalankan, apa yang sudah jalan, apa yang belum, dan jebakan yang sudah ditemukan. Aturan proyek tetap di [AGENTS.md](../AGENTS.md); dokumen ini tidak menggantikannya.

## 1. Mulai dari sini

Baca berurutan, kira-kira satu jam:

1. [AGENTS.md](../AGENTS.md): tujuh aturan yang tidak boleh dilanggar (privasi nama, mesin aturan murni, Lapor tanpa teks bebas, data bersumber, bukan situs resmi, WCAG 2.2 AA, kontrak dulu).
2. Dokumen ini.
3. [01-prd.md](01-prd.md) bagian 4–5, lalu [02-arsitektur-informasi.md](02-arsitektur-informasi.md) untuk rute dan state per layar.
4. [08-keputusan.md](08-keputusan.md) untuk keputusan yang sudah diambil. Jangan mengubah hal yang sudah berstatus "Diputuskan" tanpa bicara dengan pemilik proyek.
5. [07-roadmap-dan-dod.md](07-roadmap-dan-dod.md) §3 untuk definisi selesai.

## 2. Menjalankan

```powershell
cd web; npm install
cd web; npm run dev          # http://localhost:3000
cd web; npm run test         # Vitest, saat ini 56 uji lulus
cd web; npm run lint
cd web; npm run typecheck
cd web; npm run build        # build produksi (output standalone untuk Docker)
```

Variabel lingkungan ada satu, `NEXT_PUBLIC_API_BASE_URL`. Buat sendiri `web/.env.local` berisi `NEXT_PUBLIC_API_BASE_URL=https://api-1nama.xevora.me` (staging API teman backend). Bila dikosongkan, frontend memakai mock di `lib/api/` dan tetap bisa dipakai penuh. File env **tidak pernah** di-commit; `.gitignore` sudah menolak `.env*`, `*.env`, `env`, dan `env (*)`.

Skenario demo juri bisa dimuat lewat URL: `/cek?contoh=a`, `/cek?contoh=b`, `/cek?contoh=c` (lihat [docs/06](../docs/06-skenario-demo-juri.md)).

## 3. Peta kode

| Folder | Isi |
| --- | --- |
| `web/app/page.tsx` | Beranda (hero kerumunan, Meja Huruf, pita tarif, tiga jalan) |
| `web/app/(alat)/` | Semua halaman alat dengan header `TopBar`: `cek`, `cek/diagnosis`, `cek/rute`, `cek/berkas`, `peta`, `lapor`, `progres`, `tentang` |
| `web/features/<fitur>/` | Komponen per fitur: `cek`, `peta`, `lapor`, `progres` |
| `web/components/ui/` | Komponen bersama. Navigasi: `nav.tsx` (satu-satunya daftar menu, dipakai desktop dan Tab Bar), `NavUtama`, `TabBar`, `TombolKembali`, `LangkahAlur` (stepper alur Cek Nama) |
| `web/components/beranda/` | Bagian-bagian Beranda |
| `web/lib/rules/` | Mesin aturan nama. Murni, tanpa React atau API browser. Setiap perubahan perilaku membawa uji di `rules.test.ts` |
| `web/lib/data/kantor.ts` | Data kantor lima kota, koordinat (`LOKASI`), checklist, indeks simulasi |
| `web/lib/data/rute-kantor.json` | Garis jalan antarkantor, hasil `npm run rute` (OSRM). Jangan diedit tangan |
| `web/lib/api/` | Klien `GET /v1/kantor` dan `POST /v1/laporan`, beserta mock saat env kosong |
| `web/lib/peta/rute.ts` | Dekoder polyline, `ruasAntara`, `ruteUrut`, tautan Google Maps |
| `web/stores/` | Zustand: `cek.ts` (isian Cek Nama, kunci `satunama:v1:cek`), `progres.ts`. Semua hanya di `localStorage` perangkat warga |
| `web/scripts/` | `rute-kantor.mjs` (`npm run rute`), `seed-kantor.mts` (`npm run seed`), `build-peeps.mjs` |
| `plan/api/openapi.yaml` | Kontrak API. Frontend hanya memanggil endpoint yang ada di sini |
| `plan/api/seed-kantor-dki.json` | 12 kantor Jakarta Pusat, Utara, Barat untuk dimasukkan teman backend |

## 4. Yang sudah jalan

| Fitur | Rute | Catatan |
| --- | --- | --- |
| Beranda | `/` | Hero, Meja Huruf, pita tarif, tiga jalan, CTA |
| Data & dokumen | `/cek` | Domisili lima kota, keperluan, tenggat, lima dokumen |
| Diagnosis | `/cek/diagnosis` | Komparator huruf, jalur, guardrail Akta ≠ KK (R1), skor (R3) |
| Rute & peta | `/cek/rute` | Urutan kantor bernomor, garis jalan OSRM, jarak dan waktu per ruas, Rute Hemat lewat MPP (R4), cek tenggat (R5), tombol Google Maps |
| Berkas & surat | `/cek/berkas` | Checklist per kantor, draf surat permohonan, cetak |
| Peta Transparansi | `/peta` | 21 kantor, pin berikon per jenis dan berwarna per status indeks, legenda, filter, tampilan daftar |
| Lapor | `/lapor` dan dialog dari kartu kantor | Wizard pilihan saja, batas harian, draf SP4N-LAPOR! |
| Pantau progres | `/progres` | Status per langkah bertanggal, tandai selesai, hapus data |
| Tentang & sumber | `/tentang` | Daftar rujukan resmi |
| Tema | semua | Terang/gelap, tanpa kedip |
| Deploy | `web/Dockerfile` | Image standalone untuk Coolify; lihat §7 |

## 5. Yang belum, urut prioritas

1. ~~Draf SPTJM~~ Selesai 4 Des 2026: `lib/surat/model.ts` + `features/cek/DrafBerkas.tsx` (surat permohonan, SPTJM, salin, cetak).
2. ~~Playwright~~ Terpasang 4 Des 2026: `web/e2e/` (33 uji: skenario A/B/C, privasi, tema, offline ubin peta, CSP, axe). Belum tercakup: uji offline "API mati → data cadangan" (butuh build dengan `NEXT_PUBLIC_API_BASE_URL`) dan uji kontrak terhadap staging.
3. ~~Audit axe dan Lighthouse~~ Dijalankan 4 Des 2026. axe: 0 pelanggaran di 10 rute × 2 tema (pin peta bertumpuk memakai pengecualian WCAG 2.5.8 "Equivalent", padanannya tampilan Daftar). Lighthouse ponsel: aksesibilitas/praktik/SEO 96–100, CLS 0. Sisa: performa Beranda 63–73 (bundel gsap + lenis + ilustrasi ±150 KB, TBT 0,4–0,8 s) dan peta 69–87 (LCP adalah ubin OSM).
4. **Endpoint kontrak yang belum dipakai**: `GET /v1/wilayah`, `GET /v1/kantor/{id}`. (`/v1/meta` dan `/v1/berkas` sudah dipakai sejak 4 Des 2026 lewat `lib/api/meta.ts`, `lib/api/berkas.ts`, skema Zod di `lib/api/skema.ts`; cadangan lokal bila server gagal.) Detail kantor juga masih dari file lokal; dari API baru indeksnya.
5. ~~"Letak nama di dokumen"~~ Selesai 4 Des 2026: `components/nama/LetakNama.tsx`, data di `lib/data/letak-nama.ts`. Bagan perlu dicocokkan dengan blanko asli.
6. **Turnstile asli**. `LaporWizard.tsx` masih memakai token uji Cloudflare; menunggu akun Cloudflare tim (K-05).
7. **Data kantor**. Semua kantor `terverifikasi: false`. Kantor Jakarta Timur dan Selatan masih data simulasi prototipe. Yang paling lemah di tiga kota baru: lokasi Sudin Pendidikan Jakarta Barat (masih ditaruh di kompleks Walikota), gedung BPJS Jakarta Utara dan Barat (pin di ruas jalan), alamat PN Jakarta Utara (dari OpenStreetMap; situs resminya menolak akses otomatis). Setelah mengubah koordinat, jalankan `npm run rute`, lalu `npm run seed`.
8. Pindai OCR (F11, P2, opsional).
9. Uji di ponsel asli (satu Android, satu iPhone).

## 6. Jebakan yang sudah ditemukan

- **Leaflet dan halaman yang dibuka lagi.** Next 16 menyimpan halaman yang ditinggalkan dalam keadaan tersembunyi lalu menampilkannya lagi. react-leaflet gagal dengan "Map container is being reused". Setiap peta wajib dibungkus `usePetaTerpasang()` (lihat `features/peta/usePetaTerpasang.ts`, dipakai `PetaLeaflet` dan `PetaRute`).
- **`hidden md:inline-flex` tidak bekerja pada `Button`.** Kelas `.inline-flex` dari gaya dasar tombol muncul setelah `.hidden` di CSS. Pakai `max-md:hidden` atau `max-xl:hidden`.
- **Tinggi header tetap**: 64 px di ponsel, 72 px mulai `md`. Tinggi layar Peta Transparansi dihitung dari angka ini; ubah keduanya bersamaan.
- **`NEXT_PUBLIC_API_BASE_URL` ditanam saat build**, bukan dibaca saat server jalan. Mengubahnya butuh build ulang.
- **CSS HMR kadang basi** (kelas baru tidak muncul, garis rute jadi biru bawaan Leaflet). Matikan dan jalankan ulang `npm run dev`.
- **Warna hanya lewat token** (`bg-panel`, `text-muted`, `fill-accent`). Tidak ada hex di komponen. Logo "Satu S" di `components/ui/Logo.tsx` juga memakai token, jadi ikut tema.
- **Header sama di semua halaman.** Menu diambil dari `components/ui/nav.tsx`. Jangan membuat menu khusus per halaman; dulu itu membingungkan pengguna.
- **Nama warga tidak boleh ke mana pun.** Bukan ke URL, bukan ke server Next.js sendiri, bukan ke log. Draf surat dirender di halaman saja.

## 7. Deploy

`web/Dockerfile` membangun image standalone (Node 24, port 3000). Di Coolify: Build Pack `Dockerfile`, Base Directory `/web`, Dockerfile Location `/Dockerfile`, port `3000`, Watch Paths `web/**`, dan `NEXT_PUBLIC_API_BASE_URL` sebagai **Build Variable**. Redeploy otomatis setiap push butuh GitHub App Coolify terpasang di repo `masean24/1nama`. Resource Coolify belum dibuat per tanggal dokumen ini. Backend perlu mengizinkan (CORS) domain frontend.

## 8. Kebiasaan kerja di repo ini

- Ikuti kontrak. Butuh data baru dari backend? Usulkan perubahan `openapi.yaml` dan catat di [04 §8](04-kontrak-api.md#8-riwayat-perubahan-kontrak). Kode backend bukan wilayah frontend.
- Stage file satu per satu dengan nama. Jangan `git add -A`; periksa daftar staged agar tidak ada file env.
- Tidak menambah trailer `Co-Authored-By` untuk asisten AI di commit.
- `prototype/` dibekukan sebagai rujukan perilaku. `Konsep MVP Web … 2027.md` tidak pernah diubah. File Figma teman (`5kuTiCuo1HG480PyeLBsvw`) hanya dibaca.
- Pita "bukan situs resmi" di atas sudah dihapus atas keputusan pemilik proyek; pernyataannya tetap di footer dan halaman Tentang.
- Subagen proyek ada di `.claude/agents/` (a11y-qa, privacy-guard, copy-id, api-contract, rules-engine, figma-to-component). Cara memakainya di [06-agen-dan-skill.md](06-agen-dan-skill.md).

## 9. Keputusan yang masih terbuka

K-10 (tenggat lomba dan pembagian jalur), K-12 (stack dan hosting backend), K-16 (domain). Lihat [08-keputusan.md](08-keputusan.md) §2.
