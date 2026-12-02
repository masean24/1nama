# **Platform Penyelarasan Nama Dokumen & Peta Instansi Publik**

Dokumen Konsep MVP — Techcomfest 2027 (Kategori Web Application) \| Sub-Tema 1: Smart Governance & Public Service (SDG 16\)

Proyek: Person \| Tim: Person \| Fokus SDG: SDG 16 — Peace, Justice, and Strong Institution

| s |
| :---- |

# **1\. Latar Belakang & Keselarasan dengan SDG 16**

Banyak warga terkendala saat mendaftar kerja, kuliah, maupun layanan BPJS akibat perbedaan penulisan nama pada KTP-el, Kartu Keluarga (KK), Akta Kelahiran, dan Ijazah. Kendala utama bukan hanya kesalahannya, melainkan ketiadaan panduan ringkas mengenai urutan instansi tujuan, dokumen acuan, dan persyaratan berkasnya.

Ketidaktahuan terhadap alur birokrasi ini menjadi celah utama praktik percaloan dan pungutan liar. Platform web ini mengubah prosedur yang rumit menjadi panduan terstruktur berbasis lokasi lengkap dengan pelaporan warga secara anonim, sehingga langsung menjawab fokus Sub-Tema 1 Techcomfest 2027\.

Poin Nilai Jual Utama untuk Juri SDG 16:

* **Efisiensi Layanan:** Memangkas waktu pencarian informasi dan mencegah warga salah urutan datang ke instansi.  
* **Transparansi & Bebas Korupsi:** Menampilkan tarif resmi negara (layanan Dukcapil Rp 0\) dan estimasi waktu proses secara terbuka.  
* **Akuntabilitas Publik:** Menghadirkan laporan anonim pungli/keterlambatan, indeks kinerja instansi di peta, dan jembatan eskalasi ke SP4N-LAPOR\!.

# **2\. Alur Pengguna (End-to-End User Flow)**

Pengalaman pengguna dirancang dalam empat tahap ringkas agar warga bisa langsung mendapatkan jalur penyelesaian, peta tujuan, hingga kanal pengawasan layanan:

1. **Input Dokumen:** Pengguna memasukkan data nama dari KTP, KK, Akta Kelahiran, Ijazah, dan BPJS (manual atau OCR lokal di browser).  
2. **Diagnosis Jalur:** Sistem mendeteksi selisih huruf dan menentukan jalur hukum/administrasi yang tepat (Dukcapil untuk kesalahan redaksional/typo atau Pengadilan Negeri untuk perubahan nama substantif).  
3. **Dynamic Roadmap & Peta Instansi:** Menampilkan urutan instansi tujuan beserta pin peta bernomor urut (1, 2, 3\) sesuai domisili dan skor transparansi layanan.  
4. **Berkas, Pantau & Lapor:** Pengguna mengunduh checklist syarat dan draf surat permohonan, mencatat progres tahap, serta melaporkan kendala pungli atau keterlambatan secara anonim (dengan draf siap salin ke SP4N-LAPOR\!).

# **3\. Spesifikasi Fitur Inti MVP**

