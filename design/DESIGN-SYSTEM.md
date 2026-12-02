# Design system: Satu Nama v2

Sumber kebenaran token: [`prototype/css/tokens.css`](../prototype/css/tokens.css). Komponen memakai token, bukan hex mentah. Dokumen ini menjelaskan **mengapa** setiap nilai dipilih.

## 1. Ide yang menyatukan semuanya

> Huruf yang berbeda di sebuah nama adalah inti produk, jadi huruf itu yang diberi warna.

Satu-satunya warna "merek" adalah **stabilo kuning** (`--mark`). Warna ini hanya muncul di huruf yang berbeda (komparator, kata raksasa di beranda, ejaan lama di arsip) dan di tombol aksi utama beranda. Semua chrome lainnya tanpa warna.

## 2. Tipografi

| Peran | Font | Alasan |
| --- | --- | --- |
| Semua teks | **Atkinson Hyperlegible Next** 400/500/700/800 | Dibuat Braille Institute agar huruf yang mirip (I l 1, O 0, rn m) tidak tertukar. Untuk produk tentang salah satu huruf, ini keputusan isi, bukan hiasan. Direkomendasikan juga oleh pencarian ui-ux-pro-max untuk layanan publik. |
| Sel huruf komparator (alat saja) | **Atkinson Hyperlegible Mono** 400/500 | Setiap huruf menempati sel yang sama lebar agar huruf yang berbeda sejajar dengan pasangannya. Hanya dipakai untuk data per karakter. |

Catatan: angka nol di Atkinson bergaris miring (`0`), sehingga "Rp 0" tampil dengan nol bergaris. Ini sesuai sifat font (membedakan 0 dan O) dan sengaja dipertahankan.

**Skala beranda** (lima ukuran): 15 kecil · 17 teks · 24 lead · 44 judul seksi · 4.4vw display · raksasa (12.4vw spesimen/total, 25vw kata hero).
**Skala alat**: 12–13 meta · 14 isi · 15–16 isi utama · 16 judul panel · 26 judul layar · 28 angka jawaban.

Aturan: judul maksimal dua baris di setiap lebar; tracking negatif hanya pada ukuran besar; tanpa huruf kapital kecil berjarak (*tracked caps*); tanpa label kecil di atas judul (*eyebrow*).

## 3. Warna

| Token | Nilai | Dipakai untuk |
| --- | --- | --- |
| `--green-black` | `#161c1a` | Latar beranda, tinta utama alat, tombol utama alat |
| `--green-black-2` / `-3` | `#1f2725` / `#2a3431` | Satu dan dua langkah lebih terang di beranda (seksi biaya, input, baris tabel genap) |
| `--bone` | `#e3e2da` | Tinta di atas latar gelap; latar footer dan struk biaya |
| `--bone-soft` | `#a9ada6` | Teks sekunder di atas gelap (7.6:1 pada `#161c1a`, 6.7:1 pada `#1f2725`) |
| `--paper` | `#f2f3f1` | Latar alat (abu-hijau rendah kroma, bukan krem) |
| `--surface` | `#ffffff` | Panel di alat |
| `--mark` | `#f2d24b` | Stabilo: huruf yang beda, tombol utama beranda, kolom unggulan tabel |
| `--route` | `#1d5fbf` | Satu hue data: garis rute dan pin aktif di peta, tanda janji resmi di bar indeks |
| `--muted` | `#565d59` | Teks sekunder di alat (6.8:1 pada putih, 6.1:1 pada `--paper`) |
| status | hijau `#2e7d32`, merah `#c4242a`, peringatan `#92400e` + pasangan pil pucat | Status saja, tidak untuk dekorasi |

Dari mana palet ini: arah beranda yang dibagikan taste-skill ("Green-black and bone") menetapkan proporsi gelap/terang. Aksen giok bawaannya diganti dengan kuning stabilo karena kuning sudah menjadi warna subjek di Figma v1 (penanda huruf) dan di dunia nyata (stabilo pada fotokopi dokumen). Alat memakai gaya **achromatic ledger**: chrome tanpa warna, satu hue di data utama.

Yang dilarang: gradien, glow, glassmorphism, ungu/indigo, krem dengan terakota, bayangan pada elemen diam (kecuali pin peta yang melayang).

### Tema beranda: gelap dan terang

Beranda punya dua tema. Komponen beranda hanya memakai variabel semantik; nilainya ditukar lewat `<html data-theme="dark|light">` (kode, [`landing.css`](../prototype/css/landing.css)) dan mode `Gelap`/`Terang` koleksi `v2 · Beranda tema` (Figma).

