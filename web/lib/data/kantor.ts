import type { OfficeKind } from "@/lib/rules";

/*
 * DATA SIMULASI untuk prototipe (docs/05). Setiap kantor verified:false sampai tim memeriksa sumber resminya.
 * Nanti diganti GET /v1/kantor (plan/api/openapi.yaml); bentuknya sengaja dekat dengan kontrak.
 * Tarif Rp 0 untuk layanan Dukcapil mengikuti UU 24/2013 Pasal 79A.
 */

export const KOTA = [
  { id: "jakarta-pusat", label: "Jakarta Pusat" },
  { id: "jakarta-utara", label: "Jakarta Utara" },
  { id: "jakarta-barat", label: "Jakarta Barat" },
  { id: "jakarta-selatan", label: "Jakarta Selatan" },
  { id: "jakarta-timur", label: "Jakarta Timur" },
] as const;

export type KotaId = (typeof KOTA)[number]["id"];

export interface Kantor {
  id: string;
  jenis: OfficeKind;
  nama: string;
  alamat: string;
  jam: string;
  layananDaring: string;
  slaHari: [number, number];
  tarif: string;
  catatanTarif: string;
  loket?: OfficeKind[];
  verified: false;
  sumber: string;
  dicekPada: string;
  /** [lat, lng] dari prototype/js/data.js; simulasi sampai diverifikasi lewat OpenStreetMap (docs/05). */
  lokasi: [number, number];
}

type KantorTanpaLokasi = Omit<Kantor, "lokasi">;

const LOKASI: Record<string, [number, number]> = {
  "jakarta-timur-dukcapil": [-6.2129, 106.944],
  "jakarta-timur-sekolah": [-6.215, 106.8695],
  "jakarta-timur-pn": [-6.211, 106.9395],
  "jakarta-timur-bpjs": [-6.2253, 106.869],
  "jakarta-selatan-dukcapil": [-6.2487, 106.8078],
  "jakarta-selatan-sekolah": [-6.2612, 106.8104],
  "jakarta-selatan-pn": [-6.2858, 106.8206],
  "jakarta-selatan-bpjs": [-6.244, 106.8],
  "jakarta-selatan-mpp": [-6.2236, 106.831],
};

const denganLokasi = (daftar: KantorTanpaLokasi[]): Kantor[] => daftar.map((k) => ({ ...k, lokasi: LOKASI[k.id]! }));

export const JENIS_LABEL: Record<OfficeKind, string> = {
  dukcapil: "Dukcapil",
  sekolah: "Sekolah / Sudin Pendidikan",
  pn: "Pengadilan Negeri",
  bpjs: "BPJS Kesehatan",
  mpp: "Mal Pelayanan Publik",
};

const SUMBER = "Data simulasi prototipe";
const CEK = "2026-11-30";

const MPP: KantorTanpaLokasi = {
  id: "jakarta-selatan-mpp",
  jenis: "mpp",
  nama: "Mal Pelayanan Publik DKI Jakarta",
  alamat: "Jl. H.R. Rasuna Said Kav. C-22, Kuningan",
  jam: "Sen–Jum 08.00–15.00",
  layananDaring: "Luring",
  slaHari: [1, 3],
  tarif: "Rp 0",
  catatanTarif: "Loket instansi di satu gedung.",
  loket: ["dukcapil", "bpjs"],
  verified: false,
  sumber: SUMBER,
  dicekPada: CEK,
};

function kantorKota(slug: string, label: string, alamatDukcapil: string, alamatPn: string): Kantor[] {
  return denganLokasi([
    {
      id: `${slug}-dukcapil`,
      jenis: "dukcapil",
      nama: `Sudin Dukcapil ${label}`,
      alamat: alamatDukcapil,
      jam: "Sen–Jum 08.00–15.00",
      layananDaring: "Sebagian layanan daring",
      slaHari: [1, 3],
      tarif: "Rp 0",
      catatanTarif: "Layanan dokumen kependudukan tidak dipungut biaya (UU 24/2013 Pasal 79A).",
      verified: false,
      sumber: SUMBER,
      dicekPada: CEK,
    },
    {
      id: `${slug}-sekolah`,
      jenis: "sekolah",
      nama: `Sudin Pendidikan Wilayah I ${label}`,
      alamat: "Atau langsung ke sekolah asal yang menerbitkan ijazah",
      jam: "Sen–Jum 08.00–15.00",
      layananDaring: "Luring",
      slaHari: [3, 7],
      tarif: "Rp 0",
      catatanTarif: "Surat keterangan dari satuan pendidikan tidak dipungut biaya (data simulasi).",
      verified: false,
      sumber: SUMBER,
      dicekPada: CEK,
    },
    {
      id: `${slug}-pn`,
      jenis: "pn",
      nama: `Pengadilan Negeri ${label}`,
      alamat: alamatPn,
      jam: "Sen–Jum 08.00–16.00",
      layananDaring: "e-Court untuk sebagian perkara",
      slaHari: [14, 30],
      tarif: "Biaya panjar perkara",
      catatanTarif: "Ditetapkan pengadilan; minta rinciannya tertulis.",
      verified: false,
      sumber: SUMBER,
      dicekPada: CEK,
    },
    {
      id: `${slug}-bpjs`,
      jenis: "bpjs",
      nama: `BPJS Kesehatan Kantor Cabang ${label}`,
      alamat: "Alamat menunggu verifikasi tim",
      jam: "Sen–Jum 08.00–15.00",
      layananDaring: "Aplikasi Mobile JKN",
      slaHari: [1, 1],
      tarif: "Rp 0",
      catatanTarif: "Perubahan data peserta tidak dipungut biaya (data simulasi).",
      verified: false,
      sumber: SUMBER,
      dicekPada: CEK,
    },
    MPP,
  ]);
}