| Fitur MVP | Fungsi Utama & Dasar Prosedur | Koneksi SDG 16 | Prioritas |
| :---- | :---- | :---- | :---- |
| Komparator & Diagnosis Selisih | Membandingkan nama antar-dokumen dan membedakan jalur [pembetulan nama redaksional](https://dukcapil.kemendagri.go.id/blog/read/pembetulan-nama-karena-kesalahan-redaksional-tak-perlu-sidang-pengadilan-begini-cara-mudah-mengurusnya) (langsung ke Dukcapil tanpa sidang) dengan [perubahan nama substantif](https://dukcapil.kemendagri.go.id/blog/read/ubah-nama-di-dokumen-kependudukan-proses-hukum-syarat-lengkap-dan-peran-dukcapil) (perlu Penetapan Pengadilan Negeri). | Efisiensi & kepastian prosedur hukum | Wajib (Core) |
| Dynamic Roadmap \+ Peta Instansi Real | Menyusun urutan instansi (misal Dukcapil → Sekolah/Disdik untuk [Surat Keterangan Kesalahan Penulisan Ijazah](https://ditsd.kemendikdasmen.go.id/upload/pages/pedoman-pengelolaan-ijazah_1765874243.pdf) berdasarkan [Klinik Hukumonline](https://www.hukumonline.com/klinik/a/cara-memperbaiki-penulisan-ijazah-lt5e2fbfb8f101c/) → BPJS) lengkap dengan pin peta bernomor urut sesuai domisili. | Efisiensi layanan & akses informasi publik | Wajib (Core & Nilai Jual) |
| Panel Transparansi Biaya & Validator Nama | Menampilkan tarif resmi (Dukcapil Rp 0), estimasi SLA, peringatan anti-pungli di tiap pin instansi, serta cek format nama sesuai [Permendagri Nomor 73 Tahun 2022](https://peraturan.bpk.go.id/Details/210274/permendagri-no-73-tahun-2022) (minimal 2 kata, maksimal 60 huruf, tanpa singkatan). | Transparansi & pencegahan pungli/calo | Wajib (Core) |
| Laporan Pungli/Lambat & Indeks Peta | Formulir laporan terstruktur dan anonim (kategori pungli, keterlambatan SLA, atau layanan baik) yang diagregasi menjadi skor layanan di pin peta, dilengkapi generator draf kronologi otomatis untuk eskalasi ke [SP4N-LAPOR\!](https://www.kpk.go.id/id/layanan/pengaduan-layanan-publik-nasional). | Akuntabilitas & bebas korupsi | Wajib (Core & Nilai Jual) |
| Checklist Berkas & Draf Surat | Daftar syarat spesifik per instansi, generator draf surat permohonan/SPTJM siap cetak, serta pelacak progres mandiri per tahap. | Efisiensi & kemandirian warga | Sangat Disarankan |

## **Pengembangan Khusus: Peta Instansi Real & Lapisan Pelaporan**

* **Pin Bernomor Urut & Deteksi MPP:** Menampilkan titik kunjungan berurutan (1, 2, 3\) sekaligus menyorot Mal Pelayanan Publik (MPP) terdekat sebagai "Rute Hemat 1 Lokasi" apabila loket Dukcapil dan BPJS tersedia satu atap.  
* **Kartu Detail & Status Online-First:** Saat pin diklik, muncul alamat resmi, jam operasional, status ketersediaan layanan daring/luring, daftar berkas khusus loket tersebut, tarif resmi, serta tombol deep-link "Buka di Google Maps".  
* **Indeks Transparansi & Tombol Lapor di Tiap Pin:** Menampilkan rata-rata durasi aktual versi warga dibanding SLA resmi serta persentase laporan "Bebas Pungli / Rp 0", lengkap dengan tombol lapor anonim dan salin draf pengaduan ke [SP4N-LAPOR\!](https://www.kpk.go.id/id/layanan/pengaduan-layanan-publik-nasional).

# **4\. Arsitektur Teknis, Privasi & Keamanan Pelaporan**

* **Privacy-First (Client-Side):** Pencocokan teks nama (dan opsi OCR) berjalan di sisi browser pengguna tanpa menyimpan salinan KTP, KK, atau Akta di server.  
* **Pelaporan Terstruktur & Anti-Fitnah:** Laporan warga menggunakan kategori objektif dan status anonim tanpa memublikasikan nama oknum, sehingga melindungi pelapor sekaligus menghindari risiko pencemaran nama baik.  
* **Peta Gratis & Andal (Leaflet.js \+ OpenStreetMap):** Tidak memerlukan kartu kredit atau kuota API berbayar saat penjurian, didukung pemilih domisili ganda (Browser Geolocation dan pilihan Provinsi/Kota manual agar juri dapat menguji skenario daerah lain).  
* **Rule-Based Diagnosis Engine:** Penentuan jalur pembetulan vs. perubahan nama dan urutan instansi berbasis aturan regulasi sehingga hasilnya deterministik, cepat, dan mudah diaudit.

# **5\. Agenda Diskusi & Pembagian Kerja Tim**

| Topik Keputusan | Hal yang Perlu Disepakati Tim | Penanggung Jawab |
| :---- | :---- | :---- |
| Identitas Produk | Menentukan nama resmi proyek, tagline singkat, dan palet warna UI yang bersih serta ramah warga. | Person |
| Dataset Wilayah Demo | Memilih 2–3 kota/kabupaten percontohan untuk memetakan koordinat resmi Disdukcapil, MPP, Disdik, Pengadilan Negeri, dan BPJS. | Person |
| Tech Stack & Peran | Menentukan framework web, integrasi Leaflet.js, database laporan warga, dan pembagian modul (UI/UX, Peta, Rule Engine, Draf Surat, Laporan). | Person |
| Skenario Demo Juri | Menyiapkan 3 uji kasus: (A) salah ketik 1 huruf KTP vs. Ijazah (Dukcapil \+ Disdik), (B) perubahan nama signifikan (Pengadilan Negeri \+ Dukcapil), dan (C) simulasi lapor pungli/lambat di pin peta \+ salin draf ke SP4N-LAPOR\!. | Person |

# **6\. Referensi Regulasi & Sumber Resmi**

1. Dukcapil Kemendagri — Pembetulan Nama Karena Kesalahan Redaksional Tak Perlu Sidang Pengadilan: [https\://dukcapil.kemendagri.go.id/blog/read/pembetulan-nama-karena-kesalahan-redaksional-tak-perlu-sidang-pengadilan-begini-cara-mudah-mengurusnya](https://dukcapil.kemendagri.go.id/blog/read/pembetulan-nama-karena-kesalahan-redaksional-tak-perlu-sidang-pengadilan-begini-cara-mudah-mengurusnya)  
2. Dukcapil Kemendagri — Ubah Nama di Dokumen Kependudukan (Proses Hukum & Syarat): [https\://dukcapil.kemendagri.go.id/blog/read/ubah-nama-di-dokumen-kependudukan-proses-hukum-syarat-lengkap-dan-peran-dukcapil](https://dukcapil.kemendagri.go.id/blog/read/ubah-nama-di-dokumen-kependudukan-proses-hukum-syarat-lengkap-dan-peran-dukcapil)  
3. Database Peraturan BPK — Permendagri Nomor 73 Tahun 2022 tentang Pencatatan Nama pada Dokumen Kependudukan: [https\://peraturan.bpk.go.id/Details/210274/permendagri-no-73-tahun-2022](https://peraturan.bpk.go.id/Details/210274/permendagri-no-73-tahun-2022)  
4. Dit. SD Kemendikdasmen — Pedoman Pengelolaan Ijazah Jenjang Pendidikan Dasar dan Menengah: [https\://ditsd.kemendikdasmen.go.id/upload/pages/pedoman-pengelolaan-ijazah\_1765874243.pdf](https://ditsd.kemendikdasmen.go.id/upload/pages/pedoman-pengelolaan-ijazah_1765874243.pdf)  
5. Klinik Hukumonline — Cara Memperbaiki Penulisan Ijazah yang Salah: [https\://www\.hukumonline.com/klinik/a/cara-memperbaiki-penulisan-ijazah-lt5e2fbfb8f101c/](https://www.hukumonline.com/klinik/a/cara-memperbaiki-penulisan-ijazah-lt5e2fbfb8f101c/)  
6. KPK — Informasi SP4N-LAPOR\! Pengaduan Layanan Publik Nasional: [https\://www\.kpk.go.id/id/layanan/pengaduan-layanan-publik-nasional](https://www.kpk.go.id/id/layanan/pengaduan-layanan-publik-nasional)