| Variabel | Gelap | Terang | Dipakai untuk |
| --- | --- | --- | --- |
| `bg` / `bg-2` / `bg-3` | `#161c1a` / `#1f2725` / `#2a3431` | `#f2f3f1` / `#e6e8e4` / `#d5d9d3` | Latar halaman, seksi biaya, input, baris tabel genap |
| `deep` | `#0f1412` | `#e6e8e4` | Latar seksi ajakan |
| `ink` / `ink-soft` | `#e3e2da` / `#a9ada6` | `#161c1a` / `#4b524e` (7.2:1) | Teks utama dan sekunder |
| `foot-bg` / `foot-ink` / `foot-soft` | bone / hijau-hitam / `#565d59` | hijau-hitam / bone / `#a9ada6` | Footer selalu kebalikan halaman |
| `slip-bg` | bone | putih | Kertas struk biaya |
| `crowd-bg` | bone | putih | Pita ilustrasi kerumunan (selalu terang supaya rambut dan topi yang gelap tetap terbaca) |
| `btn2-bg` / `btn2-ink` | bone / hijau-hitam | hijau-hitam / `#f2f3f1` | Tombol kedua ("Lapor pengalaman") |
| `accent-text` + `accent-bg` | kuning, tanpa latar | tinta di atas latar kuning | "Diminta bayar? Laporkan." dan "Rp 0": kuning sebagai warna teks di latar terang hanya 1.3:1, jadi di tema terang aksen menjadi stabilo |

Urutan pemilihan tema: parameter `?tema=terang|gelap`, lalu pilihan tersimpan (`localStorage`), lalu `prefers-color-scheme`. Sakelar "Mode terang/gelap" ada di pojok kanan atas, juga di ponsel. Fokus di tema terang memakai garis tinta, karena kuning tidak cukup kontras.

### Elemen manusia (dipertahankan dari v1)

- **Ilustrasi kerumunan warga** (komponen orang dari Figma v1) di seksi "Satu huruf bisa menahan siapa saja." Warnanya disesuaikan ke palet v2: garis hijau-hitam, badan mengikuti `crowd-bg`, baris belakang abu `#8e948d`. Berkas kode: `assets/img/v1/warga-terang.png` dan `warga-gelap.png`.
- **Foto suasana layanan dari v1**: antrean di ruang tunggu (seksi kantor), tangan memegang dokumen ("Coba dua nama"), dan warga dengan ponsel (tanya jawab). Keterangannya selalu "Ilustrasi", tidak pernah diklaim sebagai kantor tertentu.

### Tema alat: terang dan gelap

Layar alat juga punya dua tema. Di kode, blok `:root[data-theme="dark"]` di [`app.css`](../prototype/css/app.css) menimpa token; di Figma, koleksi `v2 · Alat tema` punya mode `Terang`/`Gelap`. Mode gelap mengikuti aturan app-screens §9.3: netral gelap rendah kroma (bukan navy/slate), elevasi lewat langkah terang, warna hanya pada data, tombol utama dibalik.

| Token | Terang | Gelap | Kontras gelap |
| --- | --- | --- | --- |
| `paper` / `surface` / `raised` | `#f2f3f1` / `#ffffff` / `#e9ebe8` | `#121715` / `#1a201e` / `#242b28` | — |
| `text` / `muted` | `#161c1a` / `#565d59` | `#eef0ec` / `#a9ada6` | 14.4 / 7.3 pada `surface` |
| `border` / `rule` / `control` | `#e2e4e1` / `#eef0ed` / `#c9ccc8` | `#2a3230` / `#222a27` / `#3d4643` | — |
| `primary` / `on-primary` | `#161c1a` / `#ffffff` | `#e3e2da` / `#161c1a` (dibalik) | 13.3 |
| `route` / `route-ink` | `#1d5fbf` / `#ffffff` | `#7aa7f0` / `#161c1a` | 6.8 pada `surface`; 7.1 teks pin |
| `pin-bg` / `pin-ink` | `#161c1a` / `#ffffff` | `#e3e2da` / `#161c1a` | — |
| Pil positif / negatif / peringatan / netral | pucat + tinta gelap | `#173021`/`#8fe0a8` · `#3b1e20`/`#f4abab` · `#34280f`/`#f3c66b` · `#2a3230`/`#c9ccc8` | 9.0 · 8.1 · 9.0 · 8.1 |
| `nav-ink` / `nav-active` | `#3a403d` / `#e3e5e2` | `#c9ccc8` / `#2a3230` | 11.2 |

Peta: di tema gelap, ubin OSM dibalik dan diredupkan (`grayscale(1) invert(1) brightness(0.8) contrast(0.92)`); kontrol zoom dan atribusi Leaflet ikut warna panel. Stabilo kuning tidak berubah.

Kedua halaman (beranda dan alat) memakai kunci `localStorage` yang sama (`satunama.theme`), jadi pilihan tema terbawa saat berpindah halaman. Urutannya: `?tema=terang|gelap`, lalu pilihan tersimpan, lalu `prefers-color-scheme`. Sakelar di alat ada di bagian bawah sidebar (di ponsel: di dalam Menu).

