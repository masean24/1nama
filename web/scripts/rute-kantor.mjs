/*
 * Pra-hitung rute jalan antarkantor untuk peta di /cek/rute.
 *
 * Membaca koordinat LOKASI di lib/data/kantor.ts, lalu meminta rute mobil untuk setiap pasangan kantor
 * dalam satu kota ke server demo OSRM (data OpenStreetMap). Hasilnya disimpan di lib/data/rute-kantor.json
 * sehingga web tidak pernah memanggil layanan rute saat dipakai warga.
 * Yang dikirim hanya koordinat kantor publik; tidak ada data warga.
 *
 * Jalankan ulang setelah koordinat kantor berubah:  npm run rute
 */
import { readFile, writeFile } from "node:fs/promises";

const OSRM = "https://router.project-osrm.org/route/v1/driving";
const SUMBER_KANTOR = new URL("../lib/data/kantor.ts", import.meta.url);
const KELUARAN = new URL("../lib/data/rute-kantor.json", import.meta.url);

const teks = await readFile(SUMBER_KANTOR, "utf8");
const blok = teks.match(/const LOKASI[^{]*\{([\s\S]*?)\n\};/);
if (!blok) throw new Error("Blok LOKASI tidak ditemukan di lib/data/kantor.ts");

const lokasi = [...blok[1].matchAll(/"([a-z-]+)":\s*\[(-?[\d.]+),\s*(-?[\d.]+)\]/g)].map(([, id, lat, lng]) => ({
  id,
  lat: Number(lat),
  lng: Number(lng),
}));
if (!lokasi.length) throw new Error("Tidak ada koordinat di blok LOKASI");

const kotaDari = (id) => id.slice(0, id.lastIndexOf("-"));
const perKota = Map.groupBy(lokasi, (k) => kotaDari(k.id));
// MPP DKI dipakai warga semua kota (Rute Hemat), jadi ikut dihitung di setiap kota.
const mpp = lokasi.filter((k) => k.id.endsWith("-mpp"));
for (const [kota, daftar] of perKota) {
  for (const m of mpp) if (!daftar.includes(m)) daftar.push(m);
  perKota.set(kota, daftar);
}

const jeda = (ms) => new Promise((r) => setTimeout(r, ms));
const rute = {};

for (const [kota, daftar] of perKota) {
  const urut = [...daftar].sort((a, b) => a.id.localeCompare(b.id));
  for (let i = 0; i < urut.length; i++) {
    for (let j = i + 1; j < urut.length; j++) {
      const a = urut[i];
      const b = urut[j];
      const url = `${OSRM}/${a.lng},${a.lat};${b.lng},${b.lat}?overview=full&geometries=polyline`;
      const res = await fetch(url, { headers: { "User-Agent": "satu-nama-prototipe/0.1" } });
      if (!res.ok) throw new Error(`${a.id} → ${b.id}: HTTP ${res.status}`);
      const json = await res.json();
      const r = json.routes?.[0];
      if (json.code !== "Ok" || !r) throw new Error(`${a.id} → ${b.id}: ${json.code}`);
      rute[`${a.id}|${b.id}`] = { jarakM: Math.round(r.distance), durasiS: Math.round(r.duration), garis: r.geometry };
      console.log(`${kota}: ${a.id} → ${b.id}  ${(r.distance / 1000).toFixed(1)} km`);
      await jeda(1100); // server demo OSRM: paling banyak 1 permintaan per detik
    }
  }
}

const hasil = {
  sumber: "OSRM (router.project-osrm.org), data © kontributor OpenStreetMap, profil mobil",
  dibuat: new Date().toISOString().slice(0, 10),
  catatan: "Kunci 'a|b' dengan a < b; arah sebaliknya memakai garis yang sama dibalik. Garis: polyline terenkode presisi 5.",
  rute,
};
await writeFile(KELUARAN, `${JSON.stringify(hasil, null, 2)}\n`);
console.log(`Tersimpan ${Object.keys(rute).length} rute di lib/data/rute-kantor.json`);
