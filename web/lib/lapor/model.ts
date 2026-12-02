/*
 * Model laporan warga, mengikuti plan/api/openapi.yaml (LaporanBaru, Indeks) dan plan/04 §3–4.
 * Modul murni: tanpa React, tanpa API browser. Dipakai wizard Lapor dan mock API.
 */
import type { OfficeKind } from "../rules";

export type KategoriLaporan = "pungli" | "lambat" | "baik";
export type KisaranRp = "lt50rb" | "50-150rb" | "150-500rb" | "gt500rb";
export type Layanan = "ktp" | "kk" | "akta" | "ijazah" | "bpjs" | "penetapan-nama";
export type StatusIndeks = "sesuai" | "perhatian" | "kurang-data";

export interface Indeks {
  n: number;
  rataHari: number | null;
  persenTidakDiminta: number | null;
  status: StatusIndeks;
  simulasi: boolean;
}

export interface LaporanBaru {
  kantorId: string;
  kategori: KategoriLaporan;
  layanan: Layanan;
  bulan: string;
  lamaHari: number | null;
  kisaranRp: KisaranRp | null;
  turnstileToken: string;
}

export const KATEGORI: { id: KategoriLaporan; judul: string; sub: string }[] = [
  { id: "pungli", judul: "Diminta bayar / pungli", sub: "Ada yang meminta uang untuk layanan gratis." },
  { id: "lambat", judul: "Lebih lama dari janji", sub: "Proses melewati waktu resmi." },
  { id: "baik", judul: "Layanan baik", sub: "Sesuai janji, tanpa biaya tambahan." },
];

export const LAYANAN_LABEL: Record<Layanan, string> = {
  ktp: "Pembetulan KTP",
  kk: "KK",
  akta: "Akta",
  ijazah: "Ijazah",
  bpjs: "BPJS",
  "penetapan-nama": "Penetapan nama",
};

/** Frasa layanan di dalam kalimat draf SP4N-LAPOR!. */
const LAYANAN_FRASA: Record<Layanan, string> = {
  ktp: "pembetulan nama KTP-el",
  kk: "pembetulan nama di Kartu Keluarga",
  akta: "pembetulan nama di Akta Kelahiran",
  ijazah: "surat keterangan kesalahan penulisan nama di ijazah",
  bpjs: "perubahan data nama peserta BPJS Kesehatan",
  "penetapan-nama": "permohonan penetapan ganti nama",
};

/** Layanan yang sah per jenis kantor (plan/04 §3). */
export const LAYANAN_SAH: Record<OfficeKind, Layanan[]> = {
  dukcapil: ["ktp", "kk", "akta"],
  sekolah: ["ijazah"],
  bpjs: ["bpjs"],
  pn: ["penetapan-nama"],
  mpp: ["ktp", "kk", "akta", "bpjs"],
};

export const KISARAN: { id: KisaranRp; label: string; frasa: string }[] = [
  { id: "lt50rb", label: "< Rp 50 rb", frasa: "kurang dari Rp 50.000" },
  { id: "50-150rb", label: "Rp 50–150 rb", frasa: "Rp 50.000–150.000" },
  { id: "150-500rb", label: "Rp 150–500 rb", frasa: "Rp 150.000–500.000" },
  { id: "gt500rb", label: "> Rp 500 rb", frasa: "lebih dari Rp 500.000" },
];

const NAMA_BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

export function labelBulan(nilai: string): string {
  const [y, m] = nilai.split("-").map(Number);
  return `${NAMA_BULAN[(m ?? 1) - 1]} ${y}`;
}

/** Bulan kunjungan yang boleh dipilih: bulan ini dan 11 bulan sebelumnya, terbaru dulu. */
export function bulanPilihan(hariIni: Date, jumlah = 12): { nilai: string; label: string }[] {
  const out: { nilai: string; label: string }[] = [];
  for (let i = 0; i < jumlah; i++) {
    const d = new Date(hariIni.getFullYear(), hariIni.getMonth() - i, 1);
    const nilai = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    out.push({ nilai, label: labelBulan(nilai) });
  }
  return out;
}

