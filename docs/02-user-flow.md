# 02 · User flow

## Alur empat tahap

```
Beranda ─► 1. Cek nama ─► 2. Diagnosis ─► 3. Rute & peta ─► 4. Berkas & progres
                                                │
                                                └──► Lapor pengalaman (kapan saja, dari pin kantor atau menu)
```

| Tahap | Layar (`prototype/app.html#…`) | Pertanyaan yang dijawab layar | Aksi utama |
| --- | --- | --- | --- |
| 1 | `#cek` | Huruf mana yang beda di dokumenku? | Lihat diagnosis |
| 2 | `#diagnosis` | Perlu sidang atau tidak, dan dokumen mana yang harus dibetulkan? | Lihat rute & peta |
| 3 | `#rute` | Kantor mana dulu, buka jam berapa, berapa tarif resminya? | Buka di Google Maps / Lapor |
| 4 | `#berkas` | Berkas apa yang harus kubawa, dan surat apa yang kutulis? | Salin surat / Cetak checklist |
| + | `#lapor` | Bagaimana melaporkan pungli atau keterlambatan tanpa nama? | Kirim laporan / Salin draf SP4N-LAPOR! |

## Detail per layar

### 1 · Cek nama

- Lima kolom: Akta Kelahiran (acuan), Kartu Keluarga, KTP-el, Ijazah, BPJS Kesehatan. Kolom kosong berarti dokumen tidak dimiliki.
- Panel "Huruf demi huruf" diperbarui setiap ketikan. Huruf yang diganti, ditambah, atau hilang diberi stabilo; spasi yang hilang tampil sebagai sel `␣` berstabilo.
- Label jenis selisih per dokumen: Acuan, Cocok, Spasi, Ejaan lama, Disingkat, Salah huruf, Beda kata, Beda jauh.
- Ringkasan: "3 dari 5 dokumen sama dengan Akta Kelahiran." Tombol diagnosis aktif bila minimal dua dokumen terisi.
- Tombol "Isi contoh" memuat skenario demo.
- Field opsional **Untuk keperluan** (CPNS, Kuliah, Kerja, BPJS, Lainnya) dan **Tenggat**. Dari Figma v1.

### 2 · Diagnosis

- Judul layar adalah temuan utama, misalnya "2 dokumen perlu dibetulkan, tanpa sidang."
- Daftar per dokumen: hanya acuan dan dokumen yang berbeda yang dirinci; yang sudah cocok diringkas dalam satu baris.
- Panel keputusan muncul bila perlu:
  - **Beda kata** → "Nama mana yang ingin kamu pakai?" (ikuti acuan = pembetulan; ubah acuan = perubahan nama lewat Pengadilan Negeri).
  - **Beda jauh** → "Apakah ini dokumen milikmu?" (Ya = dibetulkan di instansi penerbitnya; Bukan = dokumen dikeluarkan dari perbandingan).
- Panel "Langkah berikutnya": jumlah kantor, tarif, perkiraan hari kerja (jumlah janji layanan resmi tiap kantor).
- Panel "Format nama acuan" (Permendagri 73/2022) dengan catatan bahwa aturan berlaku untuk pencatatan baru.

### 3 · Rute & peta

- Peta Leaflet + OpenStreetMap (ubin abu-abu), pin bernomor, garis rute biru putus-putus.
- Daftar urutan kunjungan; langkah 1 berlabel "Bisa dimulai", langkah berikutnya "Setelah langkah n".
- Kartu kantor terpilih: alamat, tarif resmi, waktu proses resmi, jam layanan, status layanan daring, peringatan anti-pungli, indeks versi warga (rata-rata hari vs janji resmi, persentase tidak diminta bayar, jumlah laporan), tombol Google Maps dan Lapor.
- Sakelar "Rute hemat lewat MPP" muncul bila rute memuat Dukcapil dan BPJS, lalu keduanya digabung menjadi satu kunjungan di Mal Pelayanan Publik.
- Pemilih domisili (Jakarta Timur / Jakarta Selatan) di sidebar.
- Bila tenggat diisi: "Tenggat CPNS 19 Des 2026 · perkiraan selesai paling lambat 15 Des 2026 · Keburu". Perkiraan = hari ini + jumlah batas atas janji layanan tiap kantor, dalam hari kerja Senin–Jumat (belum termasuk libur nasional). Label lain: "Tidak keburu", "Sudah lewat".

### 4 · Berkas & progres

- Checklist per langkah; centangan tersimpan di `localStorage` perangkat (tidak berisi data pribadi).
- Progres "x dari y berkas siap" dengan bar rasio sebenarnya, plus catatan berapa berkas lagi untuk langkah 1.
- Draf surat permohonan per kantor, berisi nama yang salah dan yang benar, daftar lampiran, tanggal; bisa disalin atau dicetak.

### Lapor pengalaman

- Field terstruktur saja (mengikuti Figma v1): kantor, jenis (diminta bayar / lebih lama dari janji / layanan baik), layanan yang diurus, kisaran jumlah yang diminta (hanya untuk pungli: < Rp 50 rb, Rp 50–150 rb, Rp 150–500 rb, > Rp 500 rb), bulan kunjungan, lama proses.
- Anti-fitnah: **tidak ada kolom nama petugas atau cerita bebas**. Kronologi dibangun otomatis dari pilihan di atas.
- Batas satu laporan per kantor per hari per perangkat.
- Draf SP4N-LAPOR! boleh ditambah detail oleh warga sebelum disalin; draf tidak disimpan Satu Nama.
- Tombol salin draf dan tautan ke lapor.go.id.
- Setelah dikirim, indeks kantor dihitung ulang (di prototipe: disimpan lokal sebagai simulasi).

## Kasus tepi yang sudah ditangani prototipe

| Kasus | Perilaku |
| --- | --- |
| Belum ada nama | Bingkai komparator tetap utuh dengan lima baris "Belum diisi" |
| Hanya satu dokumen | Tombol diagnosis nonaktif, pesan "Isi minimal dua dokumen" |
| Akta kosong | Acuan pindah ke KK, lalu KTP-el |
| Semua cocok | "Semua dokumenmu sudah sama.", rute "Tidak perlu ke kantor mana pun" |
| Peta gagal dimuat (offline) | Pesan pengganti; daftar urutan tetap berfungsi |
| JavaScript mati (beranda) | Semua konten tampil; "Coba dua nama" menampilkan tautan ke alat |
| `prefers-reduced-motion` | Semua animasi dan transisi dimatikan |

## Layar dari Figma v1 yang belum dibangun di prototipe

- **06 · Pantau progres**: digabung ke layar Berkas & progres (centang per langkah).
- **08 · Peta transparansi**: peta seluruh kantor dengan indeks. Spesifikasinya di [`../design/UI-UX-UPGRADE.md`](../design/UI-UX-UPGRADE.md#layar-yang-belum-dibangun).
- **09 · Tentang & sumber**: isinya sudah ada di footer beranda dan [08-referensi](08-referensi.md); layar khusus menyusul.
