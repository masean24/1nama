# 05 · Implementasi desain

Acuan: Figma `Satu Nama (Copy)`, key `5kuTiCuo1HG480PyeLBsvw`. Desain dibaca saja; file Figma teman **tidak diubah**. Dokumen ini menggantikan [design/DESIGN-SYSTEM.md](../design/DESIGN-SYSTEM.md) untuk website. DESIGN-SYSTEM.md tetap menjelaskan prototipe v2.

## 1. Cara mengambil detail dari Figma

1. Pakai Figma MCP secara **baca saja**: `get_metadata` untuk struktur, `get_design_context` per bagian (bukan per frame utuh; frame utuh terlalu besar), `get_screenshot` untuk pembanding visual, `get_variable_defs` untuk nilai token.
2. Jangan memanggil alat yang menulis ke file teman (`use_figma` yang mengubah node, `send_code_to_figma`, `upload_assets`, dan sejenisnya).
3. Kode dari `get_design_context` adalah rujukan, bukan kode jadi. Terjemahkan ke komponen dan token proyek.

## 2. Token warna

Nilai dari koleksi variabel Figma (mode Light / Dark). Di kode, token menjadi CSS custom property dengan nama semantik, lalu diekspos ke Tailwind lewat `@theme`.

| Token kode | Variabel Figma | Light | Dark | Dipakai untuk |
| --- | --- | --- | --- | --- |
| `--color-bg` | dark-bg | `#f7fbfd` | `#121d24` | Latar halaman |
| `--color-panel` | dark-panel | `#ffffff` | `#1a2832` | Kartu, panel |
| `--color-panel-2` | dark-panel-2 | `#eef5f9` | `#22333f` | Sel huruf, latar sekunder |
| `--color-line` | dark-line | `#d6e6ef` | `#2e4150` | Garis, border |
| `--color-text` | dark-text | `#2a3e4b` | `#f7fbfd` | Teks utama |
| `--color-muted` | dark-muted | `#587282` | `#a8beca` | Teks sekunder |
| `--color-steel` | dark-steel | `#7fa6b8` | `#7fa6b8` | Garis ilustrasi, ikon sekunder |
| `--color-accent` | dark-accent / marker | `#f6d46b` | `#f6d46b` | Stabilo, tombol utama, pita tarif |
| `--color-on-accent` | dark-on-accent | `#16222a` | `#16222a` | Teks di atas aksen |
| `--color-accent-text` | page-accent-text | `#8a5d12` | `#f6d46b` | Teks beraksen di atas latar |
| `--color-ok` | ok-default | `#2a7354` | `#6fd1a5` | Cocok, sesuai janji |
| `--color-ok-soft` | ok-soft | `#e3f1ea` | `#173a2e` | Latar chip/callout ok |
| `--color-warn` | warn-default | `#8a5d12` | `#f2c66b` | Beda kecil, perhatian |
| `--color-warn-soft` | warn-soft | `#f7eedc` | `#3a2f14` | Latar chip/callout warn |
| `--color-bad` | bad-default | `#b04a3e` | `#f28b7e` | Beda besar, pungli |
| `--color-brand-soft` | brand-soft | `#d6e6ef` | `#22333f` | Garis kartu acuan |
| `--color-brand-strong` | brand-strong | `#1d2c36` | `#f7fbfd` | Teks kuat, logo |
| `--color-on-photo` | page-on-photo | `#f7fbfd` | `#f7fbfd` | Teks di atas foto |
| `--color-on-photo-muted` | page-on-photo-muted | `#c9d8e0` | `#c9d8e0` | Teks sekunder di atas foto |

Token yang belum punya nilai pasti di daftar di atas dan **wajib diambil dengan `get_variable_defs` saat membangun komponennya**: `bad-soft`, warna `court` (jalur pengadilan; Foundations mencantumkan `#6A3FAF` untuk Light), dan warna peta. Jangan menebak.

Implementasi:

```css
/* web/app/globals.css (rencana, bukan kode jadi) */
@import "tailwindcss";
@custom-variant dark (&:where([data-tema="gelap"], [data-tema="gelap"] *));

:root { --color-bg: #f7fbfd; /* … semua token Light … */ }
[data-tema="gelap"] { --color-bg: #121d24; /* … semua token Dark … */ }

@theme inline {
  --color-bg: var(--color-bg);
  /* … memetakan setiap token agar kelas seperti bg-bg, text-muted, border-line tersedia … */
}
```

Atribut `data-tema` di `<html>` diisi skrip kecil di `<head>` sebelum render (dari `localStorage`, lalu `prefers-color-scheme`), sehingga tidak ada kedip tema.

Kontras yang harus diperiksa saat membangun (WCAG AA 4.5:1 untuk teks): `muted` di atas `panel-2`, `warn` di atas `warn-soft`, `accent-text` di atas `bg`, teks di atas pita tarif kuning pada kedua tema. Hasilnya dicatat di uji a11y.

## 3. Tipografi

