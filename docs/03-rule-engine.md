# 03 · Rule engine

Implementasi acuan: [`prototype/js/rules.js`](../prototype/js/rules.js). Uji: [`prototype/js/rules.test.mjs`](../prototype/js/rules.test.mjs) (`node prototype/js/rules.test.mjs`).

Mesin ini berbasis aturan, deterministik, tanpa jaringan, dan berjalan di browser. Hasilnya bisa diaudit baris per baris. Ini panduan persiapan, bukan nasihat hukum; keputusan akhir ada pada petugas instansi.

## 1. Normalisasi

Setiap nama dirapikan sebelum dibandingkan: apostrof lengkung (’ ‘ ʼ) dijadikan apostrof biasa ('), spasi ganda dijadikan satu, spasi di ujung dibuang, huruf diubah ke kapital. "nur  hidayah" dan "Nur Hidayah" dianggap sama.

Setelah itu gelar dilepas (`lepasGelar`): gelar depan Prof., Dr., Drs., Dra., drg., drh., Ir., H. (harus bertitik), Hj., KH, Haji, Hajjah, Ustadz; semua yang ada setelah koma pertama; dan kata penutup berpola gelar seperti `S.Kom.` atau `M.T.I.`. Bila tidak ada nama yang tersisa, nama dipakai apa adanya. Penjajaran huruf untuk tampilan tetap memakai nama lengkap.

## 2. Dokumen acuan

Urutan acuan: **Akta Kelahiran → Kartu Keluarga → KTP-el**. Dokumen pertama yang terisi dipakai sebagai acuan. Bila ketiganya kosong, dokumen pertama yang terisi menjadi acuan.

## 3. Jenis selisih (per dokumen terhadap acuan)

Diperiksa berurutan; aturan pertama yang cocok dipakai. Aturan 2 dan seterusnya dinilai pada nama tanpa gelar.

| Urutan | Jenis | Aturan | Contoh | Jalur |
| --- | --- | --- | --- | --- |
| 1 | `cocok` | Sama persis setelah normalisasi | Nur Hidayah / NUR HIDAYAH | — |
| 1a | `gelar` | Sama setelah gelar dilepas. Dihitung **sesuai acuan**: gelar pendidikan dan keagamaan bukan bagian nama dan boleh dicantumkan di KK dan KTP-el (Permendagri 73/2022) | Dr. Nur Hidayah, S.Kom. / Nur Hidayah | — |
| 2 | `spasi` | Sama setelah semua spasi dibuang | Nurhidayah / Nur Hidayah | Pembetulan |
| 2a | `tanda` | Sama setelah spasi dan tanda `' . , -` dibuang | Siti Ma'rifah / Siti Marifah; Al-Farisi / Al Farisi | Pembetulan |
| 3 | `ejaan` | Sama setelah ejaan lama diubah ke ejaan baru: `oe→u`, `tj→c`, `sj→sy`, `nj→ny`, `ch→kh`, `dj→j`, lalu (varian kedua) `j→y` | Soemantri / Sumantri; Hidajat / Hidayat; Moehammad Hidajat / Muhammad Hidayat | Pembetulan |
| 4 | `singkatan` | Jumlah kata sama, dan setiap kata yang beda adalah singkatan 1–3 huruf dari kata lawannya, atau singkatan lazim Muhammad (M, Moh, Moch, Muh, Much, Mhd, Muhd, Mohd) dari salah satu ejaan Muhammad | M. Rizki / Muhammad Rizki; Moh. Rizki / Muhammad Rizki | Pembetulan |
| 5 | `huruf` | Jarak Levenshtein (tanpa spasi) ≤ 2 dan selisih jumlah kata ≤ 1 | Nur Hidayat / Nur Hidayah | Pembetulan |
| 6 | `kata` | Semua kata dari nama yang lebih pendek muncul berurutan di nama yang lebih panjang | Dewi Lestari / Dewi Ayu Lestari | Warga memilih |
| 7 | `huruf` | Jarak / panjang terpanjang ≤ 25% (nama panjang dengan 3+ salah ketik) | Mohamad Riski Pratama / Muhammad Rizki Pratama (jarak 3) | Pembetulan |
| 8 | `beda-jauh` | Selain di atas | Siti Rahmawati / Nur Hidayah | Konfirmasi pemilik |

Catatan: aturan `ejaan` varian `j→y` bisa menyamakan dua nama modern yang memang berbeda (misalnya "Joko" dan "Yoko"). Risiko ini diterima karena hasilnya tetap jalur pembetulan yang akan diperiksa petugas.

## 4. Keputusan warga

| Kondisi | Pertanyaan | Pilihan → jalur |
| --- | --- | --- |
| Ada `beda-jauh` | Apakah ini dokumen milikmu? | **Ya** → dibetulkan di instansi penerbit dokumen itu. **Bukan** → dokumen dikeluarkan dari perbandingan |
| Ada `kata` | Nama mana yang ingin kamu pakai? | **Ikuti acuan** → pembetulan dokumen lain. **Ubah acuan** → perubahan nama (Pengadilan Negeri) |

## 5. Jalur dan urutan kantor

**Pembetulan** (semua selisih bersifat redaksional, atau warga memilih mengikuti acuan):

1. **Dukcapil**, bila Akta, KK, atau KTP-el berbeda. Satu kunjungan; urutan di dalamnya Akta → KK → KTP-el, karena KTP-el dicetak dari data KK.
2. **Sekolah asal / Sudin Pendidikan**, bila Ijazah berbeda: Surat Keterangan Kesalahan Penulisan Ijazah. Ijazah yang sudah terbit tidak dicoret atau diganti.
3. **BPJS Kesehatan**, bila data peserta berbeda: penyesuaian nama dengan NIK.

**Perubahan nama** (warga memilih mengubah nama acuan):

1. **Pengadilan Negeri**: permohonan penetapan ganti nama.
2. **Dukcapil**: pencatatan perubahan nama pada Akta, lalu KK dan KTP-el. Wajib dilaporkan paling lambat 30 hari sejak salinan penetapan diterima (UU 23/2006 Pasal 52).
3. **Sekolah / Sudin Pendidikan**, bila ada Ijazah.
4. **BPJS Kesehatan**, bila ada data BPJS.

**Rute hemat MPP**: bila rute memuat Dukcapil dan BPJS, warga dapat menggabungkannya menjadi satu kunjungan di Mal Pelayanan Publik yang memiliki kedua loket. Langkah Pengadilan Negeri tetap di depan.

## 6. Validasi format nama (Permendagri 73/2022)

Dijalankan pada nama acuan (atau nama yang dipilih warga):

| Cek | Aturan |
| --- | --- |
| Jumlah kata | Paling sedikit 2 kata |
| Panjang | Paling banyak 60 huruf termasuk spasi |
| Singkatan | Tidak ada kata 1–2 huruf yang diakhiri titik |
| Tanda baca | Tidak ada angka atau tanda baca `. , ! ? ; : ( ) " / \` |

Aturan ini berlaku untuk pencatatan nama baru. Dokumen lama yang tidak memenuhinya tetap sah, dan layar menyatakannya.

## 7. Kasus uji (semua lulus)

| Masukan | Harapan |
| --- | --- |
| 12 pasangan nama di tabel jenis selisih | Jenis sesuai tabel |
| Skenario A (KTP tanpa spasi, Ijazah salah huruf) | Pembetulan; Dukcapil → Sekolah; 2 dari 4 cocok |
| Skenario B tanpa pilihan | `needs = pilih-nama`, tanpa langkah |
| Skenario B, ubah acuan | Perubahan; PN → Dukcapil → Sekolah → BPJS |
| Skenario B, ikuti acuan | Pembetulan; Sekolah → BPJS |
| BPJS atas nama orang lain | `needs = konfirmasi-pemilik`; setelah "Ya" → BPJS |
| Semua sama | `selaras` |
| KK dan KTP salah | Satu langkah Dukcapil, urutan KK → KTP |
| Ejaan lama di Ijazah | Hanya Sekolah |
| Penjajaran NURHIDAYAH vs NUR HIDAYAH | Tepat satu sel `gap` berisi spasi |
| Format "Hidayah", "M. Rizki", 63 huruf | Gagal kata / singkatan / panjang |

## 8. Saat porting ke stack produksi

- Pindahkan `rules.js` apa adanya ke modul TypeScript murni (tanpa DOM), pertahankan nama fungsi `classify`, `align`, `diagnose`, `validateFormat`.
- Bawa seluruh kasus uji ke Vitest/Jest. Setiap aturan baru wajib membawa kasus ujinya sendiri.
- Aturan berbasis regulasi disimpan bersama rujukan pasalnya di komentar.