const KANTOR: Partial<Record<KotaId, Kantor[]>> = {
  "jakarta-timur": kantorKota(
    "jakarta-timur",
    "Jakarta Timur",
    "Kantor Walikota Jakarta Timur, Jl. Dr. Sumarno No. 1, Penggilingan, Cakung",
    "Jl. Dr. Sumarno No. 1, Penggilingan, Cakung",
  ),
  "jakarta-selatan": kantorKota(
    "jakarta-selatan",
    "Jakarta Selatan",
    "Kantor Walikota Jakarta Selatan, Jl. Prapanca Raya No. 9",
    "Jl. Ampera Raya No. 133, Ragunan",
  ),
};

/** Kantor per kota. Kota tanpa data mengembalikan null; UI menampilkan "data belum tersedia". */
export function kantorDi(kota: KotaId): Kantor[] | null {
  return KANTOR[kota] ?? null;
}

export function kantorJenis(kota: KotaId, jenis: OfficeKind): Kantor | null {
  return kantorDi(kota)?.find((k) => k.jenis === jenis) ?? null;
}

/** Semua kantor per kota, tanpa duplikat (MPP DKI dipakai bersama dan hanya muncul sekali). */
export function semuaKantor(): { kota: KotaId; kantor: Kantor[] }[] {
  const dilihat = new Set<string>();
  return (Object.keys(KANTOR) as KotaId[]).map((kota) => ({
    kota,
    kantor: (KANTOR[kota] ?? []).filter((k) => {
      if (dilihat.has(k.id)) return false;
      dilihat.add(k.id);
      return true;
    }),
  }));
}

export function kantorById(id: string | null | undefined): Kantor | null {
  if (!id) return null;
  for (const daftar of Object.values(KANTOR)) {
    const k = daftar?.find((x) => x.id === id);
    if (k) return k;
  }
  return null;
}

/** Indeks warga simulasi (dihitung dari baris laporan di prototipe). ID mengikuti kontrak: <kota>-<jenis>. */
export const INDEKS_SIMULASI: Record<string, { laporan: number; rataHari: number; tanpaBayarPersen: number }> = {
  "jakarta-timur-dukcapil": { laporan: 24, rataHari: 4.0, tanpaBayarPersen: 92 },
  "jakarta-timur-sekolah": { laporan: 7, rataHari: 6.6, tanpaBayarPersen: 86 },
  "jakarta-timur-bpjs": { laporan: 9, rataHari: 1.3, tanpaBayarPersen: 100 },
  "jakarta-selatan-mpp": { laporan: 8, rataHari: 2.1, tanpaBayarPersen: 100 },
  "jakarta-selatan-dukcapil": { laporan: 12, rataHari: 3.1, tanpaBayarPersen: 92 },
};

export const CHECKLIST: Record<Exclude<OfficeKind, "mpp">, string[]> = {
  dukcapil: [
    "KTP-el asli",
    "Kartu Keluarga asli",
    "Akta Kelahiran asli (dokumen acuan nama)",
    "Dokumen pendukung yang memuat nama benar, misal ijazah atau surat nikah",
    "Formulir permohonan dari loket (F-1.02)",
    "SPTJM kebenaran data bila dokumen pendukung kurang",
  ],
  sekolah: [
    "Ijazah asli yang salah tulis",
    "Fotokopi KTP-el dan KK yang sudah benar",
    "Fotokopi Akta Kelahiran",
    "Surat permohonan kepada kepala sekolah",
  ],
  bpjs: ["KTP-el yang sudah benar", "Kartu Keluarga yang sudah benar", "Kartu peserta BPJS Kesehatan atau nomor peserta"],
  pn: [
    "Surat permohonan penetapan ganti nama",
    "Fotokopi KTP-el, KK dan Akta Kelahiran",
    "Alasan perubahan nama dan bukti pendukung",
    "Dua orang saksi yang mengenal pemohon",
  ],
};
