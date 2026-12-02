import type { AppConfig } from "../config.js";
import type { StatusIndeks } from "./contract.js";

export interface LaporanRingkas {
  kategori: string;
  lamaHari: number | null;
  simulasi: boolean;
}

export interface Indeks {
  n: number;
  rataHari: number | null;
  persenTidakDiminta: number | null;
  status: StatusIndeks;
  simulasi: boolean;
}

/** Hitung agregat indeks warga dari laporan berstatus tayang. */
export function hitungIndeks(
  rows: readonly LaporanRingkas[],
  slaMax: number | null,
  config: Pick<AppConfig, "indeksMinLaporan" | "indeksAmbangBebasPungli">,
): Indeks {
  const n = rows.length;
  const simulasi = rows.some((r) => r.simulasi);
  if (n < config.indeksMinLaporan) {
    return {
      n,
      rataHari: null,
      persenTidakDiminta: null,
      status: "kurang-data",
      simulasi,
    };
  }

  let totalHari = 0;
  let nHari = 0;
  let tidakDiminta = 0;
  for (const row of rows) {
    if (row.lamaHari !== null) {
      totalHari += row.lamaHari;
      nHari += 1;
    }
    if (row.kategori !== "pungli") {
      tidakDiminta += 1;
    }
  }

  const rataHari = nHari > 0 ? Math.round((totalHari / nHari) * 10) / 10 : null;
  const persenTidakDiminta = Math.round((100 * tidakDiminta) / n);
  const tepat = slaMax === null || rataHari === null || rataHari <= slaMax;
  const status: StatusIndeks =
    persenTidakDiminta >= config.indeksAmbangBebasPungli && tepat ? "sesuai" : "perhatian";

  return {
    n,
    rataHari,
    persenTidakDiminta,
    status,
    simulasi,
  };
}

export interface JakartaParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  dateStr: string;
  hourBucket: string;
}

const jakartaFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Jakarta",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

export function getJakartaParts(now: Date = new Date()): JakartaParts {
  const parts = jakartaFormatter.formatToParts(now);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "00";
  const yearStr = get("year");
  const monthStr = get("month");
  const dayStr = get("day");
  const rawHour = get("hour");
  const hourStr = rawHour === "24" ? "00" : rawHour;
  const minStr = get("minute");
  const secStr = get("second");

  return {
    year: Number(yearStr),
    month: Number(monthStr),
    day: Number(dayStr),
    hour: Number(hourStr),
    minute: Number(minStr),
    second: Number(secStr),
    dateStr: `${yearStr}-${monthStr}-${dayStr}`,
    hourBucket: `${yearStr}-${monthStr}-${dayStr}T${hourStr}`,
  };
}

/** Cek bulan kunjungan (YYYY-MM) dalam rentang bulan ini s.d. 12 bulan terakhir (WIB). */
export function isBulanValid(bulan: string, now: Date = new Date()): boolean {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(bulan);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const current = getJakartaParts(now);
  const diffMonths = (current.year - year) * 12 + (current.month - month);
  return diffMonths >= 0 && diffMonths <= 12;
}
