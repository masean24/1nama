# Upgrade UI/UX: Figma v1 → prototipe v2

- **v1 (sebelum):** file Figma "Satu Nama (Copy)", "Desain v1 · 30 Nov 2026". Isinya Foundations, Components, dan 9 layar, masing-masing desktop 1280 dan mobile 390, terang dan gelap. Tangkapan layar ada di [`figma-v1/`](figma-v1/).
- **v2 (sesudah):** prototipe kode yang bisa dijalankan di [`../prototype/`](../prototype/), plus halaman `v2 · …` di file Figma yang sama (desktop 1440; halaman v1 tidak disentuh). Rinciannya ada di [README desain](README.md#v2-di-figma).
- **Metode:** dua skill desain. *ui-ux-pro-max* (sistem desain berbasis data: gaya "Accessible & Ethical", font Atkinson Hyperlegible) dan *design-taste-frontend* (arah seni diundi dari pustaka 247 situs terkurasi, aturan anti-"tampilan template", inspeksi otomatis di 3 lebar layar).

## Ringkasan penilaian v1

v1 sudah kuat di isi. Alur lengkap, mesin aturan dipikirkan, peringatan pungli, laporan tanpa teks bebas, tenggat CPNS, mode gelap, dan banner "bukan situs resmi" di setiap layar. Kelemahannya ada di **rupa**. v1 mengikuti Singapore Government Design System (SGDS) hampir apa adanya, sehingga tampak seperti template pemerintah generik, bukan produk yang punya ide sendiri.

| Temuan di v1 | Dampak | Keputusan v2 |
| --- | --- | --- |
| Gaya SGDS: navy/slate, kartu bertint, radius lembut, pil di mana-mana | Terlihat seperti template; juri sulit mengingatnya | Beranda dibangun dari tipografi; alat memakai gaya *achromatic ledger* (chrome tanpa warna) |
| Kuning dipakai untuk tombol, sorotan, dan kotak info sekaligus | Kuning kehilangan makna | Kuning hanya untuk **huruf yang berbeda** (dan aksi utama beranda) |
| Nama di semua tempat memakai JetBrains Mono | Kesan "kode", kurang ramah warga | Atkinson Hyperlegible Next untuk semua teks; Atkinson Mono hanya di sel huruf |
| Inter sebagai font utama | Tidak punya alasan khusus | Atkinson Hyperlegible: dibuat agar huruf mirip tidak tertukar, sesuai inti produk |
| Beranda: headline kecil di atas ilustrasi kerumunan | Headline kalah oleh ilustrasi | Hero menjadi kata raksasa "Hidayat" dengan *t* berstabilo; **ilustrasi kerumunan dipertahankan** sebagai pita penuh tepat di bawah hero, dengan lima nama dokumen di bawahnya |
| Tiga kartu foto berukuran sama (gedung, dokumen, orang dengan ponsel) | Deretan kartu identik | **Foto-foto manusia v1 dipertahankan**, ditempatkan di seksi yang relevan dengan keterangan "Ilustrasi"; ditambah foto nyata berlisensi CC (ijazah 1942, halte Walikota Jaktim, Bundaran HI) dan peta rute dari ubin OpenStreetMap |
| Beranda v2 pertama terasa "hanya teks" (masukan tim, 2 Des 2026) | Arah tipografi tanpa potongan antarmuka | Hero mendapat **tumpukan lima dokumen** dengan huruf berbeda berstabilo; tiga seksi mendapat potongan antarmuka produk yang bisa disentuh (surat, ponsel lapor, peta rute) |
| Beranda punya varian terang dan gelap | v2 awal hanya gelap | v2 kini punya **mode terang dan gelap** dengan sakelar, mengikuti preferensi sistem; di Figma keduanya satu desain dengan dua mode variabel |
| Label kecil di atas judul (*eyebrow*), pil "Acuan/Cocok/Spasi" di banyak tempat | Ramai, semua tampak penting | Satu pil per baris, tanpa *eyebrow* |
| Bayangan pada kartu diam | Kesan template | Border 1px atau satu langkah warna; bayangan hanya untuk pin peta yang melayang |

## Yang dipertahankan dari v1

- Alur dan isi layar: Cek → Diagnosis → Rute & peta → Berkas → Lapor.
- Komparator huruf dengan stabilo kuning (sekarang menjadi elemen khas utama).
- Wilayah demo Jakarta Timur + Jakarta Selatan dan angka indeks Sudin Dukcapil Jaktim (24 laporan, 4,0 hari, 92%), kini **dihitung** dari baris data.
- Form lapor **tanpa teks bebas**: jumlah dalam kisaran, kronologi dibuat otomatis, satu laporan per kantor per hari.
- Field keperluan + tenggat, dan baris "Tenggat CPNS … perkiraan selesai … Keburu" di rute.
- Peringatan "Layanan ini gratis. Jika diminta bayar, jangan bayar dan laporkan."
- Rute hemat lewat MPP.
- Pernyataan "Prototipe Techcomfest 2027 · bukan situs resmi pemerintah" (kini di sidebar alat dan footer beranda).

## Perubahan per layar

### 01 · Beranda

| v1 | v2 |
| --- | --- |
| Headline kecil "Satu huruf beda. Kami tunjukkan jalannya." di kiri, ilustrasi kerumunan, dua tombol | `h1` "Cek beda nama di KTP, KK, Akta, Ijazah, BPJS." + satu kalimat + satu tombol; kata raksasa **Hidayat** dengan *t* berstabilo menempati separuh bawah layar. Sakelar mode terang/gelap di kanan atas |
| (ilustrasi kerumunan di hero) | Seksi **"Satu huruf bisa menahan siapa saja."**: kerumunan warga v1 sebagai pita penuh (selalu di atas latar terang), lalu Akta, KK, KTP-el, Ijazah, BPJS |
| "Lima dokumen. Satu nama yang sama." dengan tabel huruf | Seksi **"Satu huruf, dua orang."**: *Hidayah* vs *Hidayat* raksasa berdampingan |
| (tidak ada) | **"Coba dua nama."**: komparator langsung di beranda memakai mesin aturan yang sama; tidak ada data yang dikirim |
| (tidak ada) | **"Suratnya ikut jadi."** (simulasi penyuratan): kertas surat permohonan yang dibangun dari dua nama di atas (pembetulan ke Dukcapil, atau penetapan ke PN bila beda kata) + checklist lampiran yang bisa dicentang dan langsung mengisi daftar lampiran surat |
| (tidak ada) | **"Pungli, dilaporkan tanpa nama."**: layar ponsel dengan pilihan yang bisa diketuk (jenis, layanan, kisaran uang) dan draf SP4N-LAPOR! yang tersusun langsung |
| (tidak ada) | **"Ejaan pun bisa beda."**: ijazah asli tahun 1942 dari Batavia bertuliskan *Soemantri* sebagai bukti nyata beda ejaan |
| Pita kuning "Rp 0" | **Struk biaya**: kertas bergerigi berisi rincian Rp 0 (pembetulan KK, cetak KTP-el, akta, formulir, antrean, uang percepatan…) dengan total Rp 0 dan rujukan UU 24/2013 Pasal 79A |
| "Tiga jalan, satu tujuan" tiga kartu foto | **"Kantor yang benar, urutan yang benar."**: peta rute bernomor (ubin OSM, garis biru yang tergambar saat digulir, pin 1 berdenyut, kartu kantor Rp 0 / janji 1–3 hari / versi warga 4,0 hari) + foto antrean v1 dan foto halte |
| (tidak ada) | **"Tiga cara mengurus nama."**: tabel teks Satu Nama vs tanya di loket vs lewat calo |
| FAQ dalam kartu | FAQ dengan judul lebar dan pertanyaan menjorok, `<details>` asli |
| "Periksa namamu sebelum terlambat" + input | **"Namamu sudah sama semua?"**: dua pilihan (Cek namaku / Lapor pengalaman) |
| Footer daftar tautan + wordmark | Footer terang dengan empat kolom (termasuk sumber resmi dan kredit foto) dan wordmark selebar layar |

### 02 · Data & dokumen → `#cek`

- Komparator huruf pindah ke panel kanan yang berjalan **langsung** saat mengetik (v1: setelah menekan "Periksa nama").
- Kolom kosong = dokumen tidak dimiliki (v1: tombol "+ Tambah").
- Tombol "Isi contoh" untuk tiga skenario juri.
- Ditunda: OCR "Pindai" (Tesseract.js di perangkat) dan centang "Diterbitkan di luar Jakarta". Lihat *Belum dibangun*.

### 03 · Diagnosis → `#diagnosis`

- Judul layar = temuan ("2 dokumen perlu dibetulkan, tanpa sidang."), bukan label.
- Dokumen yang sudah cocok diringkas dalam satu baris.
- Panel keputusan "Nama mana yang ingin kamu pakai?" tetap terlihat setelah dijawab, sehingga pilihan bisa diganti.
- "Langkah berikutnya" menampilkan jumlah kantor, tarif, dan perkiraan hari kerja yang dijumlah dari janji layanan.

### 04 · Rute & peta → `#rute`

- Peta abu-abu (ubin OSM *grayscale*) agar satu-satunya warna adalah rute biru dan pin.
- Peta setinggi kolom kanan di desktop; di ponsel peta di atas, daftar di bawah.
- Indeks warga memakai bar dengan **tanda janji resmi** sehingga "4,0 hari vs janji 1–3 hari" terbaca tanpa teks.

### 05 · Berkas & surat → `#berkas` (06 · Pantau progres digabung ke sini)

- Checklist per langkah dan progres "x dari y berkas siap" dengan bar rasio sebenarnya.
- Draf surat dibangun dari diagnosis: tertulis "NURHIDAYAH", seharusnya "NUR HIDAYAH", lengkap dengan daftar lampiran dan tanggal.

### 07 · Lapor → `#lapor`

- v1 memakai bottom sheet empat langkah; v2 memakai satu formulir dengan indeks kantor dan draf SP4N-LAPOR! langsung di sebelahnya, jadi efek laporan terlihat seketika.
- Isi tetap terstruktur seperti v1 (jenis, layanan, kisaran jumlah, bulan, lama proses), tanpa teks bebas.

## Layar yang belum dibangun

| Layar v1 | Rencana |
| --- | --- |
| 08 · Peta transparansi | Peta semua kantor di domisili; pin berlabel rata-rata hari dan persentase tidak diminta bayar; daftar di samping diurutkan dari yang paling lama, memakai komponen kartu kantor dan bar indeks yang sudah ada |
| 09 · Tentang & sumber | Isinya sudah ada di footer beranda dan [`../docs/08-referensi.md`](../docs/08-referensi.md); jadikan satu halaman statis |
| OCR "Pindai" | Tesseract.js bahasa `ind` di Web Worker, hasil tetap harus dicocokkan manual huruf per huruf (v1 sudah punya pesan "Hasil pindai bisa keliru") |
| "Diterbitkan di luar Jakarta" | Menambah langkah "Dukcapil daerah penerbit" pada mesin aturan |

## Hasil pemeriksaan

Diukur dengan `inspect.mjs` (taste-skill) di 1440, 768, dan 390 px pada versi akhir:

| Halaman | FAIL | WARN | Catatan WARN |
| --- | --- | --- | --- |
| Beranda | 0 | 2 | Tidak ada video: tidak ditemukan klip berlisensi terbuka yang relevan (hasil pencarian: kecelakaan, demo, olahraga). Satu jeda kosong yang disengaja di seksi ajakan |
| `#cek` | 0 | 1 | Panel komparator lebih pendek dari formulir; kakinya berisi ringkasan + tombol (yang memang boleh di kaki kartu) |
| `#diagnosis` | 0 | 1 | Tinggi dua kolom berbeda; tingginya berubah menurut skenario |
| `#rute` | 0 | 0 | |
| `#berkas` | 0 | 0 | |
| `#lapor` | 0 | 0 | |

Mesin aturan: semua uji lulus (`node prototype/js/rules.test.mjs`). Tiga skenario demo dijalankan otomatis di browser dan hasilnya sesuai naskah [`../docs/06-skenario-demo-juri.md`](../docs/06-skenario-demo-juri.md). Konsol tanpa galat.

## Arah yang diundi (untuk jejak keputusan)

- Beranda: *Type and nothing else*, seed 775123895. Hero "One word, cropped". Penyesuaian: (1) aksen giok diganti kuning stabilo (warna subjek); (2) di ponsel, kata hero tetap horizontal, bukan vertikal, agar `h1` cukup lebar untuk dua baris; (3) baris tangga di "cara kerja" bergeser satu kolom per langkah, bukan dua, agar kalimat muat di desktop.
- Alat: *Achromatic ledger*, seed 1546107364, shell *open plane*. Penyesuaian: font Geist diganti Atkinson Hyperlegible (keputusan isi, lihat [DESIGN-SYSTEM](DESIGN-SYSTEM.md#2-tipografi)); "wajah" produk = latar abu-hijau `#f2f3f1` + stabilo pada huruf + biru pada rute.
