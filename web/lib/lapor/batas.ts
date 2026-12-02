/*
 * Batas satu laporan per kantor per hari di perangkat ini (plan/03 §6, kunci satunama:v1:lapor-terakhir).
 * Isinya hanya ID kantor dan tanggal; entri lebih tua dari 2 hari dibersihkan saat ditulis.
 */
import { tanggalLokal } from "./model";

const KUNCI = "satunama:v1:lapor-terakhir";

function baca(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(KUNCI) ?? "{}");
  } catch {
    return {};
  }
}

export function sudahLaporHariIni(kantorId: string, hariIni = new Date()): boolean {
  return baca()[kantorId] === tanggalLokal(hariIni);
}

export function catatLapor(kantorId: string, hariIni = new Date()) {
  const batas = tanggalLokal(new Date(hariIni.getFullYear(), hariIni.getMonth(), hariIni.getDate() - 2));
  const sisa = Object.fromEntries(Object.entries(baca()).filter(([, tgl]) => tgl > batas));
  try {
    localStorage.setItem(KUNCI, JSON.stringify({ ...sisa, [kantorId]: tanggalLokal(hariIni) }));
  } catch {
    /* diblokir: batas server tetap berlaku */
  }
}
