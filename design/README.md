# Desain Satu Nama

| Berkas | Isi |
| --- | --- |
| [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md) | Token warna, tipografi, ruang, gerak, komponen, aksesibilitas, dan alasan tiap pilihan |
| [UI-UX-UPGRADE.md](UI-UX-UPGRADE.md) | Audit Figma v1, keputusan v2 per layar, layar yang belum dibangun, hasil pemeriksaan |
| [figma-v1/](figma-v1/) | Tangkapan layar Figma v1 (Foundations, Components, Beranda, Data & Dokumen, Diagnosis, Rute & Peta, Lapor) sebagai rujukan "sebelum" |

Desain v2 hidup sebagai kode di [`../prototype/`](../prototype/). Token tunggalnya ada di [`../prototype/css/tokens.css`](../prototype/css/tokens.css).

## v2 di Figma

File: `Satu Nama (Copy)` (key `lubZrOAXMBCyN803JRdnpo`). Halaman v1 (`Cover` sampai `09 · Tentang & Sumber`), koleksi variabel `Color`/`Dimension`, dan text style v1 **tidak disentuh**. v2 ditambahkan sebagai halaman baru di bawah pemisah `——— v2 (prototipe kode) ———`:

| Halaman | Isi |
| --- | --- |
| `v2 · Foundations & Components` | Swatch warna terikat koleksi variabel `v2 · Color` (26 token), spesimen 14 text style `v2/…`, dan komponen: Logo, Button (5 varian), Pill (4 tone), Letter cell (Same/Diff/Gap/Space), Icon/* (5), Nav item (Default/Active + swap ikon), Route step (Default/Selected), Sidebar |
| `v2 · Beranda` | Dua frame desktop 1440: **Gelap** dan **Terang**. Keduanya satu desain yang terikat ke koleksi variabel `v2 · Beranda tema` (mode `Gelap`/`Terang`), sehingga perubahan warna cukup di variabel. Elemen manusia dari v1 dipertahankan: ilustrasi kerumunan warga (salinan vektor, diwarnai ulang ke palet v2) dan tiga foto suasana layanan |
| `v2 · Alat` | Layar 01 Cek nama, 02 Diagnosis, 03 Rute & peta, 04 Berkas & progres, 05 Lapor (desktop 1440), dibangun dari instance komponen di atas. Baris atas = **Terang**, baris bawah = **Gelap**. Keduanya terikat ke koleksi `v2 · Alat tema` (mode `Terang`/`Gelap`); komponen alat (Button, Pill, Letter cell, Nav item, ikon, Route step, Sidebar) ikut berganti tema. Layar Rute Gelap memakai versi gelap gambar peta |

Catatan:
- Isi layar mengikuti skenario demo A (Nur Hidayah) dengan data simulasi yang sama seperti prototipe.
- Gambar peta di layar Rute disusun dari ubin OpenStreetMap (zoom 13, abu-abu) dengan atribusi di sudut peta. Pin dan garis rute adalah layer Figma.
- `v2 · Foundations & Components` juga memuat frame `Aset manusia dari v1`: salinan ilustrasi kerumunan dan empat foto v1 pada ukuran aslinya. Komponen dan halaman v1 tetap utuh.
- Belum ada frame ponsel 390 untuk v2 di Figma; versi ponsel bisa dilihat di prototipe kode.
- Koleksi `v2 · Color` tetap ada sebagai palet mentah; layar memakai koleksi bertema (`v2 · Beranda tema`, `v2 · Alat tema`). Untuk mengubah warna satu tema, ubah nilainya di koleksi bertema.
- Bila prototipe kode berubah, layar Figma tidak ikut berubah otomatis.
