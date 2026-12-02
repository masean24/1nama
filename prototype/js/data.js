/*
 * Satu Nama — data demo.
 * PERHATIAN: alamat, koordinat, jam layanan, SLA dan laporan warga di file ini adalah DATA SIMULASI untuk prototipe.
 * Setiap kantor bertanda verified:false sampai tim memeriksa sumber resminya (agenda "Dataset Wilayah Demo",
 * docs/05-data-wilayah-demo.md). Tarif Rp 0 untuk layanan Dukcapil mengikuti UU 24/2013 Pasal 79A.
 */
(function (root) {
  "use strict";

  var OFFICE_TYPES = {
    pn: { label: "Pengadilan Negeri", fee: "Biaya panjar perkara", feeNote: "Ditetapkan pengadilan; minta rinciannya tertulis.", free: false },
    dukcapil: { label: "Dukcapil", fee: "Rp 0", feeNote: "Layanan dokumen kependudukan tidak dipungut biaya (UU 24/2013 Pasal 79A).", free: true },
    sekolah: { label: "Sekolah / Sudin Pendidikan", fee: "Rp 0", feeNote: "Surat keterangan dari satuan pendidikan tidak dipungut biaya (data simulasi).", free: true },
    bpjs: { label: "BPJS Kesehatan", fee: "Rp 0", feeNote: "Perubahan data peserta tidak dipungut biaya (data simulasi).", free: true },
    mpp: { label: "Mal Pelayanan Publik", fee: "Rp 0", feeNote: "Loket instansi di satu gedung.", free: true }
  };

  // Berkas per jenis kantor dan jalur. Daftar ringkas untuk demo; diverifikasi tim sebelum dipakai publik.
  var CHECKLIST = {
    dukcapil: [
      "KTP-el asli",
      "Kartu Keluarga asli",
      "Akta Kelahiran asli (dokumen acuan nama)",
      "Dokumen pendukung yang memuat nama benar, misal ijazah atau surat nikah",
      "Formulir permohonan dari loket (F-1.02)",
      "SPTJM kebenaran data bila dokumen pendukung kurang"
    ],
    sekolah: [
      "Ijazah asli yang salah tulis",
      "Fotokopi KTP-el dan KK yang sudah benar",
      "Fotokopi Akta Kelahiran",
      "Surat permohonan kepada kepala sekolah"
    ],
    bpjs: [
      "KTP-el yang sudah benar",
      "Kartu Keluarga yang sudah benar",
      "Kartu peserta BPJS Kesehatan atau nomor peserta"
    ],
    pn: [
      "Surat permohonan penetapan ganti nama",
      "Fotokopi KTP-el, KK dan Akta Kelahiran",
      "Alasan perubahan nama dan bukti pendukung",
      "Dua orang saksi yang mengenal pemohon"
    ]
  };

  var CITIES = {
    "jakarta-timur": {
      label: "Jakarta Timur",
      center: [-6.2215, 106.9105],
      offices: {
        dukcapil: {
          name: "Sudin Dukcapil Jakarta Timur",
          address: "Kantor Walikota Jakarta Timur, Jl. Dr. Sumarno No. 1, Penggilingan, Cakung",
          at: [-6.2129, 106.9440], hours: "Sen–Jum 08.00–15.00", online: "Sebagian layanan daring", sla: [1, 3], verified: false
        },
        sekolah: {
          name: "Sudin Pendidikan Wilayah I Jakarta Timur",
          address: "Atau langsung ke sekolah asal yang menerbitkan ijazah",
          at: [-6.2150, 106.8695], hours: "Sen–Jum 08.00–15.00", online: "Luring", sla: [3, 7], verified: false
        },
        pn: {
          name: "Pengadilan Negeri Jakarta Timur",
          address: "Jl. Dr. Sumarno No. 1, Penggilingan, Cakung",
          at: [-6.2110, 106.9395], hours: "Sen–Jum 08.00–16.00", online: "e-Court untuk sebagian perkara", sla: [14, 30], verified: false
        },
        bpjs: {
          name: "BPJS Kesehatan Kantor Cabang Jakarta Timur",
          address: "Alamat menunggu verifikasi tim",
          at: [-6.2253, 106.8690], hours: "Sen–Jum 08.00–15.00", online: "Aplikasi Mobile JKN", sla: [1, 1], verified: false
        },
        mpp: {
          name: "Mal Pelayanan Publik DKI Jakarta",
          address: "Jl. H.R. Rasuna Said Kav. C-22, Kuningan",
          at: [-6.2236, 106.8310], hours: "Sen–Jum 08.00–15.00", online: "Luring", sla: [1, 3], verified: false,
          counters: ["dukcapil", "bpjs"]
        }
      }
    },
    "jakarta-selatan": {
      label: "Jakarta Selatan",
      center: [-6.2610, 106.8150],
      offices: {
        dukcapil: {
          name: "Sudin Dukcapil Jakarta Selatan",
          address: "Kantor Walikota Jakarta Selatan, Jl. Prapanca Raya No. 9",
          at: [-6.2487, 106.8078], hours: "Sen–Jum 08.00–15.00", online: "Sebagian layanan daring", sla: [1, 3], verified: false
        },
        sekolah: {
          name: "Sudin Pendidikan Wilayah I Jakarta Selatan",
          address: "Atau langsung ke sekolah asal yang menerbitkan ijazah",
          at: [-6.2612, 106.8104], hours: "Sen–Jum 08.00–15.00", online: "Luring", sla: [3, 7], verified: false
        },
        pn: {
          name: "Pengadilan Negeri Jakarta Selatan",
          address: "Jl. Ampera Raya No. 133, Ragunan",
          at: [-6.2858, 106.8206], hours: "Sen–Jum 08.00–16.00", online: "e-Court untuk sebagian perkara", sla: [14, 30], verified: false
        },
        bpjs: {
          name: "BPJS Kesehatan Kantor Cabang Jakarta Selatan",
          address: "Alamat menunggu verifikasi tim",
          at: [-6.2440, 106.8000], hours: "Sen–Jum 08.00–15.00", online: "Aplikasi Mobile JKN", sla: [1, 1], verified: false
        },
        mpp: {
          name: "Mal Pelayanan Publik DKI Jakarta",
          address: "Jl. H.R. Rasuna Said Kav. C-22, Kuningan",
          at: [-6.2236, 106.8310], hours: "Sen–Jum 08.00–15.00", online: "Luring", sla: [1, 3], verified: false,
          counters: ["dukcapil", "bpjs"]
        }
      }
    }
  };

  /*
   * Laporan warga simulasi per kantor. Indeks di peta DIHITUNG dari baris ini (lihat app.js: indexFor),
   * tidak diketik terpisah. days = lama proses yang dialami warga (hari kerja); asked = diminta bayar di luar tarif.
   */
  function r(days, asked) { return { days: days, asked: !!asked }; }
  var REPORTS = {
    "jakarta-timur/dukcapil": [r(3), r(4), r(5), r(3), r(4), r(6), r(3), r(4), r(5, 1), r(4), r(3), r(4), r(5), r(3), r(4), r(4), r(6, 1), r(3), r(4), r(5), r(3), r(4), r(3), r(4)],
    "jakarta-timur/sekolah": [r(5), r(7), r(6), r(9, 1), r(5), r(6), r(8)],
    "jakarta-timur/pn": [r(21), r(28), r(25)],
    "jakarta-timur/bpjs": [r(1), r(1), r(2), r(1), r(1), r(1), r(3), r(1), r(1)],
    "jakarta-timur/mpp": [r(2), r(3), r(2), r(1), r(2), r(3), r(2), r(2)],
    "jakarta-selatan/dukcapil": [r(2), r(3), r(3), r(4), r(2), r(3), r(5, 1), r(3), r(2), r(3), r(3), r(4)],
    "jakarta-selatan/sekolah": [r(4), r(6), r(5), r(7)],
    "jakarta-selatan/pn": [r(18), r(24)],
    "jakarta-selatan/bpjs": [r(1), r(2), r(1), r(1), r(1)],
    "jakarta-selatan/mpp": [r(2), r(3), r(2), r(1), r(2), r(3), r(2), r(2)]
  };

  // Tiga skenario demo juri (docs/06-skenario-demo-juri.md).
  var SCENARIOS = {
    a: { label: "A · Salah 1 huruf", purpose: "CPNS", deadlineInDays: 18, names: { akta: "Nur Hidayah", kk: "Nur Hidayah", ktp: "Nurhidayah", ijazah: "Nur Hidayat", bpjs: "Nur Hidayah" } },
    b: { label: "B · Beda kata", names: { akta: "Dewi Lestari", kk: "Dewi Lestari", ktp: "Dewi Lestari", ijazah: "Dewi Ayu Lestari", bpjs: "Dewi Ayu Lestari" } },
    c: { label: "Ejaan lama", names: { akta: "Muhammad Hidayat", kk: "Muhammad Hidayat", ktp: "Muhammad Hidayat", ijazah: "Moehammad Hidajat", bpjs: "Muhammad Hidayat" } }
  };

  root.SatuNamaData = { OFFICE_TYPES: OFFICE_TYPES, CHECKLIST: CHECKLIST, CITIES: CITIES, REPORTS: REPORTS, SCENARIOS: SCENARIOS };
})(typeof window !== "undefined" ? window : globalThis);
