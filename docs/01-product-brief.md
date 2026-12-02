# 01 · Product brief

## Nama dan kalimat produk

- **Nama kerja:** Satu Nama (dipakai di Figma v1 dan prototipe v2; keputusan akhir ada di agenda "Identitas Produk", lihat [07](07-pembagian-kerja.md)).
- **Kalimat satu baris:** Cek beda nama di KTP, KK, Akta, Ijazah, BPJS.
- **Kalimat pendukung:** Satu huruf beda bisa menahan lamaran kerja atau klaim BPJS. Kami tunjukkan hurufnya, jalurnya, dan urutan kantornya.

## Masalah

Banyak warga terkendala saat mendaftar kerja, kuliah, atau layanan BPJS karena penulisan nama berbeda antara KTP-el, KK, Akta Kelahiran, dan Ijazah. Masalah utamanya bukan hanya salah tulisnya. Warga tidak punya panduan ringkas tentang:

1. apakah kasusnya cukup **pembetulan** (salah tulis, tanpa sidang) atau **perubahan nama** (perlu penetapan Pengadilan Negeri);
2. **urutan** kantor yang harus didatangi;
3. **berkas** per loket dan **tarif resmi**-nya.

Ketidaktahuan ini membuka celah percaloan dan pungutan liar.

## Pengguna

| Pengguna | Situasi | Yang dibutuhkan |
| --- | --- | --- |
| Pencari kerja / calon mahasiswa (18–30) | Berkas ditolak karena nama di ijazah beda dengan KTP | Tahu kantor mana dulu, dan cepat |
| Orang tua (30–55) | Mengurus dokumen anak atau dirinya; akta lama berejaan lama | Bahasa sederhana, tarif jelas, tidak ditipu calo |
| Peserta BPJS | Klaim atau pendaftaran tertahan karena nama tidak cocok dengan NIK | Langkah penyesuaian data |
| Juri Techcomfest | Menilai dampak SDG 16 dan kualitas web app | Demo yang jelas dalam 3 skenario |

Perangkat utama: ponsel (dibuka di jalan atau di antrean), lalu laptop untuk mencetak surat.

## Keselarasan SDG 16

| Target | Bagaimana Satu Nama menjawab |
| --- | --- |
| Efisiensi layanan | Diagnosis jalur dan urutan kantor sebelum berangkat, jadi tidak salah urutan dan tidak datang dua kali |
| Transparansi, bebas korupsi | Tarif resmi tampil di setiap kantor (Dukcapil Rp 0, UU 24/2013 Pasal 79A) beserta peringatan anti-pungli |
| Akuntabilitas publik | Laporan anonim terstruktur (pungli, lambat, layanan baik) diagregasi menjadi indeks per kantor; draf siap salin ke SP4N-LAPOR! |

## Nilai jual untuk juri

1. **Komparator huruf demi huruf.** Huruf yang berbeda diberi stabilo kuning. Ini bukti visual yang langsung dipahami siapa pun.
2. **Mesin aturan deterministik.** Tujuh jenis selisih (spasi, ejaan lama, singkatan, salah huruf, beda kata, beda jauh, cocok) dipetakan ke jalur hukum yang benar. Hasilnya bisa diaudit dan diuji.
3. **Peta bernomor + indeks warga.** Urutan kunjungan, tarif resmi, janji waktu proses, dan rata-rata waktu versi warga di setiap pin.
4. **Privasi.** Nama diproses di browser dan tidak dikirim ke server.

## Di luar lingkup MVP

- Pengajuan online ke instansi (Satu Nama memandu, bukan mengganti layanan resmi).
- Verifikasi identitas atau unggah dokumen ke server.
- Nasihat hukum. Diagnosis adalah panduan persiapan dan menyatakan demikian di layar.

## Ukuran keberhasilan demo

- Juri dapat menyelesaikan skenario A dari beranda sampai draf surat dalam waktu kurang dari 2 menit.
- Setiap angka di layar (indeks, total berkas, perkiraan hari) dapat ditelusuri ke data sumbernya.
