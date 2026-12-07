/*
 * Menulis plan/api/seed-kantor-dki.json: kantor dengan data nyata (simulasi: false) dalam bentuk skema Kantor
 * di plan/api/openapi.yaml, tanpa kolom indeks (dihitung backend dari laporan). Untuk dimasukkan teman backend
 * ke basis data GET /v1/kantor. Kantor simulasi (Jakarta Timur, Jakarta Selatan, MPP) sudah ada di staging.
 *
 * Jalankan setelah lib/data/kantor.ts berubah:  npm run seed
 */
import { writeFile } from "node:fs/promises";
import { semuaKantor, type Kantor } from "../lib/data/kantor.ts";

const KELUARAN = new URL("../../plan/api/seed-kantor-dki.json", import.meta.url);

type Jam = { hari: number[]; buka: string; tutup: string };

/** Jam dari situs resmi, dalam bentuk kontrak. Kantor lain memakai jam umum yang masih perkiraan. */
const JAM_RESMI: Record<string, Jam[]> = {
  "jakarta-pusat-dukcapil": [
    { hari: [1, 2, 3, 4], buka: "07:30", tutup: "16:00" },
    { hari: [5], buka: "07:30", tutup: "16:30" },
  ],
  "jakarta-pusat-pn": [
    { hari: [1, 2, 3, 4], buka: "08:30", tutup: "16:00" },
    { hari: [5], buka: "08:30", tutup: "16:30" },
  ],
  "jakarta-utara-pn": [
    { hari: [1, 2, 3, 4], buka: "08:00", tutup: "15:30" },
    { hari: [5], buka: "07:30", tutup: "15:30" },
  ],
  "jakarta-barat-pn": [
    { hari: [1, 2, 3, 4], buka: "08:00", tutup: "16:30" },
    { hari: [5], buka: "08:00", tutup: "17:00" },
  ],
  "jakarta-timur-dukcapil": [
    { hari: [1, 2, 3, 4], buka: "07:30", tutup: "16:00" },
    { hari: [5], buka: "07:30", tutup: "16:30" },
  ],
  "jakarta-timur-pn": [
    { hari: [1, 2, 3, 4], buka: "08:00", tutup: "15:30" },
    { hari: [5], buka: "07:30", tutup: "15:30" },
  ],
  "jakarta-selatan-dukcapil": [
    { hari: [1, 2, 3, 4], buka: "07:30", tutup: "16:00" },
    { hari: [5], buka: "07:30", tutup: "16:30" },
  ],
  "jakarta-selatan-pn": [
    { hari: [1, 2, 3, 4], buka: "08:30", tutup: "16:00" },
    { hari: [5], buka: "08:30", tutup: "16:30" },
  ],
  "jakarta-selatan-mpp": [
    { hari: [1, 2, 3, 4], buka: "07:30", tutup: "16:00" },
    { hari: [5], buka: "07:30", tutup: "16:30" },
  ],
};
const JAM_UMUM: Jam[] = [{ hari: [1, 2, 3, 4, 5], buka: "08:00", tutup: "15:00" }];

const keKontrak = (k: Kantor, kota: string) => ({
  id: k.id,
  kota,
  jenis: k.jenis,
  nama: k.nama,
  alamat: k.alamat,
  lokasi: { lat: k.lokasi[0], lng: k.lokasi[1] },
  jamLayanan: JAM_RESMI[k.id] ?? JAM_UMUM,
  zonaWaktu: "Asia/Jakarta",
  layananDaring: k.layananDaring,
  tarif: { gratis: k.tarif === "Rp 0", label: k.tarif, catatan: k.catatanTarif },
  sla: k.jenis === "pn" ? null : { min: k.slaHari[0], max: k.slaHari[1], satuan: "hari-kerja" },
  loket: k.loket ?? [],
  sumber: k.sumber,
  dicekPada: k.dicekPada,
  terverifikasi: k.terverifikasi,
  transit: k.transit.map((t) => ({
    nama: t.nama,
    moda: t.moda,
    rute: t.rute,
    lokasi: { lat: t.lokasi[0], lng: t.lokasi[1] },
    jarakM: t.jarakM,
  })),
});

const data = semuaKantor().flatMap(({ kota, kantor }) => kantor.filter((k) => !k.simulasi).map((k) => keKontrak(k, kota)));

const hasil = {
  catatan:
    "Kantor baru untuk Jakarta Pusat, Utara, dan Barat (plan/08 K-11), bentuk skema Kantor tanpa indeks. " +
    "Semua terverifikasi:false: alamat dan lokasi dari situs resmi atau OpenStreetMap, sedangkan jam (kecuali yang " +
    "tertulis di JAM_RESMI), waktu proses, dan tarif masih perkiraan. MPP bersama memakai jakarta-selatan-mpp yang sudah ada.",
  dibuat: new Date().toISOString().slice(0, 10),
  data,
};
await writeFile(KELUARAN, `${JSON.stringify(hasil, null, 2)}\n`);
console.log(`Tersimpan ${data.length} kantor di plan/api/seed-kantor-dki.json`);