| Gaya | Font | Ukuran / tinggi baris | Bobot | Catatan |
| --- | --- | --- | --- | --- |
| Display (hero) | Onest | 60–66 px, tracking −4% | Regular | Turun ke ±40 px di 390 px |
| H1 layar alat | Onest | 32–34 px (desktop), 26 px (mobile) | Medium | Contoh "Nama di dokumenmu" |
| H4 | Onest | 16 px | SemiBold | |
| Body/Large | Onest | 19 / 1.55 | Regular | |
| Body/Default | Onest | 16 / 1.6 | Regular | Minimum untuk teks berjalan |
| Body/Small | Onest | 14 / 1.55 | Regular | Catatan, Source Note |
| Label/Button | Onest | 15 px | Medium | |
| Label/Chip | Onest | 12 px | Medium | |
| Caption | Onest | 12 / 1.5 | Regular | |
| Name/Large | JetBrains Mono | 24 px, letter-spacing 1 px | Medium | Nama di komparator dan Meja Huruf |
| Name/Small | JetBrains Mono | 16 px | Medium | Kolom nama, baris dokumen |

Halaman Foundations Figma masih menulis "Inter", tetapi semua frame memakai Onest. **Onest yang dipakai** ([08](08-keputusan.md) K-03).

## 4. Ruang, radius, bayangan

| Token | Nilai |
| --- | --- |
| Spasi | Skala 4 px (2xs 4, xs 8, lalu 12, 16, 24, 32, 40, 56, 80). Gutter halaman desktop 56 px, mobile 16 px |
| Lebar konten | Desktop 1280 frame; konten maks. 1168 px |
| Radius | Pil 999 px, kartu 16 px, sel huruf 8 px |
| Bayangan pin | `0 2px 4px rgb(42 62 75 / 0.2)` (Elevation/Pin) |
| Breakpoint | `sm` 390, `md` 768, `lg` 1024, `xl` 1280 |

## 5. Komponen

Diturunkan dari halaman Components Figma (`18:4`). Varian Figma menjadi prop komponen.

