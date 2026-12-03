/*
 * Rute jalan antarkantor untuk peta /cek/rute. Murni: tanpa React, Leaflet, atau API browser.
 * Garis jalan dipra-hitung oleh scripts/rute-kantor.mjs (OSRM, data OpenStreetMap), jadi tidak ada
 * panggilan ke layanan rute saat dipakai. Lokasi warga tidak pernah masuk ke sini.
 */
import data from "../data/rute-kantor.json";

export type Titik = [number, number];

export interface Ruas {
  dari: string;
  ke: string;
  jarakM: number;
  durasiS: number;
  titik: Titik[];
}

export const SUMBER_RUTE = { sumber: data.sumber, dibuat: data.dibuat };

const RUTE: Record<string, { jarakM: number; durasiS: number; garis: string }> = data.rute;

/** Dekoder polyline terenkode (algoritme Google, presisi 5) menjadi [lat, lng]. */
export function dekodePolyline(garis: string, presisi = 5): Titik[] {
  const faktor = 10 ** presisi;
  const hasil: Titik[] = [];
  let i = 0;
  let lat = 0;
  let lng = 0;
  const bacaAngka = () => {
    let geser = 0;
    let nilai = 0;
    let b: number;
    do {
      b = garis.charCodeAt(i++) - 63;
      nilai |= (b & 0x1f) << geser;
      geser += 5;
    } while (b >= 0x20);
    return nilai & 1 ? ~(nilai >> 1) : nilai >> 1;
  };
  while (i < garis.length) {
    lat += bacaAngka();
    lng += bacaAngka();
    hasil.push([lat / faktor, lng / faktor]);
  }
  return hasil;
}

/** Ruas jalan dari satu kantor ke kantor lain; null bila belum dipra-hitung (misalnya beda kota). */
export function ruasAntara(dari: string, ke: string): Ruas | null {
  if (dari === ke) return null;
  const maju = dari < ke;
  const r = RUTE[maju ? `${dari}|${ke}` : `${ke}|${dari}`];
  if (!r) return null;
  const titik = dekodePolyline(r.garis);
  return { dari, ke, jarakM: r.jarakM, durasiS: r.durasiS, titik: maju ? titik : titik.reverse() };
}

/**
 * Ruas berurutan untuk daftar kantor yang dikunjungi. Kantor yang sama berturut-turut dilewati.
 * Pasangan tanpa data rute menghasilkan null agar peta bisa menggambar garis lurus sebagai cadangan.
 */
export function ruteUrut(kantorId: string[]): ({ dari: string; ke: string } & ({ ruas: Ruas } | { ruas: null }))[] {
  const unik = kantorId.filter((id, i) => id !== kantorId[i - 1]);
  return unik.slice(1).map((ke, i) => ({ dari: unik[i]!, ke, ruas: ruasAntara(unik[i]!, ke) }));
}

export function formatJarak(m: number): string {
  return m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toLocaleString("id-ID", { maximumFractionDigits: 1 })} km`;
}

/** Waktu berkendara tanpa macet, dibulatkan ke 5 menit, minimal 5 menit. */
export function formatDurasi(s: number): string {
  const menit = Math.max(5, Math.round(s / 300) * 5);
  if (menit < 60) return `${menit} menit`;
  const jam = Math.floor(menit / 60);
  const sisa = menit % 60;
  return sisa ? `${jam} jam ${sisa} menit` : `${jam} jam`;
}

/**
 * Tautan Google Maps Directions (URL publik, tanpa API key): kantor terakhir jadi tujuan,
 * kantor sebelumnya jadi titik singgah berurutan. Titik awal sengaja dikosongkan agar Google Maps
 * memakai lokasi perangkat di sisi warga; Satu Nama tidak membaca atau mengirim lokasi itu.
 */
export function tautanGoogleMaps(titik: Titik[]): string | null {
  if (!titik.length) return null;
  const fmt = ([lat, lng]: Titik) => `${lat},${lng}`;
  const p = new URLSearchParams({ api: "1", destination: fmt(titik[titik.length - 1]!), travelmode: "driving" });
  if (titik.length > 1) p.set("waypoints", titik.slice(0, -1).map(fmt).join("|"));
  return `https://www.google.com/maps/dir/?${p.toString()}`;
}
