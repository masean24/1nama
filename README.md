# Satu Nama

Platform penyelarasan nama dokumen dan peta instansi publik. Proyek Techcomfest 2027, kategori Web Application, Sub-Tema 1: Smart Governance & Public Service (SDG 16).

Warga mengetik nama persis seperti di Akta Kelahiran, KK, KTP-el, Ijazah, dan BPJS. Satu Nama menunjukkan huruf yang berbeda, menentukan jalurnya (pembetulan di Dukcapil tanpa sidang, atau perubahan nama lewat Pengadilan Negeri), menyusun urutan kantor bernomor di peta, menyiapkan checklist berkas dan draf surat, lalu menyediakan kanal lapor pungli/keterlambatan secara anonim dengan draf siap salin ke SP4N-LAPOR!.

> Status: **perencanaan website.** Desain acuan adalah desain teman di Figma (Beranda versi A). Frontend akan dibangun dengan Next.js + Tailwind; backend dikerjakan teman backend lewat kontrak API. Seluruh rencana ada di [plan/README.md](plan/README.md). Belum ada kode website; prototipe v2 statis di `prototype/` tetap menjadi rujukan perilaku. Aturan untuk agen AI ada di [AGENTS.md](AGENTS.md).

## Struktur folder

```
Techcomfest_Lomba/
├── README.md                     ← dokumen ini
├── AGENTS.md                     ← aturan proyek untuk agen AI (CLAUDE.md mengimpornya)
├── CLAUDE.md
├── Konsep MVP Web ... 2027.md    ← konsep awal tim (sumber ide, tidak diubah)
├── plan/                         ← perencanaan website: PRD, IA, arsitektur Next.js, kontrak API,
│   │                               desain, agen & skill, roadmap & DoD, keputusan
│   └── api/openapi.yaml          ← kontrak API frontend–backend
├── docs/                         ← dokumentasi produk & teknis
│   ├── README.md                 ← indeks dokumen
│   ├── 01-product-brief.md
│   ├── 02-user-flow.md
│   ├── 03-rule-engine.md
│   ├── 04-arsitektur-teknis.md
│   ├── 05-data-wilayah-demo.md
│   ├── 06-skenario-demo-juri.md
│   ├── 07-pembagian-kerja.md
│   └── 08-referensi.md
├── design/                       ← desain
│   ├── README.md
│   ├── DESIGN-SYSTEM.md          ← token, tipografi, warna, komponen, aturan
│   ├── UI-UX-UPGRADE.md          ← audit Figma v1 → keputusan v2, per layar
│   └── figma-v1/                 ← tangkapan layar Figma v1 (rujukan "sebelum")
├── prototype/                    ← prototipe v2 yang bisa dijalankan
│   ├── index.html                ← beranda
│   ├── app.html                  ← alat: Cek → Diagnosis → Rute & Peta → Berkas → Lapor
│   ├── css/  tokens.css · landing.css · app.css
│   ├── js/   rules.js (mesin aturan) · rules.test.mjs · data.js · app.js · landing.js
│   └── assets/  img/ (foto berlisensi CC) · credits.json
├── .claude/launch.json           ← konfigurasi server pratinjau (port 5180)
├── .claude/agents/               ← subagen proyek (lihat plan/06-agen-dan-skill.md)
└── .taste-skill/                 ← berkas kerja inspeksi desain (boleh diabaikan, tidak di-commit)
```

## Menjalankan prototipe

Butuh Python 3 (atau server statis apa pun). Dari folder proyek:

```powershell
python -m http.server 5180 --directory prototype
```

Lalu buka `http://localhost:5180/` (beranda) atau `http://localhost:5180/app.html` (alat). Font, Leaflet, dan ubin peta OpenStreetMap dimuat dari internet; tanpa internet, peta diganti pesan dan urutan kantor tetap tampil.

Beranda dan alat punya mode terang dan gelap. Sakelarnya ada di kanan atas beranda dan di bawah sidebar alat; bawaannya mengikuti preferensi sistem, dan pilihan terbawa antarhalaman. Bisa juga dipaksa lewat parameter, misalnya `index.html?tema=gelap` atau `app.html?contoh=a&tema=gelap#rute`.

Tautan demo juri (mengisi skenario otomatis):

- `app.html?contoh=a#diagnosis`: salah 1 huruf dan spasi (Dukcapil + Sekolah)
- `app.html?contoh=b#diagnosis`: beda kata (warga memilih: ikuti akta, atau perubahan nama via PN)
- `app.html?contoh=c#diagnosis`: ejaan lama di ijazah

## Menguji mesin aturan

```powershell
node prototype/js/rules.test.mjs
```

Keluaran yang diharapkan: `rules: semua uji lulus`.

## Hal yang wajib diverifikasi sebelum demo publik

1. Alamat, koordinat, jam layanan, dan SLA kantor di `prototype/js/data.js` masih **data simulasi** (`verified: false`). Lihat [docs/05-data-wilayah-demo.md](docs/05-data-wilayah-demo.md).
2. Checklist berkas per instansi perlu dicocokkan dengan standar pelayanan resmi tiap kantor.
3. Laporan warga dan indeks transparansi di prototipe adalah simulasi; belum ada backend.
4. Prototipe ini bukan situs resmi pemerintah dan menyatakannya di footer beranda.
5. Ilustrasi kerumunan dan tiga foto suasana layanan di `prototype/assets/img/v1/` berasal dari desain v1 tim. Pastikan sumber dan lisensinya sebelum dipublikasikan, terutama bila foto itu hasil generator gambar.
