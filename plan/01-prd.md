# 01 · PRD website Satu Nama

| | |
| --- | --- |
| Produk | Satu Nama: cek beda nama di KTP-el, KK, Akta, Ijazah, BPJS, lalu tunjukkan jalurnya |
| Lomba | Techcomfest 2027, kategori Web Application, Sub-Tema 1 Smart Governance & Public Service (SDG 16) |
| Versi dokumen | 1.0, 2 Des 2026 |
| Desain acuan | Figma `Satu Nama (Copy)` key `5kuTiCuo1HG480PyeLBsvw`, Beranda versi A dan halaman 02–09 |
| Dokumen asal | [docs/01](../docs/01-product-brief.md), [docs/02](../docs/02-user-flow.md), [docs/03](../docs/03-rule-engine.md), konsep awal tim |

## 1. Masalah

Banyak warga tertahan saat mendaftar kerja, CPNS, kuliah, atau layanan BPJS karena nama di KTP-el, KK, Akta Kelahiran, dan Ijazah ditulis berbeda. Yang paling menyulitkan bukan salah tulisnya, tetapi tidak adanya panduan ringkas tentang:

1. apakah kasusnya cukup **pembetulan** (salah tulis, tanpa sidang) atau **perubahan nama** (perlu penetapan Pengadilan Negeri);
2. **urutan** kantor yang harus didatangi;
3. **berkas** per loket dan **tarif resmi**.

Ketidaktahuan ini membuka celah percaloan dan pungutan liar.

## 2. Tujuan

| Tujuan | Ukuran |
| --- | --- |
| Warga tahu jalur dan urutan kantor sebelum berangkat | Skenario A selesai dari beranda sampai draf surat dalam < 2 menit oleh orang yang baru pertama kali membuka |
| Tarif resmi dan waktu proses terlihat di setiap kantor | 100% kantor di peta menampilkan tarif, waktu proses resmi, sumber, dan tanggal cek |
| Warga bisa melaporkan pungli atau keterlambatan tanpa identitas | Laporan terkirim dalam ≤ 3 langkah; tidak ada satu pun kolom teks bebas |
| Juri melihat dampak SDG 16 dengan jelas | Tiga skenario demo ([docs/06](../docs/06-skenario-demo-juri.md)) berjalan tanpa galat di desktop dan ponsel |
| Privasi terjaga | Nol permintaan jaringan yang memuat nama warga (diuji otomatis, lihat [07](07-roadmap-dan-dod.md)) |

## 3. Pengguna

| Pengguna | Situasi | Kebutuhan utama |
| --- | --- | --- |
| Pencari kerja, calon CPNS, calon mahasiswa (18–30) | Berkas ditolak karena nama di ijazah beda dengan KTP; punya tenggat | Urutan kantor, cek apakah keburu tenggat |
| Orang tua (30–55) | Mengurus dokumen anak atau dirinya; akta berejaan lama | Bahasa sederhana, tarif jelas, tidak ditipu calo |
| Peserta BPJS | Klaim tertahan karena nama tidak cocok dengan NIK | Langkah penyesuaian data |
| Warga yang sudah ke kantor | Diminta bayar atau prosesnya lama | Lapor tanpa nama, draf siap salin ke SP4N-LAPOR! |
| Juri Techcomfest | Menilai dampak dan kualitas web app | Demo jelas, data dapat ditelusuri |

Perangkat utama: ponsel (di jalan atau di antrean). Laptop untuk mencetak surat.

## 4. Lingkup

### Di dalam lingkup (MVP lomba)

Prioritas: **P0** wajib untuk demo; **P1** sangat disarankan; **P2** bila waktu cukup.

