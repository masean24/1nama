# 02 · Arsitektur informasi

## 1. Peta situs

```
/                       Beranda
├── /cek                Langkah 1 · Data & Dokumen
│   ├── /cek/diagnosis  Langkah 2 · Diagnosis
│   ├── /cek/rute       Langkah 3 · Rute & Peta
│   └── /cek/berkas     Langkah 4 · Berkas & Surat
├── /progres            Pantau Progres (opt-in, data di perangkat)
├── /lapor              Lapor pengalaman (?kantor=<id>)
├── /peta               Peta Transparansi
└── /tentang            Tentang & Sumber
```

Halaman sistem: `not-found` (404), `error` (galat tak terduga), dan halaman cetak untuk surat (stylesheet `@media print`, bukan rute terpisah).

## 2. Rute

| Rute | Layar Figma (halaman · frame Light) | Render | Data | Parameter |
| --- | --- | --- | --- | --- |
| `/` | 01 · Beranda · Desktop Light `76:136`, Mobile Light `76:528` | Statis (SSG) + revalidasi meta | `GET /v1/meta` untuk tanggal cek | `?tema=terang\|gelap` |
| `/cek` | 02 · Data & Dokumen · Desktop `24:205`, Mobile `24:2`, Letak nama `141:6523` / `141:7087`, Pindai berjalan `24:112`, Hasil pindai `24:155` | Server shell + komponen klien | `GET /v1/wilayah` | `?contoh=a\|b\|c` |
| `/cek/diagnosis` | 03 · Diagnosis A Desktop `25:2`, Mobile `25:129`; Pilihan nama `27:58`; Guardrail `27:115`; Semua cocok `27:169`; Berbeda jauh `27:215` | Klien | Tidak ada (mesin aturan lokal) | `?contoh=` |
| `/cek/rute` | 04 · Rute & Peta Desktop `30:2`; Daftar langkah `30:155`; Kartu kantor `30:242`; Jalur pengadilan `30:338` | Klien, peta dimuat dinamis | `GET /v1/kantor?kota=` | `?contoh=`, `?kantor=<id>` membuka kartu |
| `/cek/berkas` | 05 · Berkas & Surat: Desktop, Checklist (mobile), Pratinjau SPTJM (mobile) | Klien | `GET /v1/berkas` | `?langkah=1` |
| `/progres` | 06 · Pantau Progres: Mobile, Desktop, Tandai selesai | Klien | Tidak ada | — |
| `/lapor` | 07 · Lapor: 1 Apa yang terjadi, 2 Detail, 3 Kirim, Terkirim & draf SP4N, Batas harian, Modal desktop | Klien | `GET /v1/kantor/{id}`, `POST /v1/laporan` | `?kantor=<id>` |
| `/peta` | 08 · Peta Transparansi: Desktop, Peta mobile, Daftar mobile | Statis + revalidasi, peta klien | `GET /v1/kantor` (semua, dengan indeks) | `?kota=`, `?tampil=daftar` |
| `/tentang` | 09 · Tentang & Sumber: Desktop, Mobile | Statis (SSG) | `GET /v1/meta` | — |

Frame Dark punya struktur yang sama dengan frame Light; nomor node Dark ada di Figma (misalnya Beranda Desktop Dark `73:70`).

### Aturan rute

- Langkah 2–4 butuh hasil langkah 1. Bila state kosong (misalnya tab baru), tampilkan state kosong dengan tombol "Mulai dari langkah 1", bukan redirect diam-diam. Pengecualian: `?contoh=` mengisi state lalu merender langkah yang diminta.
- Nama tidak pernah masuk URL, termasuk dari CTA beranda (F1.7).
- `?kantor=` berisi ID kantor (bukan data pribadi), jadi aman di URL.
- Lapor di desktop dibuka sebagai modal di atas `/cek/rute` dan `/peta`; URL tetap berubah ke `/lapor?kantor=…` agar bisa dibagikan dan tombol kembali menutup modal. Implementasinya memakai intercepting route Next.js (`@modal/(.)lapor`). Bila menyulitkan, cukup modal klien tanpa perubahan URL; keputusan di tangan pengembang frontend saat membangun F6.

