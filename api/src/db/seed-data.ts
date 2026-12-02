import type { JamLayananRow } from "./schema.js";

export interface SeedWilayah {
  id: string;
  nama: string;
  provinsi: string;
  lat: number;
  lng: number;
}

export interface SeedKantor {
  id: string;
  kota: string;
  jenis: "dukcapil" | "sekolah" | "pn" | "bpjs" | "mpp";
  nama: string;
  alamat: string;
  lat: number;
  lng: number;
  jamLayanan: JamLayananRow[];
  zonaWaktu: string;
  layananDaring: string | null;
  tarifGratis: boolean;
  tarifLabel: string;
  tarifCatatan: string | null;
  slaMin: number | null;
  slaMax: number | null;
  loket: string[];
  sumber: string;
  dicekPada: string;
  terverifikasi: boolean;
}

export interface SeedBerkasButir {
  id: string;
  jenis: "dukcapil" | "sekolah" | "pn" | "bpjs";
  jalur: "pembetulan" | "perubahan" | null;
  kota: string | null;
  label: string;
  keterangan: string | null;
  wajib: boolean;
  urutan: number;
  sumber: string;
  dicekPada: string;
  terverifikasi: boolean;
}

export interface SeedLaporanSimulasi {
  kantorId: string;
  kategori: "pungli" | "lambat" | "baik";
  layanan: "ktp" | "kk" | "akta" | "ijazah" | "bpjs" | "penetapan-nama";
  bulan: string;
  lamaHari: number | null;
  kisaranRp: "lt50rb" | "50-150rb" | "150-500rb" | "gt500rb" | null;
}

const TANGGAL_CEK = "2026-11-30";
const JAM_STANDAR: JamLayananRow[] = [{ hari: [1, 2, 3, 4, 5], buka: "08:00", tutup: "15:00" }];
const JAM_PN: JamLayananRow[] = [{ hari: [1, 2, 3, 4, 5], buka: "08:00", tutup: "16:00" }];

export const SEED_WILAYAH: SeedWilayah[] = [
  { id: "jakarta-pusat", nama: "Jakarta Pusat", provinsi: "DKI Jakarta", lat: -6.1805, lng: 106.8284 },
  { id: "jakarta-utara", nama: "Jakarta Utara", provinsi: "DKI Jakarta", lat: -6.1384, lng: 106.8639 },
  { id: "jakarta-barat", nama: "Jakarta Barat", provinsi: "DKI Jakarta", lat: -6.1674, lng: 106.7637 },
  { id: "jakarta-selatan", nama: "Jakarta Selatan", provinsi: "DKI Jakarta", lat: -6.261, lng: 106.815 },
  { id: "jakarta-timur", nama: "Jakarta Timur", provinsi: "DKI Jakarta", lat: -6.2215, lng: 106.9105 },
];