| ID | Fitur | Prioritas | Layar Figma |
| --- | --- | --- | --- |
| F1 | Beranda (hero kerumunan, Meja Huruf, pita tarif Rp 0, tiga jalan, CTA) | P0 | 01 · Beranda versi A |
| F2 | Input nama per dokumen + domisili + keperluan + tenggat + persetujuan | P0 | 02 · Data & Dokumen |
| F3 | Komparator huruf demi huruf dan diagnosis jalur | P0 | 03 · Diagnosis |
| F4 | Rute bernomor di peta + kartu kantor + Rute Hemat MPP + cek tenggat | P0 | 04 · Rute & Peta |
| F5 | Checklist berkas + draf surat permohonan + draf SPTJM | P0 | 05 · Berkas & Surat |
| F6 | Lapor anonim terstruktur + indeks warga + draf SP4N-LAPOR! | P0 | 07 · Lapor |
| F7 | Peta Transparansi (semua kantor dengan indeks) | P1 | 08 · Peta Transparansi |
| F8 | Pantau progres (status per langkah bertanggal, tandai selesai) | P1 | 06 · Pantau Progres |
| F9 | Tentang & Sumber | P0 | 09 · Tentang & Sumber |
| F10 | Petunjuk "Di mana letak nama di dokumen ini?" | P1 | 02 · Letak nama |
| F11 | Pindai dokumen (OCR di browser) | P2 | 02 · Pindai berjalan, Hasil pindai |
| F12 | Mode terang dan gelap | P0 | Semua frame Light/Dark |

### Di luar lingkup

- Pengajuan online ke instansi. Satu Nama memandu, tidak menggantikan layanan resmi.
- Verifikasi identitas, akun pengguna, login, unggah dokumen ke server.
- Nasihat hukum. Layar menyatakan "Bukan nasihat hukum".
- Mengirim laporan ke SP4N-LAPOR! atas nama warga. Satu Nama hanya menyiapkan draf yang disalin warga.
- Integrasi dengan sistem instansi. Status progres diisi warga sendiri.

## 5. Kebutuhan fungsional

Setiap kebutuhan punya ID agar bisa dirujuk di tiket, uji, dan commit.

### F1 · Beranda

- **F1.1** Header: logo "SN", navigasi (Beranda, Cara kerja, Peta Transparansi, Lapor, Tentang; label disatukan menurut [08](08-keputusan.md) K-09), sakelar tema, tombol "Periksa nama" ke `/cek`.
- **F1.2** Hero: judul "Satu huruf beda. / Kami tunjukkan jalannya." dengan stabilo, subjudul, CTA utama "Periksa nama" dan CTA kedua "Lihat cara kerja"; ilustrasi kerumunan Open Peeps dengan gelembung status, benang rute, amplop, lencana centang, dan pil "Acuan · Akta & KK".
- **F1.3** Marquee nama dokumen.
- **F1.4** "Lima dokumen. Satu nama yang sama." dengan tumpukan dokumen dan **Meja Huruf** (sel huruf, sel spasi hilang bergaris putus, sel huruf beda bersorot).
- **F1.5** Pita tarif: odometer "Rp 0", sumber UU 24/2013 Pasal 79A, kartu "Diminta bayar di loket?" dengan tombol "Laporkan pungli", struk rincian biaya Rp 0, fakta "0 foto dokumen dikirim ke server" dan "5 dokumen dibandingkan".
- **F1.6** "Tiga jalan, satu tujuan.": tiga kartu foto Dukcapil, Sekolah, Lapor, dengan keterangan "Ilustrasi" ([08](08-keputusan.md) K-08).
- **F1.7** CTA akhir dengan kolom nama contoh; menekan "Periksa" membuka `/cek` dengan nama itu terisi di kolom acuan. Nama dikirim lewat state klien, **tidak** lewat query string.
- **F1.8** Footer: tentang, privasi, kolom tautan (Layanan, Panduan, Sumber resmi, Proyek), baris status "Persyaratan dan tarif dicek …" yang tanggalnya diambil dari API meta, hak cipta, "Kembali ke atas", kredit foto dan OSM, pernyataan "Prototipe Techcomfest 2027 · bukan situs resmi pemerintah".

### F2 · Data & Dokumen (`/cek`)

