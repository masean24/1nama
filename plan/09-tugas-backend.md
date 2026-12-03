# 09 · Tugas backend Satu Nama

Dokumen ini untuk teman yang memegang backend. Isinya daftar pekerjaan berurutan, aturan yang tidak boleh dilanggar, dan cara memastikan pekerjaanmu cocok dengan frontend. Kamu tidak perlu membaca kode frontend untuk mengerjakan semua ini.

Satu-satunya titik temu antara frontend dan backend adalah kontrak API:

- [api/openapi.yaml](api/openapi.yaml): sumber kebenaran yang dibaca mesin. Bila ada beda dengan dokumen lain, file ini yang berlaku.
- [04-kontrak-api.md](04-kontrak-api.md): penjelasan dan alasan tiap aturan di kontrak.

Status per 2 Desember 2026: frontend sudah berjalan di `web/` (Next.js) dengan data simulasi di browser. Beranda, Cek Nama, Diagnosis, Rute, dan Berkas sudah ada. Lapor sedang dibangun dan sementara memakai mock di browser yang meniru `POST /v1/laporan`. Begitu staging API-mu hidup, frontend tinggal mengganti `NEXT_PUBLIC_API_BASE_URL`.

## 1. Apa yang kamu bangun

Sebuah API publik kecil tanpa login dengan enam endpoint:

| Endpoint | Gunanya di website |
| --- | --- |
| `GET /v1/meta` | Tanggal cek data, ambang indeks, penanda data simulasi. Dipakai footer, Tentang, dan legenda peta |
| `GET /v1/wilayah` | Daftar kota yang punya data kantor. Dipakai pilihan domisili dan pusat peta |
| `GET /v1/kantor` | Daftar kantor beserta indeks warga. Dipakai Rute, Peta Transparansi, dan kartu kantor |
| `GET /v1/kantor/{id}` | Satu kantor. Dipakai Lapor dan kartu kantor |
| `GET /v1/berkas` | Checklist berkas per jenis kantor. Dipakai halaman Berkas |
| `POST /v1/laporan` | Laporan anonim warga (pungli, lambat, layanan baik). Satu-satunya endpoint tulis |

Yang **tidak** kamu bangun:

- Apa pun yang menerima nama, NIK, nomor KK, alamat warga, atau foto dokumen. Pencocokan nama berjalan di browser.
- Login, akun, atau sesi pengguna.
- Pengiriman laporan ke SP4N-LAPOR!. Frontend hanya menyusun draf yang disalin warga sendiri.
- OCR, peta, atau mesin aturan nama. Semuanya di frontend.
- Antarmuka admin. Moderasi cukup lewat basis data langsung (lihat T12).

## 2. Aturan yang tidak boleh dilanggar