export const SEED_KANTOR: SeedKantor[] = [
  {
    id: "jakarta-timur-dukcapil",
    kota: "jakarta-timur",
    jenis: "dukcapil",
    nama: "Sudin Dukcapil Jakarta Timur",
    alamat: "Kantor Walikota Jakarta Timur, Jl. Dr. Sumarno No. 1, Penggilingan, Cakung",
    lat: -6.2129,
    lng: 106.944,
    jamLayanan: JAM_STANDAR,
    zonaWaktu: "Asia/Jakarta",
    layananDaring: "Sebagian layanan daring",
    tarifGratis: true,
    tarifLabel: "Rp 0",
    tarifCatatan: "Layanan dokumen kependudukan tidak dipungut biaya (UU 24/2013 Pasal 79A).",
    slaMin: 1,
    slaMax: 3,
    loket: [],
    sumber: "https://dukcapil.jakarta.go.id",
    dicekPada: TANGGAL_CEK,
    terverifikasi: false,
  },
  {
    id: "jakarta-timur-sekolah",
    kota: "jakarta-timur",
    jenis: "sekolah",
    nama: "Sudin Pendidikan Wilayah I Jakarta Timur",
    alamat: "Atau langsung ke sekolah asal yang menerbitkan ijazah",
    lat: -6.215,
    lng: 106.8695,
    jamLayanan: JAM_STANDAR,
    zonaWaktu: "Asia/Jakarta",
    layananDaring: "Luring",
    tarifGratis: true,
    tarifLabel: "Rp 0",
    tarifCatatan: "Surat keterangan dari satuan pendidikan tidak dipungut biaya (data simulasi).",
    slaMin: 3,
    slaMax: 7,
    loket: [],
    sumber: "https://disdik.jakarta.go.id",
    dicekPada: TANGGAL_CEK,
    terverifikasi: false,
  },
  {
    id: "jakarta-timur-pn",
    kota: "jakarta-timur",
    jenis: "pn",
    nama: "Pengadilan Negeri Jakarta Timur",
    alamat: "Jl. Dr. Sumarno No. 1, Penggilingan, Cakung",
    lat: -6.211,
    lng: 106.9395,
    jamLayanan: JAM_PN,
    zonaWaktu: "Asia/Jakarta",
    layananDaring: "e-Court untuk sebagian perkara",
    tarifGratis: false,
    tarifLabel: "Biaya panjar perkara",
    tarifCatatan: "Ditetapkan pengadilan; minta rinciannya tertulis.",
    slaMin: null,
    slaMax: null,
    loket: [],
    sumber: "https://pn-jakartatimur.go.id",
    dicekPada: TANGGAL_CEK,
    terverifikasi: false,
  },
  {
    id: "jakarta-timur-bpjs",
    kota: "jakarta-timur",
    jenis: "bpjs",
    nama: "BPJS Kesehatan Kantor Cabang Jakarta Timur",
    alamat: "Alamat menunggu verifikasi tim",
    lat: -6.2253,
    lng: 106.869,
    jamLayanan: JAM_STANDAR,
    zonaWaktu: "Asia/Jakarta",
    layananDaring: "Aplikasi Mobile JKN",
    tarifGratis: true,
    tarifLabel: "Rp 0",
    tarifCatatan: "Perubahan data peserta tidak dipungut biaya (data simulasi).",
    slaMin: 1,
    slaMax: 1,
    loket: [],
    sumber: "https://bpjs-kesehatan.go.id",
    dicekPada: TANGGAL_CEK,
    terverifikasi: false,
  },
  {
    id: "jakarta-selatan-dukcapil",
    kota: "jakarta-selatan",
    jenis: "dukcapil",
    nama: "Sudin Dukcapil Jakarta Selatan",
    alamat: "Kantor Walikota Jakarta Selatan, Jl. Prapanca Raya No. 9",
    lat: -6.2487,
    lng: 106.8078,
    jamLayanan: JAM_STANDAR,
    zonaWaktu: "Asia/Jakarta",
    layananDaring: "Sebagian layanan daring",
    tarifGratis: true,
    tarifLabel: "Rp 0",
    tarifCatatan: "Layanan dokumen kependudukan tidak dipungut biaya (UU 24/2013 Pasal 79A).",
    slaMin: 1,
    slaMax: 3,
    loket: [],
    sumber: "https://dukcapil.jakarta.go.id",
    dicekPada: TANGGAL_CEK,
    terverifikasi: false,
  },
  {
    id: "jakarta-selatan-sekolah",
    kota: "jakarta-selatan",
    jenis: "sekolah",
    nama: "Sudin Pendidikan Wilayah I Jakarta Selatan",
    alamat: "Atau langsung ke sekolah asal yang menerbitkan ijazah",
    lat: -6.2612,
    lng: 106.8104,
    jamLayanan: JAM_STANDAR,
    zonaWaktu: "Asia/Jakarta",
    layananDaring: "Luring",
    tarifGratis: true,
    tarifLabel: "Rp 0",
    tarifCatatan: "Surat keterangan dari satuan pendidikan tidak dipungut biaya (data simulasi).",
    slaMin: 3,
    slaMax: 7,
    loket: [],
    sumber: "https://disdik.jakarta.go.id",
    dicekPada: TANGGAL_CEK,
    terverifikasi: false,
  },
  {
    id: "jakarta-selatan-pn",
    kota: "jakarta-selatan",
    jenis: "pn",
    nama: "Pengadilan Negeri Jakarta Selatan",
    alamat: "Jl. Ampera Raya No. 133, Ragunan",
    lat: -6.2858,
    lng: 106.8206,
    jamLayanan: JAM_PN,
    zonaWaktu: "Asia/Jakarta",
    layananDaring: "e-Court untuk sebagian perkara",
    tarifGratis: false,
    tarifLabel: "Biaya panjar perkara",
    tarifCatatan: "Ditetapkan pengadilan; minta rinciannya tertulis.",
    slaMin: null,
    slaMax: null,
    loket: [],
    sumber: "https://pn-jakartaselatan.go.id",
    dicekPada: TANGGAL_CEK,
    terverifikasi: false,
  },
  {
    id: "jakarta-selatan-bpjs",
    kota: "jakarta-selatan",
    jenis: "bpjs",
    nama: "BPJS Kesehatan Kantor Cabang Jakarta Selatan",
    alamat: "Alamat menunggu verifikasi tim",
    lat: -6.244,
    lng: 106.8,
    jamLayanan: JAM_STANDAR,
    zonaWaktu: "Asia/Jakarta",
    layananDaring: "Aplikasi Mobile JKN",
    tarifGratis: true,
    tarifLabel: "Rp 0",
    tarifCatatan: "Perubahan data peserta tidak dipungut biaya (data simulasi).",
    slaMin: 1,
    slaMax: 1,
    loket: [],
    sumber: "https://bpjs-kesehatan.go.id",
    dicekPada: TANGGAL_CEK,
    terverifikasi: false,
  },
  {
    id: "jakarta-selatan-mpp",
    kota: "jakarta-selatan",
    jenis: "mpp",
    nama: "Mal Pelayanan Publik DKI Jakarta",
    alamat: "Jl. H.R. Rasuna Said Kav. C-22, Kuningan",
    lat: -6.2236,
    lng: 106.831,
    jamLayanan: JAM_STANDAR,
    zonaWaktu: "Asia/Jakarta",
    layananDaring: "Luring",
    tarifGratis: true,
    tarifLabel: "Rp 0",
    tarifCatatan: "Loket instansi di satu gedung.",
    slaMin: 1,
    slaMax: 3,
    loket: ["dukcapil", "bpjs"],
    sumber: "https://mpp.jakarta.go.id",
    dicekPada: TANGGAL_CEK,
    terverifikasi: false,
  },
];

