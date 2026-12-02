# 05 · Data wilayah demo

> **Semua data kantor di prototipe adalah simulasi** (`verified: false` di [`prototype/js/data.js`](../prototype/js/data.js)). Jangan dipakai untuk panduan publik sebelum setiap baris diverifikasi dari sumber resmi.

> **Diperbarui 2 Des 2026.** Cakupan website menjadi lima kota administrasi DKI Jakarta, mengikuti Peta Transparansi di desain teman ([plan/08-keputusan.md](../plan/08-keputusan.md) K-11). Skenario demo tetap memakai Jakarta Timur (K-13). Tabel di bawah baru memuat dua kota; cara verifikasi per kantor tetap berlaku untuk semua kota.

## Wilayah percontohan

Mengikuti Figma v1: **Jakarta Timur** (wilayah utama demo) dan **Jakarta Selatan**. Konsep awal menyebut 2–3 kota/kabupaten; kota ketiga belum dipilih.

## Kantor per wilayah

| Kota | Jenis | Nama di prototipe | Alamat di prototipe | Yang perlu diverifikasi |
| --- | --- | --- | --- | --- |
| Jakarta Timur | Dukcapil | Sudin Dukcapil Jakarta Timur | Kantor Walikota Jakarta Timur, Jl. Dr. Sumarno No. 1, Penggilingan, Cakung | Koordinat, jam, layanan daring |
| Jakarta Timur | Pendidikan | Sudin Pendidikan Wilayah I Jakarta Timur | — (alternatif: sekolah asal) | Alamat, koordinat, wilayah mana yang menangani ijazah |
| Jakarta Timur | Pengadilan | Pengadilan Negeri Jakarta Timur | Jl. Dr. Sumarno No. 1, Penggilingan, Cakung | Alamat, koordinat, biaya panjar permohonan |
| Jakarta Timur | BPJS | BPJS Kesehatan Kantor Cabang Jakarta Timur | **Belum diisi** | Alamat, koordinat |
| Jakarta Selatan | Dukcapil | Sudin Dukcapil Jakarta Selatan | Kantor Walikota Jakarta Selatan, Jl. Prapanca Raya No. 9 | Koordinat, jam |
| Jakarta Selatan | Pendidikan | Sudin Pendidikan Wilayah I Jakarta Selatan | — | Alamat, koordinat |
| Jakarta Selatan | Pengadilan | Pengadilan Negeri Jakarta Selatan | Jl. Ampera Raya No. 133, Ragunan | Koordinat, biaya panjar |
| Jakarta Selatan | BPJS | BPJS Kesehatan Kantor Cabang Jakarta Selatan | **Belum diisi** | Alamat, koordinat |
| Keduanya | MPP | Mal Pelayanan Publik DKI Jakarta | Jl. H.R. Rasuna Said Kav. C-22, Kuningan | Alamat, loket yang benar-benar tersedia (Dukcapil, BPJS) |

Jam layanan (Sen–Jum 08.00–15.00/16.00) dan waktu proses (Dukcapil 1–3 hari kerja, sekolah 3–7, PN 14–30, BPJS 1) juga simulasi. Ambil angka resmi dari maklumat atau standar pelayanan yang dipajang tiap kantor.

## Cara memverifikasi satu kantor

1. Cari situs resmi atau akun resmi instansi (domain `.go.id`, atau akun media sosial terverifikasi).
2. Catat alamat, jam layanan, dan standar waktu pelayanan dari dokumen standar pelayanan atau maklumat pelayanan.
3. Ambil koordinat dengan membuka alamat di OpenStreetMap (klik kanan → "Show address"), bukan dari tebakan.
4. Isi di `data.js`, lalu ubah `verified: true` dan tambahkan dua field:

```js
source: "https://… (halaman resmi yang dipakai)",
checked: "2026-12-xx"
```

5. Bila satu nilai tidak bisa diverifikasi, biarkan `verified: false`. UI akan tetap menampilkan "data simulasi".

## Checklist berkas

Daftar berkas di `CHECKLIST` (`data.js`) adalah ringkasan umum untuk demo. Cocokkan dengan persyaratan di standar pelayanan masing-masing kantor. Nama formulir (misalnya F-1.02) juga perlu dikonfirmasi ke loket.

## Laporan warga simulasi

`REPORTS` berisi baris laporan buatan untuk memperlihatkan indeks. Angka di layar dihitung dari baris ini. Contoh Sudin Dukcapil Jakarta Timur: 24 laporan, total 96 hari → rata-rata 4,0 hari; 2 diminta bayar → 22/24 = 92% tidak diminta bayar. Angka ini sama dengan yang tertulis di Figma v1. Di demo, sebutkan bahwa data ini simulasi.

## Foto di beranda

Tiga foto dari Wikimedia Commons, semua berlisensi CC dan dikreditkan di footer beranda. Rinciannya ada di [`prototype/assets/credits.json`](../prototype/assets/credits.json). Foto-foto ini menggambarkan dunia sekitar layanan (halte, ijazah arsip, Bundaran HI) dan tidak diklaim sebagai foto kantor yang dituju. Lisensi CC BY-SA mewajibkan versi yang diubah dibagikan dengan lisensi yang sama.

Elemen manusia dari desain v1 (ilustrasi kerumunan warga, foto antrean di ruang tunggu, tangan memegang dokumen, warga dengan ponsel) ada di `prototype/assets/img/v1/`. Sumber dan lisensinya belum tercatat, jadi tim perlu memastikannya. Bila foto itu hasil generator gambar, keterangan "Ilustrasi" di halaman sudah tepat, tetapi syarat penggunaan generatornya tetap perlu dicek.

Peta rute di beranda (`prototype/assets/img/peta-rute-terang.jpg` dan `peta-rute-gelap.jpg`) disusun dari ubin OpenStreetMap zoom 13 (© kontributor OpenStreetMap, ODbL) dan diberi atribusi di sudut peta serta footer. Posisi pin dihitung dari koordinat simulasi kantor di `data.js`.
