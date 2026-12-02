# 06 · Skenario demo juri

Jalankan prototipe (`python -m http.server 5180 --directory prototype`), lalu buka tautan di bawah. Parameter `?contoh=` mengisi kelima nama otomatis. Durasi target per skenario: ±90 detik.

## Skenario A: salah ketik 1 huruf dan spasi (Dukcapil + Sekolah)

Tautan: `http://localhost:5180/app.html?contoh=a#cek`

| Dokumen | Nama |
| --- | --- |
| Akta Kelahiran | Nur Hidayah |
| Kartu Keluarga | Nur Hidayah |
| KTP-el | Nurhidayah |
| Ijazah | Nur Hidayat |
| BPJS | Nur Hidayah |

Naskah:

1. **Cek nama.** "Lihat panel kanan: KTP kehilangan satu spasi, ijazah berakhiran *t*. Huruf yang beda diberi stabilo. 3 dari 5 dokumen sama dengan akta." Di bawah form, keperluan CPNS dan tenggatnya (18 hari dari hari demo) sudah terisi.
2. **Diagnosis.** "Dua dokumen perlu dibetulkan, tanpa sidang. Ini kesalahan tulis, bukan perubahan nama. Format nama acuan juga lolos Permendagri 73/2022."
3. **Rute & peta.** "Dua kantor, berurutan: Sudin Dukcapil dulu, lalu sekolah. Tenggat CPNS keburu: perkiraan selesai paling lambat 10 hari kerja dari hari ini. Tarif resmi Rp 0, janji 1–3 hari. Warga melaporkan rata-rata 4,0 hari, dan 92% tidak diminta bayar." (Sebutkan: data simulasi.)
4. **Berkas.** Centang dua berkas, tunjukkan progres dan draf surat yang sudah berisi "tertulis NURHIDAYAH, seharusnya NUR HIDAYAH".

## Skenario B: perubahan nama signifikan (Pengadilan Negeri + Dukcapil)

Tautan: `http://localhost:5180/app.html?contoh=b#diagnosis`

| Dokumen | Nama |
| --- | --- |
| Akta, KK, KTP-el | Dewi Lestari |
| Ijazah, BPJS | Dewi Ayu Lestari |

Naskah:

1. **Diagnosis.** "Ada beda kata, bukan sekadar salah tulis. Satu Nama bertanya: nama mana yang ingin dipakai?"
2. Pilih **Ubah nama di Akta Kelahiran**. "Ini perubahan nama: mulai dari Pengadilan Negeri. Setelah penetapan, laporkan ke Dukcapil paling lambat 30 hari."
3. **Rute & peta.** "Empat kantor: PN Jakarta Timur → Dukcapil → sekolah → BPJS. Tarif PN berupa panjar perkara, Satu Nama tidak menyebutnya gratis."
4. Nyalakan **Rute hemat lewat MPP**. "Dukcapil dan BPJS digabung jadi satu kunjungan di Mal Pelayanan Publik."
5. Kembali ke diagnosis, pilih **Ikuti Akta Kelahiran**: rute langsung berubah menjadi sekolah → BPJS, tanpa sidang.

## Skenario C: lapor pungli dan salin draf ke SP4N-LAPOR!

Tautan: `http://localhost:5180/app.html?contoh=a#rute`

1. Di kartu Sudin Dukcapil, tunjukkan peringatan "Layanan ini gratis. Jika diminta bayar, jangan bayar dan laporkan."
2. Klik **Lapor pengalaman**. Kantor sudah terpilih.
3. Pilih **Diminta bayar di luar tarif**, layanan **KTP-el**, kisaran **Rp 50–150 rb**, lama proses 6 hari. Tunjukkan draf SP4N-LAPOR! yang tersusun otomatis di kanan.
4. Tunjukkan anti-fitnah: "Tidak ada kolom nama petugas atau cerita bebas." Pelapor terlindungi dan petugas tidak bisa difitnah.
5. Kirim. Indeks kantor diperbarui: 25 laporan, rata-rata 4,1 hari, 88% tidak diminta bayar. Klik **Kirim** sekali lagi untuk menunjukkan batas satu laporan per kantor per hari.
6. Klik **Salin draf** dan **Buka lapor.go.id**.

## Pembuka di beranda (opsional, 40 detik)

Buka `http://localhost:5180/`. Tunjukkan kata raksasa "Hidayat" dengan *t* berstabilo, lalu gulir ke "Coba dua nama". Ketik `Muhammad Hidayat` di kolom pertama dan `Moehammad Hidajat` di kolom kedua. Hasilnya: "Beda ejaan lama dan baru. Ini pembetulan, tanpa sidang."

Gulir sedikit ke **"Suratnya ikut jadi."**: surat permohonan sudah berisi kedua nama itu. Centang satu lampiran di samping dan tunjukkan daftar lampiran di surat ikut bertambah. Lalu ganti nama kedua menjadi `Muhammad Ayu Hidayat`: surat berubah menjadi permohonan penetapan ke Pengadilan Negeri. Terakhir, di **"Pungli, dilaporkan tanpa nama."**, ketuk "Lebih lama" di layar ponsel dan tunjukkan draf SP4N-LAPOR! yang berubah.

## Persiapan sebelum tampil

- [ ] Laptop terhubung internet (font, Leaflet, ubin peta). Siapkan tangkapan layar cadangan bila jaringan buruk.
- [ ] Buka setiap tautan sekali agar ubin peta tersimpan di cache.
- [ ] Hapus `localStorage` situs agar laporan latihan tidak ikut terhitung (DevTools → Application → Clear site data).
- [ ] Siapkan satu kalimat tentang privasi: "Nama tidak pernah dikirim ke server."
- [ ] Siapkan satu kalimat tentang data: "Alamat dan indeks kantor di demo ini simulasi; versi publik memakai data terverifikasi."