export const SEED_BERKAS: SeedBerkasButir[] = [
  // Dukcapil
  {
    id: "dukcapil-ktp-asli",
    jenis: "dukcapil",
    jalur: null,
    kota: null,
    label: "KTP-el asli",
    keterangan: null,
    wajib: true,
    urutan: 1,
    sumber: "https://dukcapil.jakarta.go.id",
    dicekPada: TANGGAL_CEK,
    terverifikasi: false,
  },
  {
    id: "dukcapil-kk-asli",
    jenis: "dukcapil",
    jalur: null,
    kota: null,
    label: "Kartu Keluarga asli",
    keterangan: null,
    wajib: true,
    urutan: 2,
    sumber: "https://dukcapil.jakarta.go.id",
    dicekPada: TANGGAL_CEK,
    terverifikasi: false,
  },
  {
    id: "dukcapil-akta-asli",
    jenis: "dukcapil",
    jalur: null,
    kota: null,
    label: "Akta Kelahiran asli (dokumen acuan nama)",
    keterangan: "Sebagai bukti nama yang benar. Bawa aslinya untuk dicocokkan.",
    wajib: true,
    urutan: 3,
    sumber: "https://dukcapil.jakarta.go.id",
    dicekPada: TANGGAL_CEK,
    terverifikasi: false,
  },
  {
    id: "dukcapil-pendukung",
    jenis: "dukcapil",
    jalur: null,
    kota: null,
    label: "Dokumen pendukung yang memuat nama benar, misal ijazah atau surat nikah",
    keterangan: null,
    wajib: false,
    urutan: 4,
    sumber: "https://dukcapil.jakarta.go.id",
    dicekPada: TANGGAL_CEK,
    terverifikasi: false,
  },
  {
    id: "dukcapil-f102",
    jenis: "dukcapil",
    jalur: null,
    kota: null,
    label: "Formulir permohonan dari loket (F-1.02)",
    keterangan: null,
    wajib: true,
    urutan: 5,
    sumber: "https://dukcapil.jakarta.go.id",
    dicekPada: TANGGAL_CEK,
    terverifikasi: false,
  },
  {
    id: "dukcapil-sptjm",
    jenis: "dukcapil",
    jalur: null,
    kota: null,
    label: "SPTJM kebenaran data bila dokumen pendukung kurang",
    keterangan: "Surat pernyataan tanggung jawab mutlak, draf tersedia.",
    wajib: false,
    urutan: 6,
    sumber: "https://dukcapil.jakarta.go.id",
    dicekPada: TANGGAL_CEK,
    terverifikasi: false,
  },

  // Sekolah / Sudin Pendidikan
  {
    id: "sekolah-ijazah-asli",
    jenis: "sekolah",
    jalur: null,
    kota: null,
    label: "Ijazah asli yang salah tulis",
    keterangan: null,
    wajib: true,
    urutan: 1,
    sumber: "https://disdik.jakarta.go.id",
    dicekPada: TANGGAL_CEK,
    terverifikasi: false,
  },
  {
    id: "sekolah-ktp-kk",
    jenis: "sekolah",
    jalur: null,
    kota: null,
    label: "Fotokopi KTP-el dan KK yang sudah benar",
    keterangan: null,
    wajib: true,
    urutan: 2,
    sumber: "https://disdik.jakarta.go.id",
    dicekPada: TANGGAL_CEK,
    terverifikasi: false,
  },
  {
    id: "sekolah-akta",
    jenis: "sekolah",
    jalur: null,
    kota: null,
    label: "Fotokopi Akta Kelahiran",
    keterangan: null,
    wajib: true,
    urutan: 3,
    sumber: "https://disdik.jakarta.go.id",
    dicekPada: TANGGAL_CEK,
    terverifikasi: false,
  },
  {
    id: "sekolah-permohonan",
    jenis: "sekolah",
    jalur: null,
    kota: null,
    label: "Surat permohonan kepada kepala sekolah",
    keterangan: null,
    wajib: true,
    urutan: 4,
    sumber: "https://disdik.jakarta.go.id",
    dicekPada: TANGGAL_CEK,
    terverifikasi: false,
  },

  // BPJS Kesehatan
  {
    id: "bpjs-ktp",
    jenis: "bpjs",
    jalur: null,
    kota: null,
    label: "KTP-el yang sudah benar",
    keterangan: null,
    wajib: true,
    urutan: 1,
    sumber: "https://bpjs-kesehatan.go.id",
    dicekPada: TANGGAL_CEK,
    terverifikasi: false,
  },
  {
    id: "bpjs-kk",
    jenis: "bpjs",
    jalur: null,
    kota: null,
    label: "Kartu Keluarga yang sudah benar",
    keterangan: null,
    wajib: true,
    urutan: 2,
    sumber: "https://bpjs-kesehatan.go.id",
    dicekPada: TANGGAL_CEK,
    terverifikasi: false,
  },
  {
    id: "bpjs-kartu",
    jenis: "bpjs",
    jalur: null,
    kota: null,
    label: "Kartu peserta BPJS Kesehatan atau nomor peserta",
    keterangan: null,
    wajib: true,
    urutan: 3,
    sumber: "https://bpjs-kesehatan.go.id",
    dicekPada: TANGGAL_CEK,
    terverifikasi: false,
  },

  // Pengadilan Negeri
  {
    id: "pn-surat-permohonan",
    jenis: "pn",
    jalur: null,
    kota: null,
    label: "Surat permohonan penetapan ganti nama",
    keterangan: null,
    wajib: true,
    urutan: 1,
    sumber: "https://mahkamahagung.go.id",
    dicekPada: TANGGAL_CEK,
    terverifikasi: false,
  },
  {
    id: "pn-dokumen-dasar",
    jenis: "pn",
    jalur: null,
    kota: null,
    label: "Fotokopi KTP-el, KK dan Akta Kelahiran",
    keterangan: null,
    wajib: true,
    urutan: 2,
    sumber: "https://mahkamahagung.go.id",
    dicekPada: TANGGAL_CEK,
    terverifikasi: false,
  },
  {
    id: "pn-alasan-bukti",
    jenis: "pn",
    jalur: null,
    kota: null,
    label: "Alasan perubahan nama dan bukti pendukung",
    keterangan: null,
    wajib: true,
    urutan: 3,
    sumber: "https://mahkamahagung.go.id",
    dicekPada: TANGGAL_CEK,
    terverifikasi: false,
  },
  {
    id: "pn-saksi",
    jenis: "pn",
    jalur: null,
    kota: null,
    label: "Dua orang saksi yang mengenal pemohon",
    keterangan: null,
    wajib: true,
    urutan: 4,
    sumber: "https://mahkamahagung.go.id",
    dicekPada: TANGGAL_CEK,
    terverifikasi: false,
  },
];