| Komponen kode | Komponen Figma | Varian → prop | Catatan perilaku |
| --- | --- | --- | --- |
| `Button` | Button | `variant: primary \| brand \| secondary \| danger \| court`, `size: lg \| sm` | Satu `primary` per layar. Primary memakai kuning aksen seperti di frame, bukan "oranye" seperti deskripsi komponen Figma ([08](08-keputusan.md) K-04) |
| `Chip` | Chip | `tone: ok \| warn \| bad \| court \| brand \| neutral \| simulasi` | Warna selalu bersama teks |
| `CharHighlight` | Char Highlight | `type: wrong \| missing \| added`, `size: lg \| md \| sm` | Missing menampilkan `␣` |
| `Field` | Field | `type: text \| name`, `state: default \| warning \| focus` | `name` memakai mono; `warning` untuk hasil pindai |
| `Select` | Select | — | Domisili, bulan, filter kota. Pakai `<select>` asli |
| `Checkbox`, `Radio`, `Toggle` | Checkbox, Radio, Toggle | `checked`, `selected`, `on` | Elemen form asli dengan gaya kustom |
| `OptionPill` | Option Pill | `selected` | Grup radio bergaya pil (keperluan, form Lapor) |
| `Callout` | Callout | `tone: danger \| info \| success \| court \| warning` | Danger = anti-pungli, Info = privasi, Warning = guardrail |
| `SourceNote` | Source Note | — | Wajib di mana pun data kurasi tampil |
| `Logo` | Logo | `size: desktop \| mobile` | "SN" di ubin kuning |
| `TopBar` | TopBar Desktop, TopBar Mobile | `view: nav \| flow`, `aktif` | Lihat [02 §3](02-arsitektur-informasi.md#3-navigasi) |
| `TabBar` | Tab Bar | `aktif: cek \| peta \| progres` | Hanya mobile |
| `Stepper` | Stepper | `langkah: 1–4` | Mobile |
| `Pin` | Pin | `type: step-1..n \| mpp \| me \| dot-ok \| dot-warn \| dot-gray` | Dibuat sebagai `L.divIcon` HTML agar bisa diberi label aksesibel |
| `StepCard` | Step Card | `status: active \| locked \| done` | Nomor sewarna pin |
| `ChecklistItem` | Checklist Item | `checked` | |
| `DocumentCard` | Document Card | `role: acuan \| wajib \| opsional`, `state: default \| ocr`, `issuedOutside` | Acuan bergaris brand |
| `MapView` | Map Canvas | — | Figma memakai ilustrasi; kode memakai Leaflet + OSM dengan atribusi |
| `OfficeCard` | Office Card | `layout: panel \| sheet` | Panel kanan desktop, bottom sheet mobile |
| `ThemeToggle` | Theme Toggle | `size: default \| compact`, `surface: default \| photo` | `aria-pressed`; compact menampilkan mode tujuan |
| `Peep` | Peep/01–12 | `id` | Garis `currentColor` = teks, isi = latar, jadi ikut tema |
| `CrowdBubble`, `CheckBadge` | Crowd Bubble, Check Badge | `tone` | Hero |
| `DokumenIlustrasi`, `DokumenKecil` | Dokumen, Dokumen kecil | `jenis: akta \| kk \| ktp \| ijazah \| bpjs`, `status: polos \| cocok \| beda \| sorot \| beda-nama` | Tanpa lambang/logo instansi; nama di gambar selalu contoh |

Komponen yang tidak ada di Figma tetapi dibutuhkan: `Dialog` (modal Lapor, konfirmasi hapus data), `BottomSheet` (kartu kantor mobile), `SkipLink`, `Toast` untuk "Draf disalin".

## 6. Aset dan lisensi

Aset Beranda versi A sudah diunduh dari Figma ke `prototype/assets/img/` (73 file, ±6 MB). Belum ada kode yang memakainya. Saat scaffold, aset dipindah ke `web/public/img/` dengan perlakuan berikut.

| Folder | Isi | Perlakuan | Lisensi | Status |
| --- | --- | --- | --- | --- |
| `hero/parts/` | 36 bagian Open Peeps (SVG) | Ganti warna tetap `#2A3E4B`, `#F7FBFD`, `#7FA6B8` dengan `currentColor` dan variabel CSS agar ikut tema; gabungkan per figur; optimasi SVGO | Open Peeps, CC0 (Pablo Stanley) | Aman, cantumkan kredit sukarela |
| `hero/` | Benang rute, komet, amplop, target, ikon matahari/bulan/centang | SVGO; `target-a.png` dipertahankan atau digambar ulang sebagai SVG | Dibuat teman di Figma | Konfirmasi ke teman |
| `meja/`, `fee/`, `ikon/` | Ikon dokumen, ilustrasi tarif, ikon panah/perisai | SVGO, warna lewat `currentColor` | Dibuat teman di Figma | Konfirmasi ke teman |
| `jalan/` | `foto-dukcapil.png`, `foto-sekolah.png`, `foto-lapor.png` (±1,8 MB tiap file) | `next/image` dengan AVIF/WebP, `sizes` sesuai kartu, kualitas 70 | **Belum diketahui.** Komponen Figma `Foto/docs`, `Foto/hall`, `Foto/wait`, `Foto/dusk` tidak mencatat sumber | Dipakai dengan keterangan "Ilustrasi". Sebelum rilis, asal foto dipastikan ke teman desainer dan dicatat di kredit ([08](08-keputusan.md) K-08) |
| `lima/` | Tumpukan dokumen terang/gelap (PNG 1x) | Bangun ulang dari komponen `Dokumen` sebagai SVG atau ekspor 2x dari Figma | Dibuat teman | Ganti dengan versi tajam |

Peta: ubin © kontributor OpenStreetMap (ODbL), atribusi di sudut peta dan footer. Kebijakan ubin OSM melarang pemakaian berat; untuk lomba cukup, untuk publik pertimbangkan penyedia ubin lain.

Font: Onest dan JetBrains Mono, keduanya SIL Open Font License.

## 7. Gerak

Sumber: timeline 10 detik di Figma (`get_motion_context` pada frame Beranda). Kurva utama `cubic-bezier(0.22, 1, 0.36, 1)`; gelembung dan beacon memakai pegas.

| Elemen | Waktu dalam timeline 10 s | Implementasi |
| --- | --- | --- |
| Header masuk | 1–6% | CSS keyframes, sekali |
| Judul | 1–9% | CSS keyframes |
| Lebar stabilo | 7–13% | `transform: scaleX` (bukan `width`) |
| Gelembung A | 9–11% | Pegas via `linear()` CSS |
| Cincin target | 9–15% | CSS |
| Gelembung B | 14–16% | Pegas |
| Pil Compose | 18–30%, lagi di 64% | CSS, kursor berkedip |
| Benang B | 18–26% | `stroke-dashoffset` |
| Komet + amplop | 29–42% | `offset-path` mengikuti benang B |
| Gelembung C | 44.5% | Pegas |
| Lencana centang | 59% | Pegas |
| Kerumunan | Loop 10 s, bob 2.5 px | `transform: translate` per figur, tiga lapis opasitas .32 / .55 / 1 |
| Odometer Rp 9→0 | 42–58% (pita tarif) | Mulai saat pita masuk viewport |
| Struk tercetak | 44–66% | `clip-path` atau `translateY` |
| Baris struk | 52–56% | Bertahap |
| Stempel | 67–71% | Skala + rotasi |
| Marquee | Terus-menerus, −700 px | `translateX`, berhenti saat hover/focus |
| Reveal seksi | Saat gulir | `motion` `whileInView`, sekali |

Aturan:

- Hanya `transform`, `opacity`, `clip-path`, `stroke-dashoffset` yang dianimasikan.
- `prefers-reduced-motion: reduce`: semua elemen langsung di keadaan akhir (stabilo penuh, odometer Rp 0, struk tercetak, stempel tampil), marquee diam.
- Konten tidak boleh tersembunyi menunggu animasi: keadaan awal yang disembunyikan hanya diterapkan bila JavaScript aktif dan gerak tidak dikurangi.
- Animasi berhenti saat tab tidak terlihat.