Aturan ini juga tertulis di [04 §1](04-kontrak-api.md#1-prinsip-yang-mengikat-backend). Juri dan pengguna akan menilai proyek ini dari janji privasinya, jadi satu pelanggaran saja merusak seluruh cerita.

1. **Tolak kolom yang tidak dikenal.** Permintaan dengan kolom di luar skema dijawab `400 VALIDASI`. Jangan diabaikan diam-diam, karena itu satu-satunya cara memastikan frontend tidak pernah mengirim data pribadi tanpa sengaja.
2. **Laporan benar-benar anonim.** Baris laporan tidak boleh menyimpan IP, user agent, sidik jari perangkat, cookie, atau waktu kirim yang presisi bersama isinya. Kolom `dibuat_pada` boleh ada untuk urutan internal, tetapi tidak pernah keluar lewat API.
3. **Pembatas laju terpisah dari laporan.** Batas harian dan per jam memakai hash IP yang umurnya paling lama 24 jam, disimpan di tempat terpisah, dan tidak bisa dikaitkan ke baris laporan mana pun.
4. **Hanya agregat yang publik.** API tidak pernah mengembalikan baris laporan mentah. Respons `POST /v1/laporan` juga tidak memuat ID laporan.
5. **Tidak ada teks bebas.** Tidak ada kolom cerita, nama petugas, atau catatan. Jumlah uang hanya berupa kode kisaran.
6. **Data kurasi bersumber.** Setiap kantor dan daftar berkas membawa `sumber`, `dicekPada`, dan `terverifikasi`. Data yang belum dicek dari sumber resmi tetap `terverifikasi: false`.
7. **Log tidak membocorkan.** Matikan atau potong IP di access log, dan jangan mencatat body permintaan `POST /v1/laporan` di log produksi.

## 3. Keputusan yang menunggumu

Jawab tiga hal ini ke pemilik proyek di minggu pertama, lalu catat di [08-keputusan.md](08-keputusan.md) baris K-12.

| Hal | Pilihan | Catatan |
| --- | --- | --- |
| Stack | Bebas, selama kontrak dipenuhi | Saran yang ringan dan gratis: Postgres (misalnya Supabase atau Neon) dengan server kecil (Hono, Fastify, Express, FastAPI, atau Go). Dokumen lama menyarankan Supabase |
| Lokasi kode | Repositori terpisah, atau folder `api/` di repositori ini | Bila di repositori ini, `api/` sepenuhnya milikmu. Agen AI di proyek ini dilarang menulis ke sana |
| Hosting | Bebas, gratis lebih baik | Harus bisa diakses HTTPS oleh preview Vercel dan `http://localhost:3000` |

## 4. Daftar tugas

Kolom "Minggu" mengikuti roadmap di [07-roadmap-dan-dod.md](07-roadmap-dan-dod.md) (M1 = minggu pertama pembangunan). Kerjakan berurutan; tugas bertanda ★ menjadi gerbang bagi frontend.

### T1 · Tinjau dan bekukan kontrak ★ (M0–M1)

- [ ] Baca [01-prd.md](01-prd.md) bagian F4 (kartu kantor), F6 (Lapor), dan F7 (Peta Transparansi), lalu [04-kontrak-api.md](04-kontrak-api.md) dan [api/openapi.yaml](api/openapi.yaml).
- [ ] Tandai apa pun yang sulit, ambigu, atau mahal dibangun. Tulis usulan sebagai diff `openapi.yaml` plus satu baris di [04 §8](04-kontrak-api.md#8-riwayat-perubahan-kontrak).
- [ ] Konfirmasi keputusan K-02: `lamaHari` opsional untuk pungli, wajib untuk lambat dan baik.
- [ ] Setelah sepakat dengan frontend, ubah versi kontrak dari `1.0.0-draf` ke `1.0.0` dan isi kolom "Disetujui" di 04 §8.

Selesai bila: kontrak berversi `1.0.0` dan kedua pihak tercatat menyetujuinya.

### T2 · Siapkan proyek (M1)

- [ ] Buat proyek di lokasi yang dipilih (lihat §3), dengan README cara menjalankan lokal.
- [ ] Variabel lingkungan minimal:

| Variabel | Isi |
| --- | --- |
| `DATABASE_URL` | Koneksi basis data |
| `TURNSTILE_SECRET_KEY` | Kunci rahasia Cloudflare Turnstile. **Hanya di backend**, jangan pernah di repositori |
| `CORS_ORIGINS` | Daftar origin yang diizinkan (lihat T5) |
| `RATE_LIMIT_SALT` | Garam acak untuk hash IP, diganti setiap hari (lihat T8) |
| `INDEKS_MIN_LAPORAN` | `5` |
| `INDEKS_AMBANG_BEBAS_PUNGLI` | `90` |
| `DATA_DICEK_PADA` | Tanggal cek data terakhir, misalnya `2026-11-30` |

- [ ] Endpoint kesehatan (misalnya `GET /healthz`) boleh ada untuk hosting, asalkan di luar `/v1`. Frontend tidak memanggilnya.

### T3 · Skema basis data (M1)

- [ ] Buat tabel `kantor` dan `laporan` sesuai saran di [04 §6](04-kontrak-api.md#6-model-data-yang-disarankan-untuk-backend). Kamu boleh mengubah bentuknya selama respons API tetap sesuai kontrak.
- [ ] Tambah tabel `berkas` (atau `berkas_butir`) untuk checklist: `jenis`, `jalur` (boleh null), `id` butir yang stabil, `label`, `keterangan`, `wajib`, `urutan`, plus `sumber`, `dicekPada`, `terverifikasi` per daftar.
- [ ] Simpan tabel pembatas laju (T8) terpisah dari `laporan`, atau gunakan penyimpanan lain dengan TTL (misalnya Redis atau KV).
- [ ] Pastikan tabel `laporan` tidak punya kolom nama, email, IP, perangkat, atau teks bebas.

### T4 · Data awal (seed) ★ (M1–M3)

Data awal diambil dari prototipe, lalu diganti data terverifikasi secara bertahap oleh jalur DATA.

- [ ] Kantor: lima kota administrasi DKI Jakarta (Pusat, Utara, Barat, Selatan, Timur; keputusan K-11). Per kota ada Sudin Dukcapil, Sudin Pendidikan, Pengadilan Negeri, dan BPJS Kesehatan kantor cabang. Mal Pelayanan Publik DKI cukup satu baris.
- [ ] ID kantor memakai pola `<kota>-<jenis>`, huruf kecil dengan strip, dan **tidak boleh berubah** setelah dirilis. Contoh: `jakarta-timur-dukcapil`, `jakarta-selatan-pn`. MPP DKI berada di Kuningan, jadi ID-nya `jakarta-selatan-mpp` dengan `kota: "jakarta-selatan"` dan `loket: ["dukcapil", "bpjs"]`.
- [ ] Sumber nilai awal: `CITIES` di [`../prototype/js/data.js`](../prototype/js/data.js) untuk Jakarta Timur dan Jakarta Selatan. Tiga kota lain diisi tim DATA; selama belum terverifikasi, kirim `terverifikasi: false`. Untuk Jakarta Pusat, Utara, dan Barat, 12 baris kantor sudah tersedia di [`api/seed-kantor-dki.json`](api/seed-kantor-dki.json), dalam bentuk skema `Kantor` tanpa `indeks`. Alamatnya dari situs resmi atau OpenStreetMap dan koordinatnya dari OpenStreetMap, dicek 3 Des 2026. Semua barisnya masih `terverifikasi: false`. Isi berkas ini dibuat ulang dari `web/lib/data/kantor.ts` dengan `npm run seed` di `web/`.
- [ ] Koordinat diambil dari OpenStreetMap sesuai cara di [docs/05](../docs/05-data-wilayah-demo.md), bukan ditebak.
- [ ] `sla` untuk Pengadilan Negeri bernilai `null`. `tarif.gratis` bernilai `false` untuk PN dengan label "Biaya panjar perkara". Dukcapil `gratis: true`, label "Rp 0", catatan menyebut UU 24/2013 Pasal 79A.
- [ ] Checklist berkas: dari `CHECKLIST` di `prototype/js/data.js`, dengan ID butir yang stabil seperti `dukcapil-ktp-asli`. Frontend menyimpan centang warga berdasarkan ID ini.
- [ ] Laporan simulasi: dari `REPORTS` di `prototype/js/data.js`, dengan `simulasi = true`. Wajib cocok dengan angka di desain: Sudin Dukcapil Jakarta Timur punya 24 laporan, total 96 hari, 2 pungli, sehingga `rataHari` 4.0 dan `persenTidakDiminta` 92.
- [ ] Buat skrip seed yang bisa dijalankan ulang (idempoten) dan sertakan di README.

### T5 · Endpoint GET ★ (M1)

- [ ] `GET /v1/meta`, `GET /v1/wilayah`, `GET /v1/kantor` (filter `kota` dan `jenis` yang boleh diulang), `GET /v1/kantor/{id}`, `GET /v1/berkas` (`jenis` wajib, `jalur` dan `kota` opsional).
- [ ] Bentuk respons persis seperti `openapi.yaml`: semua kolom wajib ada, nilai kosong dikirim sebagai `null`, tidak ada kolom tambahan.
- [ ] Parameter query yang tidak valid dijawab `400 VALIDASI`. ID yang tidak ada dijawab `404 TIDAK_DITEMUKAN`.
- [ ] Header cache untuk semua GET: `Cache-Control: public, max-age=300, stale-while-revalidate=600`.
- [ ] CORS: izinkan origin produksi, preview Vercel tim, dan `http://localhost:3000`. Metode `GET, POST, OPTIONS`. **Tanpa** `Access-Control-Allow-Credentials`.

### T6 · Indeks versi warga (M2)

Indeks dihitung dari laporan berstatus `tayang`. Rumusnya ada di [04 §4.3](04-kontrak-api.md#43-get-v1kantor):

| Kolom | Rumus |
| --- | --- |
| `n` | Jumlah laporan |
| `rataHari` | Rata-rata `lamaHari` dari laporan yang mengisinya, dibulatkan 1 desimal; `null` bila tidak ada |
| `persenTidakDiminta` | `100 × jumlah(kategori ≠ pungli) / n`, dibulatkan ke bilangan bulat terdekat |
| `status` | `kurang-data` bila `n < indeksMinLaporan`; `sesuai` bila `persenTidakDiminta ≥ ambang` **dan** (`sla` null **atau** `rataHari` null **atau** `rataHari ≤ sla.max`); selain itu `perhatian` |
| `simulasi` | `true` bila ada laporan simulasi di agregat |

- [ ] Bila `n < indeksMinLaporan`, kirim `rataHari: null` dan `persenTidakDiminta: null`.
- [ ] Ambang dan minimum laporan dibaca dari konfigurasi (T2), bukan konstanta di kode, dan juga dikirim lewat `GET /v1/meta`.
- [ ] Indeks boleh dihitung saat diminta atau disimpan sebagai cache yang diperbarui setiap ada laporan baru. Yang penting, respons `POST /v1/laporan` sudah memuat indeks baru.

### T7 · `POST /v1/laporan` ★ (M2)

Validasi berikut wajib. Semua kegagalan dijawab `400 VALIDASI` dengan `kolom` yang menunjuk kolom yang salah.

| Kolom | Aturan |
| --- | --- |
| `kantorId` | Ada di tabel kantor (bila tidak: `404 TIDAK_DITEMUKAN`) |
| `kategori` | `pungli`, `lambat`, atau `baik` |
| `layanan` | Salah satu enum `Layanan` **dan** sah untuk jenis kantor itu: dukcapil → ktp, kk, akta; sekolah → ijazah; bpjs → bpjs; pn → penetapan-nama; mpp → ktp, kk, akta, bpjs |
| `bulan` | Format `YYYY-MM`, tidak di masa depan, dan tidak lebih tua dari 12 bulan. Hitung dengan zona Asia/Jakarta |
| `lamaHari` | Bilangan bulat 0–365. Wajib untuk `lambat` dan `baik`; boleh `null` untuk `pungli` |
| `kisaranRp` | Wajib untuk `pungli`; harus `null` untuk `lambat` dan `baik` |
| `turnstileToken` | Lolos verifikasi Turnstile (T9) |
| Kolom lain | Ditolak |

- [ ] Urutan pemeriksaan: bentuk dan kolom tak dikenal → Turnstile → batas laju → simpan. Turnstile dicek sebelum batas laju supaya bot tidak bisa menghabiskan jatah warga.
- [ ] Respons `201` memuat `diterima`, `kantorId`, `indeksSebelum`, dan `indeks`, tanpa ID laporan.
- [ ] Uji wajib: Sudin Dukcapil Jakarta Timur, seed asli, satu laporan pungli tanpa `lamaHari` → `indeksSebelum` 24 laporan / 92%, `indeks` 25 laporan / 88% / `rataHari` 4.0 / status `perhatian`. Frontend dan demo juri memakai angka ini.

### T8 · Batas laju (M2)

- [ ] Satu laporan per kantor per hari kalender Asia/Jakarta per jaringan → `429 BATAS_HARIAN`.
- [ ] Paling banyak 10 laporan per jam per jaringan untuk semua kantor → `429 TERLALU_SERING`.
- [ ] Kedua `429` membawa header `Retry-After` dalam detik. Untuk batas harian, hitung sampai pukul 00.00 WIB berikutnya.
- [ ] Kunci pembatas = `hash(IP + RATE_LIMIT_SALT harian)`. Garam diganti setiap hari, data pembatas dihapus otomatis setelah paling lama 24 jam, dan tidak ada relasi ke tabel `laporan`.
- [ ] Bila hosting berada di balik proxy atau CDN, ambil IP dari header yang tepercaya untuk platform itu saja (misalnya `CF-Connecting-IP` di Cloudflare), bukan dari `X-Forwarded-For` mentah yang bisa dipalsukan.

Frontend juga mengecek batas harian di perangkat. Pengecekan server tetap wajib karena pengecekan di perangkat mudah dilewati.

### T9 · Cloudflare Turnstile (M3)

- [ ] Akun Cloudflare dibuat tim (keputusan K-05), bukan oleh agen AI. Kamu menerima kunci rahasia dari pemilik akun.
- [ ] Verifikasi token ke endpoint `siteverify` Cloudflare dari server. Token gagal atau kedaluwarsa → `400 TURNSTILE_GAGAL`.
- [ ] Untuk pengembangan, pakai kunci uji resmi Cloudflare: kunci rahasia uji yang selalu lolos dan yang selalu gagal. Lihat dokumentasi Turnstile bagian "Testing". Frontend memakai site key uji `1x00000000000000000000AA` selama belum ada kunci asli.
- [ ] Jangan pernah menaruh kunci rahasia di repositori, di frontend, atau di log.

### T10 · Format galat (M1–M2)

Semua galat memakai satu bentuk:

```json
{ "galat": { "kode": "VALIDASI", "pesan": "Kolom kisaranRp wajib untuk kategori pungli.", "kolom": "kisaranRp" } }
```

| HTTP | `kode` | Kapan |
| --- | --- | --- |
| 400 | `VALIDASI` | Kolom salah, tidak lengkap, atau tidak dikenal |
| 400 | `TURNSTILE_GAGAL` | Token Turnstile tidak valid |
| 404 | `TIDAK_DITEMUKAN` | ID kantor atau jenis berkas tidak ada |
| 429 | `BATAS_HARIAN` | Sudah melapor kantor ini hari ini |
| 429 | `TERLALU_SERING` | Lebih dari 10 laporan per jam dari jaringan yang sama |
| 500 | `GALAT_SERVER` | Selain di atas |

Frontend memilih teks layar dari `kode`; `pesan` hanya untuk pengembang. Jangan menaruh stack trace atau isi query SQL di `pesan`.

### T11 · Uji (sepanjang jalan)

- [ ] Uji unit rumus indeks, termasuk contoh 24 → 25 laporan (92% → 88%) dan kasus `n < 5`.
- [ ] Uji validasi `POST /v1/laporan` untuk setiap baris tabel T7, termasuk kolom tak dikenal seperti `nama` atau `catatan`.
- [ ] Uji batas laju: laporan kedua ke kantor yang sama di hari yang sama → `429 BATAS_HARIAN` dengan `Retry-After`.
- [ ] Uji kontrak: setiap respons divalidasi terhadap `openapi.yaml` dengan alat apa pun yang cocok untuk stack-mu (misalnya Schemathesis, Dredd, atau validator OpenAPI di uji integrasi).
- [ ] Uji privasi: pastikan tabel `laporan` dan log tidak memuat IP setelah satu alur kirim laporan.

Frontend juga akan menjalankan skema Zod terhadap staging-mu setiap malam ([04 §7](04-kontrak-api.md#7-mock-dan-uji-kontrak)). Kegagalan di sana dianggap bug kontrak dan dibahas berdua.

### T12 · Moderasi sederhana (M4)

- [ ] Laporan mencurigakan cukup diubah statusnya ke `ditandai` langsung di basis data. Laporan `ditandai` tidak ikut dihitung di indeks.
- [ ] Tidak perlu endpoint atau UI admin. Bila kamu membuatnya, endpoint itu di luar kontrak, wajib berautentikasi, dan tidak boleh dipanggil frontend publik.

### T13 · Staging, produksi, dan pembekuan ★

| Kapan | Yang diserahkan |
| --- | --- |
| Akhir M3 | **URL staging HTTPS** dengan seed lengkap. Kirim URL-nya ke tim frontend. Integrasi dimulai M4 |
| M4 | Perbaikan dari uji kontrak; pemantauan dasar (uptime dan laju galat 5xx) |
| M5 | API produksi; cadangan data (ekspor basis data terjadwal) |
| M6 | Pembekuan produksi: tidak ada perubahan skema atau perilaku sampai penjurian selesai |

Sebelum demo juri, pastikan seed laporan simulasi kembali ke keadaan awal (24 laporan untuk Dukcapil Jakarta Timur) supaya skenario C menampilkan 92% → 88%. Sediakan satu perintah untuk ini, misalnya `npm run seed:reset` atau setara.

## 5. Cara mengubah kontrak

1. Tulis usulan sebagai diff `openapi.yaml` plus satu baris di [04 §8](04-kontrak-api.md#8-riwayat-perubahan-kontrak).
2. Bahas dengan frontend di sinkron berikutnya (dua kali seminggu, 15 menit).
3. Menambah kolom opsional boleh tetap di `/v1`. Perubahan yang merusak (mengganti nama, menghapus kolom, mengubah tipe) harus menjadi `/v2`.
4. Jangan menerapkan perubahan di staging sebelum disetujui kedua pihak.

## 6. Definisi selesai untuk backend

Pekerjaanmu dianggap selesai bila:

1. Keenam endpoint lulus uji kontrak terhadap `openapi.yaml`.
2. Semua uji di T11 lulus, dan hasilnya bisa dijalankan ulang dengan satu perintah.
3. Contoh 92% → 88% di T7 menghasilkan angka yang sama di staging.
4. Tidak ada IP, user agent, atau body laporan di basis data laporan maupun log produksi.
5. Kunci rahasia hanya ada di env hosting.
6. README menjelaskan cara menjalankan lokal, menjalankan seed, mereset data demo, dan menjalankan uji.

## 7. Ringkasan urutan per minggu

| Minggu | Kerjakan | Gerbang |
| --- | --- | --- |
| M0 | T1 (baca dan beri masukan), jawab K-12 | Masukan kontrak terkirim |
| M1 | T1 selesai, T2, T3, T4 (Jaktim dan Jaksel), T5, T10 | Kontrak `1.0.0`; GET jalan lokal dengan seed |
| M2 | T6, T7, T8, uji T11 | `POST /v1/laporan` lengkap dengan batas laju |
| M3 | T9, T4 (tiga kota lain dan checklist resmi), **URL staging** | Staging hidup untuk frontend |
| M4 | Perbaikan uji kontrak, T12, pemantauan | Semua layar P0 jalan dengan staging |
| M5 | Produksi, cadangan data | Demo latihan pertama |
| M6 | Pembekuan | Rilis untuk penjurian |

Pertanyaan tentang perilaku layar ditanyakan ke tim frontend. Pertanyaan tentang data kantor ditanyakan ke jalur DATA. Keputusan yang mengubah lingkup ditanyakan ke pemilik proyek.