type RawReport = [lamaHari: number, pungli?: 1];

const RAW_REPORTS: Record<
  string,
  {
    layanan: SeedLaporanSimulasi["layanan"];
    slaMax: number | null;
    rows: RawReport[];
  }
> = {
  "jakarta-timur-dukcapil": {
    layanan: "ktp",
    slaMax: 3,
    rows: [
      [3], [4], [5], [3], [4], [6], [3], [4], [5, 1], [4], [3], [4],
      [5], [3], [4], [4], [6, 1], [3], [4], [5], [3], [4], [3], [4],
    ],
  },
  "jakarta-timur-sekolah": {
    layanan: "ijazah",
    slaMax: 7,
    rows: [[5], [7], [6], [9, 1], [5], [6], [8]],
  },
  "jakarta-timur-pn": {
    layanan: "penetapan-nama",
    slaMax: null,
    rows: [[21], [28], [25]],
  },
  "jakarta-timur-bpjs": {
    layanan: "bpjs",
    slaMax: 1,
    rows: [[1], [1], [2], [1], [1], [1], [3], [1], [1]],
  },
  "jakarta-selatan-dukcapil": {
    layanan: "ktp",
    slaMax: 3,
    rows: [[2], [3], [3], [4], [2], [3], [5, 1], [3], [2], [3], [3], [4]],
  },
  "jakarta-selatan-sekolah": {
    layanan: "ijazah",
    slaMax: 7,
    rows: [[4], [6], [5], [7]],
  },
  "jakarta-selatan-pn": {
    layanan: "penetapan-nama",
    slaMax: null,
    rows: [[18], [24]],
  },
  "jakarta-selatan-bpjs": {
    layanan: "bpjs",
    slaMax: 1,
    rows: [[1], [2], [1], [1], [1]],
  },
  "jakarta-selatan-mpp": {
    layanan: "ktp",
    slaMax: 3,
    rows: [[2], [3], [2], [1], [2], [3], [2], [2]],
  },
};

export const SEED_LAPORAN_SIMULASI: SeedLaporanSimulasi[] = Object.entries(RAW_REPORTS).flatMap(
  ([kantorId, { layanan, slaMax, rows }]) =>
    rows.map(([lamaHari, pungli]) => {
      const kategori: SeedLaporanSimulasi["kategori"] = pungli
        ? "pungli"
        : slaMax !== null && lamaHari > slaMax
          ? "lambat"
          : "baik";
      return {
        kantorId,
        kategori,
        layanan,
        bulan: "2026-11",
        lamaHari,
        kisaranRp: pungli ? "50-150rb" : null,
      };
    }),
);