- **F2.1** Lima kartu dokumen: Akta Kelahiran (acuan), Kartu Keluarga (acuan), KTP-el, Ijazah (opsional), BPJS Kesehatan (opsional, lewat "+ BPJS Kesehatan"). "+ Tambah Ijazah lain" menambah satu kartu ijazah kedua (maks. 2 ijazah).
- **F2.2** Kolom nama memakai huruf monospace dan menyimpan isian persis (spasi dan titik dipertahankan di tampilan).
- **F2.3** Domisili: pilihan kota dari API `/v1/wilayah`. "Pakai lokasi saya" memakai Geolocation API browser dan memilih kota terdekat **di browser**; koordinat tidak dikirim ke server.
- **F2.4** Keperluan (opsional): CPNS, Kuliah, Kerja, BPJS, Lainnya. Tenggat (opsional): tanggal; layar menampilkan "12 Desember 2026 · 12 hari lagi".
- **F2.5** Kotak persetujuan wajib dicentang sebelum diagnosis: "Saya setuju nama saya diproses di perangkat ini. Tidak ada data yang dikirim ke server."
- **F2.6** Boolean "Diterbitkan di luar Jakarta" pada Akta dan Ijazah. Bila dicentang, diagnosis dan rute menambah catatan bahwa dokumen itu dibetulkan di Dukcapil atau sekolah di kota penerbit, dan kantor itu tidak dipetakan. Jalur tidak berubah ([08](08-keputusan.md) K-07).
- **F2.7** Tombol "Periksa nama" aktif bila minimal dua dokumen terisi dan persetujuan dicentang. Bila belum: pesan dalam teks, bukan hanya warna.
- **F2.8** Parameter `?contoh=a|b|c` mengisi skenario demo dan mencentang persetujuan.
- **F2.9** (F10) Panel "Letak nama": pilih dokumen, tampil gambar dokumen sederhana dengan baris nama bersorot dan keterangan, misalnya "Baris 'Nama', tepat di bawah NIK."
- **F2.10** (F11) "Pindai": kamera atau berkas gambar → OCR di Web Worker → hasil masuk ke kolom dengan state peringatan "Hasil pindai bisa keliru. Cocokkan huruf per huruf." Gambar dibuang setelah dibaca. Galat: "Foto kurang jelas. Coba lagi dengan cahaya terang, atau ketik saja."

### F3 · Diagnosis (`/cek/diagnosis`)