## 3. Navigasi

Desain teman memakai tiga pola navigasi.

| Pola | Dipakai di | Isi |
| --- | --- | --- |
| Header beranda | `/` | Logo · [Beranda] · Cara kerja (`/#cara-kerja`) · Peta Transparansi (`/peta`) · Lapor (`/lapor`) · Tentang (`/tentang`) · sakelar tema · tombol "Periksa nama" |
| TopBar Desktop · Nav | `/cek`, `/peta`, `/progres`, `/tentang`, `/lapor` | Logo · Cek Nama · Peta Transparansi · Progres Saya · Tentang & Sumber · "Periksa nama" |
| TopBar Desktop · Flow | `/cek/diagnosis`, `/cek/rute`, `/cek/berkas` | Logo · Dokumen → Diagnosis → Rute & Peta → Berkas & Surat (langkah aktif ditandai) |
| TopBar Mobile | Semua rute selain `/` | Logo · progres "n/4" saat di alur · sakelar tema compact |
| Tab Bar mobile | `/cek/rute`, `/progres`, `/peta` | Cek Nama · Peta · Progres |
| Stepper mobile | `/cek/*` | Bar 4 langkah |

Figma memakai label "Peta kantor" di header beranda dan "Peta Transparansi" di TopBar untuk halaman yang sama. Keduanya disatukan menjadi "Peta Transparansi" ([08](08-keputusan.md) K-09). Tab "Peta" di Tab Bar mobile juga membuka `/peta`; rute pribadi dicapai lewat tab "Cek Nama" (K-14).

Pita atas "Prototipe Techcomfest 2027 · bukan situs resmi pemerintah" dari frame Figma tidak dipakai (keputusan pemilik proyek, 2 Desember 2026). Pernyataan bukan situs resmi tetap ada di footer dan halaman Tentang.

## 4. Alur utama

```
Beranda ──► /cek ──► /cek/diagnosis ──► /cek/rute ──► /cek/berkas ──► /progres
                          │                  │                             │
                          │ (pilih nama /    └──► kartu kantor ──► /lapor ◄┘
                          │  konfirmasi pemilik)
                          ▼
                   state keputusan (di layar yang sama)
```

## 5. State per layar

Setiap layar wajib punya state berikut. Kolom "Figma" menandai state yang sudah digambar; yang belum digambar dibangun mengikuti komponen yang ada.

| Layar | State | Figma |
| --- | --- | --- |
| `/cek` | Kosong; terisi; < 2 dokumen (tombol nonaktif + pesan); persetujuan belum dicentang; hasil pindai (peringatan); pindai gagal; panel letak nama terbuka; wilayah gagal dimuat (pakai cadangan) | Sebagian |
| `/cek/diagnosis` | Pembetulan (A); pilih nama (B); berbeda jauh; guardrail Akta ≠ KK; semua cocok; ejaan lama (C); tanpa data (mulai dari langkah 1) | Ya, kecuali ejaan lama dan tanpa data |
| `/cek/rute` | Pembetulan; pengadilan (tanpa cek tenggat); Rute Hemat aktif; tenggat keburu/tidak keburu/sudah lewat; peta offline; kantor gagal dimuat (cadangan); tidak perlu ke kantor mana pun | Sebagian |
| `/cek/berkas` | Per langkah; semua tercentang; pratinjau SPTJM; mode cetak | Sebagian |
| `/progres` | Belum dimulai; berjalan; tandai selesai; semua selesai; setelah hapus data | Sebagian |
| `/lapor` | Langkah 1, 2, 3; terkirim; batas harian; galat jaringan; galat validasi; Turnstile gagal | Sebagian |
| `/peta` | Peta; daftar; kantor terpilih; indeks kurang data; API gagal | Sebagian |
| `/tentang` | Statis | Ya |