## 4. Ruang, bentuk, gerak

- **Beranda:** grid 12 kolom, margin luar `clamp(20px, 2.2vw, 32px)` di kedua sisi, gutter 24px, jarak antarseksi 120–200px. Tombol bersudut siku (radius 0).
- **Alat:** sidebar 240px + kanvas fluid padding 32px; satu gap 16px horizontal dan vertikal; radius kartu 8, kontrol 6, pil penuh. Panel dipisah border 1px `#e2e4e1`, tanpa bayangan.
- **Target sentuh:** ≥ 44px di ponsel.
- **Gerak beranda:** kata hero mengecil 7% saat digulir (scroll-linked), foto Bundaran HI bergeser pelan, kata "Satu Nama" di footer tumbuh saat muncul, setiap seksi masuk bertahap (judul → teks → gambar, jeda 75ms, naik 24px).
- **Gerak alat:** hanya umpan balik: hover, tekan (`scale(0.97)`), fokus, isi bar progres. Tidak ada animasi masuk.
- `prefers-reduced-motion` mematikan semuanya; konten tetap tampil tanpa JavaScript.

## 5. Komponen inti

| Komponen | Tempat | Spesifikasi singkat |
| --- | --- | --- |
| **Sel huruf** (elemen khas) | Komparator, diagnosis, "Coba dua nama" | Sel 1.3em × 1.75em, latar `--paper`; berbeda = latar `--mark`; spasi hilang = sel `␣` berstabilo; `role="img"` + `aria-label` nama lengkap |
| Logo | Sidebar alat, bilah ponsel | Kotak stabilo berisi angka "1" (*satu*) |
| Pil status | Jenis selisih, status langkah | Tinggi 24px, latar pucat + tinta gelap dari hue yang sama; tidak pernah terpotong (`nowrap`) |
| Tombol | Semua | Alat: hampir hitam (utama) / putih bergaris (sekunder) / bergaris tipis (ghost). Beranda: kuning siku, bone siku |
| Chip pilihan | Form lapor | Radio berbentuk pil 40px; terpilih = isi hampir hitam |
| Langkah rute | Rute & peta | Nomor bulat 30px; terpilih = outline 1px + nomor biru |
| Kartu kantor | Rute & peta | Pil jenis, nama, alamat, tabel 2×2 (tarif, waktu, jam, daring), peringatan pungli, indeks warga, aksi |
| Bar indeks | Kartu kantor, lapor | Track 8px; isi = rata-rata warga; tanda biru 2px = batas janji resmi |
| Tumpukan dokumen | Hero beranda | Lima kartu (`frag-bg`, garis `frag-border`, bayangan), kartu yang berbeda bergaris kuning; masuk bergantian 110ms, huruf berstabilo membesar sekali |
| Kertas surat + checklist | Beranda "Suratnya ikut jadi." | Kertas putih miring 0,6°, baris muncul bertahap 70ms; checklist mengisi daftar lampiran dan bar progres |
| Ponsel lapor | Beranda "Pungli, dilaporkan tanpa nama." | Bingkai `#0b0f0e` radius 44, pilihan berbentuk radio (bisa panah kiri/kanan), draf SP4N tersusun langsung |
| Peta rute | Beranda "Kantor yang benar" | Ubin OSM abu-abu (terang/gelap), garis `map-route` tergambar saat digulir, pin 1 berdenyut, kartu kantor |
| Struk biaya | Beranda | Kertas bone dengan tepi bergerigi `clip-path`, baris bertitik pemandu, total terbalik |

## 6. Aksesibilitas (diukur)

- Kontras semua teks ≥ 4.5:1 (diukur oleh `inspect.mjs` di 1440, 768, 390 px).
- Satu `h1` per layar; layar alat yang tersembunyi menurunkan judulnya ke `h2`.
- Fokus `3px` (biru di alat, kuning di beranda), tautan "Lewati ke konten".
- Galat dinyatakan dalam teks; status tidak hanya bergantung pada warna (selalu ada label pil).

## 7. Cara memeriksa

```powershell
node C:/Users/<user>/.claude/skills/design-taste-frontend/scripts/lint.mjs prototype/index.html prototype/css/landing.css prototype/js/landing.js
```

```powershell
node C:/Users/<user>/.claude/skills/design-taste-frontend/scripts/inspect.mjs http://localhost:5180/index.html
```

```powershell
node C:/Users/<user>/.claude/skills/design-taste-frontend/scripts/inspect.mjs --app "http://localhost:5180/app.html?contoh=a#rute"
```

Hasil terakhir: beranda 0 FAIL / 2 WARN; kelima layar alat 0 FAIL (rinciannya di [UI-UX-UPGRADE.md](UI-UX-UPGRADE.md#hasil-pemeriksaan)).