/** Tanggal lokal YYYY-MM-DD, untuk batas satu laporan per kantor per hari. */
export function tanggalLokal(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Kolom yang belum sesuai aturan kontrak, atau null bila laporan sah. Batas waktu bulan dicek terpisah. */
export function kolomTidakSah(l: Omit<LaporanBaru, "turnstileToken">, jenis: OfficeKind): keyof LaporanBaru | null {
  if (!KATEGORI.some((k) => k.id === l.kategori)) return "kategori";
  if (!LAYANAN_SAH[jenis].includes(l.layanan)) return "layanan";
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(l.bulan)) return "bulan";
  if (l.kategori === "pungli") {
    if (!KISARAN.some((k) => k.id === l.kisaranRp)) return "kisaranRp";
    if (l.lamaHari !== null && !hariSah(l.lamaHari)) return "lamaHari";
  } else {
    if (l.kisaranRp !== null) return "kisaranRp";
    if (l.lamaHari === null || !hariSah(l.lamaHari)) return "lamaHari";
  }
  return null;
}

const hariSah = (n: number) => Number.isInteger(n) && n >= 0 && n <= 365;

/** Agregat mentah satu kantor; bentuk penyimpanan mock, bukan bagian kontrak. */
export interface Agregat {
  n: number;
  pungli: number;
  nHari: number;
  totalHari: number;
  simulasi: boolean;
}

/** Rumus indeks plan/04 §4.3. */
export function hitungIndeks(a: Agregat, slaMax: number | null, minLaporan = 5, ambang = 90): Indeks {
  if (a.n < minLaporan) return { n: a.n, rataHari: null, persenTidakDiminta: null, status: "kurang-data", simulasi: a.simulasi };
  const rataHari = a.nHari ? Math.round((a.totalHari / a.nHari) * 10) / 10 : null;
  const persenTidakDiminta = Math.round((100 * (a.n - a.pungli)) / a.n);
  const tepat = slaMax === null || rataHari === null || rataHari <= slaMax;
  return { n: a.n, rataHari, persenTidakDiminta, status: persenTidakDiminta >= ambang && tepat ? "sesuai" : "perhatian", simulasi: a.simulasi };
}

export function tambahLaporan(a: Agregat, l: Pick<LaporanBaru, "kategori" | "lamaHari">): Agregat {
  return {
    n: a.n + 1,
    pungli: a.pungli + (l.kategori === "pungli" ? 1 : 0),
    nHari: a.nHari + (l.lamaHari === null ? 0 : 1),
    totalHari: a.totalHari + (l.lamaHari ?? 0),
    simulasi: a.simulasi,
  };
}

interface KantorDraf {
  nama: string;
  tarif: string;
  slaHari: [number, number] | null;
}

/**
 * Draf SP4N-LAPOR! yang disusun di browser. Tidak memuat nama pelapor atau petugas;
 * warga melengkapi sendiri di lapor.go.id bila mau.
 */
export function drafSp4n(l: Omit<LaporanBaru, "turnstileToken">, k: KantorDraf): string {
  const awal = `Pada ${labelBulan(l.bulan)} saya mengurus ${LAYANAN_FRASA[l.layanan]} di ${k.nama}.`;
  const janji = k.slaHari ? (k.slaHari[0] === k.slaHari[1] ? `${k.slaHari[0]} hari kerja` : `${k.slaHari[0]}–${k.slaHari[1]} hari kerja`) : null;
  if (l.kategori === "pungli") {
    const kisaran = KISARAN.find((x) => x.id === l.kisaranRp)?.frasa ?? "sejumlah uang";
    const tarif = k.tarif === "Rp 0" ? "padahal layanan ini tidak dipungut biaya" : `di luar tarif resmi (${k.tarif.toLowerCase()})`;
    return `${awal} Saya diminta membayar sekitar ${kisaran}, ${tarif}. Mohon ditindaklanjuti.`;
  }
  const hari = `${l.lamaHari} hari`;
  if (l.kategori === "lambat") {
    return `${awal} Prosesnya memakan waktu ${hari}${janji ? `, lebih lama dari janji layanan ${janji}` : ""}. Mohon ditindaklanjuti.`;
  }
  return `${awal} Prosesnya selesai dalam ${hari}${janji ? `, sesuai janji layanan ${janji}` : ""}, tanpa biaya tambahan. Terima kasih atas pelayanannya.`;
}