- **F3.1** Judul adalah temuan utama, misalnya "Ada 2 dokumen yang perlu dibetulkan. Semua bisa diurus tanpa sidang."
- **F3.2** Komparator: baris per dokumen (dokumen yang sama digabung, misalnya "Akta · KK"), sorotan per karakter tipe Wrong, Missing (␣), Added. Legenda "␣ = spasi · huruf beda · tambahan".
- **F3.3** Penjelasan per dokumen yang berbeda, kantor tujuan, dan tautan "Dasar aturan".
- **F3.4** Skor keselarasan "2 dari 4 cocok": jumlah dokumen yang sama persis dengan acuan dibagi jumlah dokumen yang diisi.
- **F3.5** Cek aturan nama Permendagri 73/2022: minimal 2 kata, maks. 60 karakter, tanpa singkatan, tanpa angka/tanda baca; catatan bahwa aturan berlaku untuk pencatatan baru.
- **F3.6** Ringkasan langkah: jumlah kantor, rentang hari kerja, tarif.
- **F3.7** State **pilih nama** (beda kata): "Nama mana yang ingin kamu pakai?" dengan opsi "Ikuti Akta & KK" (pembetulan) dan "Ubah nama di Akta & KK" (perubahan via PN), catatan "Bukan nasihat hukum".
- **F3.8** State **berbeda jauh**: "Apakah ini benar dokumen milikmu?" dengan tombol Ya dan Bukan.
- **F3.9** State **semua cocok**: "100%" dan "Nama di semua dokumenmu sudah sama. Tidak ada yang perlu diurus."
- **F3.10** State **guardrail Akta ≠ KK**: bila Akta dan KK sama-sama diisi dan berbeda, judul "Bereskan acuan dulu, baru dokumen lain.", langkah 1 Dukcapil menyelaraskan KK dengan Akta, plus panel "Jika perbedaannya bukan salah tulis" dengan tautan kontak Posbakum & LBH. Ini aturan baru yang belum ada di `rules.js`; spesifikasinya di [03 §7](03-arsitektur-frontend.md#7-mesin-aturan).

### F4 · Rute & Peta (`/cek/rute`)

- **F4.1** Peta Leaflet + ubin OpenStreetMap, pin bernomor sesuai urutan, garis urutan kunjungan, pin MPP, pin lokasi saya (bila diizinkan), tombol zoom, atribusi OSM selalu terlihat.
- **F4.2** Daftar langkah (Step Card): nama kantor, tugas, status "Bisa dimulai" atau "Menunggu langkah n", waktu proses, tarif. Catatan alasan urutan.
- **F4.3** Cek tenggat: "Tenggat CPNS 12 Des · perkiraan selesai 9 Des" dengan chip Keburu, Tidak keburu, atau Sudah lewat. Perkiraan = hari ini + jumlah batas atas waktu proses resmi tiap langkah, dihitung dalam hari kerja Senin–Jumat. Tidak ditampilkan untuk jalur pengadilan; gantinya callout "Cek tenggat tidak ditampilkan untuk jalur pengadilan…".
- **F4.4** Rute Hemat 1 Lokasi: sakelar yang muncul bila rute memuat Dukcapil dan BPJS dan kota punya MPP dengan kedua loket; menggabungkan keduanya menjadi satu langkah MPP.
- **F4.5** Kartu kantor (panel samping di desktop, bottom sheet di ponsel): alamat, status buka sekarang, jam, layanan daring, tarif resmi, waktu proses resmi, peringatan anti-pungli bila gratis, indeks versi warga (rata-rata hari vs resmi, persen tidak diminta bayar, jumlah laporan, chip "Data simulasi" bila datanya contoh), "Buka di Google Maps", "Lapor pengalamanmu", Source Note.
- **F4.6** Peta gagal dimuat atau offline: pesan pengganti, daftar langkah tetap berfungsi.
- **F4.7** Skenario B (jalur pengadilan): "Kemungkinan rute: 3 langkah", chip "Lewat sidang", biaya "Biaya panjar perkara", waktu "Bervariasi".

### F5 · Berkas & Surat (`/cek/berkas`)

- **F5.1** Tab per langkah ("1. Dukcapil", "2. Sekolah").
- **F5.2** Checklist dari API `/v1/berkas`, dengan keterangan per butir; progres "2 / 5 siap"; centangan tersimpan di perangkat ("Centangan tersimpan di HP ini saja.").
- **F5.3** Draf surat permohonan per kantor, bagian yang terisi otomatis berwarna ("Bagian berwarna terisi otomatis dari hasil diagnosis."). Isi: tempat dan tanggal, tujuan, perihal, identitas dengan NIK/alamat dibiarkan titik-titik, nama tertulis vs seharusnya, lampiran, tanda tangan.
- **F5.4** Draf SPTJM kebenaran data (pratinjau, tutup).
- **F5.5** Aksi: salin, cetak (stylesheet cetak khusus), "Mulai pantau progres".

### F6 · Lapor (`/lapor`)

- **F6.1** Langkah 1 "Apa yang terjadi?": Diminta bayar / pungli, Lebih lama dari janji, Layanan baik. Kantor sudah terpilih bila datang dari kartu kantor; bila tidak, pilih kantor.
- **F6.2** Langkah 2 Detail: layanan yang diurus (pilihan), kisaran yang diminta (hanya untuk pungli: < Rp 50 rb, Rp 50–150 rb, Rp 150–500 rb, > Rp 500 rb), lama proses dalam hari (untuk lambat dan baik), bulan kunjungan. Catatan "Tidak ada kolom nama petugas atau cerita bebas…".
- **F6.3** Langkah 3 "Periksa sebelum kirim" lalu kirim ke `POST /v1/laporan`.
- **F6.4** Terkirim: indeks terbaru dari respons API ("92% → 88% dari 25 laporan"), draf SP4N-LAPOR! yang disusun di browser, "Salin draf", "Buka lapor.go.id", catatan "Satu Nama tidak mengirim laporan ke SP4N-LAPOR!. Kamu yang menempelkan draf ini."
- **F6.5** Batas harian: satu laporan per kantor per hari per perangkat (dicek di klien) dan per jaringan (dicek server). Pesan: "Kamu sudah melapor untuk kantor ini hari ini. Terima kasih! Kamu bisa melapor lagi besok."
- **F6.6** Desktop: Lapor tampil sebagai modal di atas Rute & Peta. Ponsel: halaman penuh bertahap.
- **F6.7** Anti-spam: token Cloudflare Turnstile dikirim bersama laporan (lihat [08](08-keputusan.md) K-05).

### F7 · Peta Transparansi (`/peta`)

- **F7.1** Peta seluruh kantor di lima kota administrasi DKI Jakarta ([08](08-keputusan.md) K-11), pin titik berwarna indeks: hijau "Sesuai janji · ≥ 90% bebas pungli", kuning "Perlu perhatian", abu "Belum cukup laporan".
- **F7.2** Legenda dan tautan "Cara hitung di Tentang & Sumber".
- **F7.3** Kartu ringkas saat pin dipilih: nama, layanan, persen bebas pungli, jumlah laporan, "Lihat detail".
- **F7.4** Ponsel: tab Peta dan Daftar; daftar dikelompokkan per kota, bisa diurutkan ("Urutkan: indeks terbaik").

### F8 · Pantau Progres (`/progres`)

- **F8.1** Dimulai hanya bila warga menekan "Mulai pantau progres" (persetujuan eksplisit untuk menyimpan di perangkat).
- **F8.2** Per langkah: status Belum, Disiapkan, Diserahkan, Diproses, Selesai, masing-masing bertanggal; riwayat tersimpan di perangkat.
- **F8.3** "Tandai selesai": warga mengetik nama di dokumen barunya, dibandingkan lagi dengan acuan; skor keselarasan naik ("3 → 4 dari 4 cocok").
- **F8.4** Ajakan lapor setelah langkah selesai: "Bagaimana pengalamanmu di Sudin Dukcapil Jaktim?"
- **F8.5** "Hapus semua data saya" menghapus seluruh penyimpanan lokal Satu Nama setelah konfirmasi.
- **F8.6** Catatan "Status ini kamu isi sendiri. Satu Nama tidak terhubung ke sistem instansi mana pun."

### F9 · Tentang & Sumber (`/tentang`)

- **F9.1** Cara skor keselarasan dihitung, cara indeks warga dihitung (ambang diambil dari API meta), data simulasi, privasi, bukan nasihat hukum.
- **F9.2** Daftar regulasi dan sumber resmi dari [docs/08](../docs/08-referensi.md).
- **F9.3** Kredit foto, ilustrasi (Open Peeps CC0), font, dan peta.

### F12 · Tema

- **F12.1** Default mengikuti `prefers-color-scheme`. Pilihan manual disimpan di `localStorage` dan berlaku di semua halaman. Tidak ada kedip tema salah saat muat (skrip tema di `<head>` sebelum render).
- **F12.2** Sakelar memakai `aria-pressed` pada opsi aktif. Versi compact di header ponsel.

## 6. Kebutuhan nonfungsional

| ID | Kategori | Kebutuhan |
| --- | --- | --- |
| N1 | Privasi | Nama, foto dokumen, NIK, nomor KK, alamat tidak pernah dikirim ke server mana pun, termasuk analitik dan pelaporan galat. Nama hanya di memori dan `sessionStorage`; progres (opt-in) di `localStorage`. Tidak ada nama di URL |
| N2 | Privasi | Tidak ada analitik pihak ketiga yang merekam isian atau sesi. Bila analitik dipakai, hanya hitungan kunjungan halaman tanpa cookie |
| N3 | Aksesibilitas | WCAG 2.2 AA: kontras ≥ 4.5:1 teks biasa, fokus terlihat, "Lewati ke konten", satu `h1` per halaman, target sentuh ≥ 44 px, label di atas setiap kolom, galat dalam teks, warna chip selalu disertai teks |
| N4 | Aksesibilitas | Sel huruf komparator: pembaca layar membaca nama utuh dan ringkasan selisih, bukan huruf per huruf |
| N5 | Gerak | `prefers-reduced-motion: reduce` mematikan animasi hero, marquee, odometer, dan transisi; konten akhir langsung tampil |
| N6 | Kinerja | Di ponsel kelas menengah (Lighthouse mobile): LCP ≤ 2,5 s, CLS ≤ 0,1, INP ≤ 200 ms untuk `/` dan `/cek`. JS awal `/cek` ≤ 200 KB gzip; Leaflet dan OCR dimuat terpisah |
| N7 | Responsif | Diuji di 390, 768, 1280, 1440 px. Desain acuan 390 dan 1280 |
| N8 | Ketahanan | API mati: alur Cek → Diagnosis → Berkas tetap jalan dengan data cadangan statis; indeks disembunyikan dengan pesan; Lapor menampilkan galat dan draf SP4N tetap bisa disalin |
| N9 | Keamanan | Semua teks dari pengguna dirender sebagai teks (tanpa `dangerouslySetInnerHTML`). CSP ketat. Tidak ada rahasia di bundle klien kecuali kunci publik (Turnstile site key) |
| N10 | Kejujuran data | Setiap data kurasi menampilkan sumber dan tanggal cek (Source Note). Data contoh berlabel "Data simulasi". Footer menyatakan bukan situs resmi pemerintah, tanpa logo instansi |
| N11 | Bahasa | Bahasa Indonesia sederhana. Istilah konsisten dengan glosarium di [03 §10](03-arsitektur-frontend.md#10-glosarium) |
| N12 | Peramban | Dua versi terakhir Chrome, Edge, Firefox, Safari; Chrome Android dan Safari iOS |

## 7. Kriteria terima tingkat produk

1. Skenario A, B, dan C di [docs/06](../docs/06-skenario-demo-juri.md) berjalan di `web/` dengan tautan `?contoh=` yang setara.
2. Uji privasi otomatis lulus: tidak ada permintaan jaringan berisi nama yang diketik selama skenario A, B, C (lihat [07](07-roadmap-dan-dod.md)).
3. Seluruh kasus uji mesin aturan dari `prototype/js/rules.test.mjs` lulus di port TypeScript, ditambah kasus guardrail Akta ≠ KK.
4. Pemeriksaan axe tanpa pelanggaran serius atau kritis di semua rute, terang dan gelap.
5. Semua layar Figma 01–09 versi A punya padanan di aplikasi, termasuk state kosong, galat, dan offline, di 390 dan 1280 px.

## 8. Risiko

| Risiko | Dampak | Mitigasi |
| --- | --- | --- |
| Data kantor belum terverifikasi | Juri atau warga menerima info keliru | Label "Data simulasi" dan Source Note; verifikasi mengikuti [docs/05](../docs/05-data-wilayah-demo.md) |
| Backend terlambat | Lapor dan indeks tidak bisa didemokan | Frontend memakai mock API dari `openapi.yaml`; kontrak dibekukan minggu 1 |
| Jaringan buruk saat penjurian | Peta dan API gagal | Data cadangan statis, ubin peta di cache, tangkapan layar cadangan |
| Lisensi foto dan ilustrasi | Masalah hak cipta | Audit lisensi sebelum publik ([05 §6](05-implementasi-desain.md#6-aset-dan-lisensi)) |
| Spam atau fitnah lewat laporan | Indeks tidak bisa dipercaya | Tanpa teks bebas, kisaran angka, batas harian, Turnstile, ambang minimal laporan |
