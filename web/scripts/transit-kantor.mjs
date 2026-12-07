/*
 * Ekstraksi titik transportasi umum terdekat untuk semua kantor DKI Jakarta:
 * - Halte & bus stop TransJakarta + koridor aktif dari GTFS resmi TransJakarta (CC BY 4.0)
 * - Stasiun KRL, MRT, dan LRT dari OpenStreetMap Overpass (dengan cadangan terkurasi bila cermin sibuk)
 *
 * Hasil disimpan statis ke lib/data/transit-kantor.json agar aplikasi tidak memanggil API eksternal saat dipakai warga.
 * Jalankan ulang setelah koordinat kantor berubah:  npm run transit
 */
import { readFile, writeFile } from "node:fs/promises";
import { inflateRawSync } from "node:zlib";

const GTFS_URL = "https://gtfs.transjakarta.co.id/files/file_gtfs.zip";
const OVERPASS_URLS = [
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
];
const SUMBER_KANTOR = new URL("../lib/data/kantor.ts", import.meta.url);
const KELUARAN = new URL("../lib/data/transit-kantor.json", import.meta.url);

const RADIUS_MAKS_M = 1500;
const MAKS_TITIK_PER_KANTOR = 3;
const MAKS_RUTE_PER_TITIK = 6;
const BBOX_DKI = { minLat: -6.4, maxLat: -6.05, minLng: 106.65, maxLng: 107.02 };

/** Cadangan stasiun rel utama DKI Jakarta bila server Overpass tidak merespons. */
const CADANGAN_STASIUN = [
  { nama: "Stasiun Tanah Abang", moda: "krl", rute: ["KRL Tanah Abang–Rangkasbitung", "KRL Cikarang"], lat: -6.18569, lng: 106.81089 },
  { nama: "Stasiun Gambir", moda: "krl", rute: ["KRL Bogor", "KA Jarak Jauh"], lat: -6.17665, lng: 106.83063 },
  { nama: "Stasiun Gondangdia", moda: "krl", rute: ["KRL Bogor"], lat: -6.18588, lng: 106.83254 },
  { nama: "Stasiun Juanda", moda: "krl", rute: ["KRL Bogor"], lat: -6.16667, lng: 106.83044 },
  { nama: "Stasiun Kemayoran", moda: "krl", rute: ["KRL Cikarang"], lat: -6.16143, lng: 106.84145 },
  { nama: "Stasiun Pasar Senen", moda: "krl", rute: ["KRL Cikarang"], lat: -6.17433, lng: 106.8444 },
  { nama: "Stasiun Manggarai", moda: "krl", rute: ["KRL Bogor", "KRL Cikarang"], lat: -6.20989, lng: 106.85023 },
  { nama: "Stasiun Cikini", moda: "krl", rute: ["KRL Bogor"], lat: -6.19843, lng: 106.84144 },
  { nama: "Stasiun Matraman", moda: "krl", rute: ["KRL Cikarang"], lat: -6.21218, lng: 106.85942 },
  { nama: "Stasiun Jatinegara", moda: "krl", rute: ["KRL Cikarang"], lat: -6.21506, lng: 106.87035 },
  { nama: "Stasiun Klender", moda: "krl", rute: ["KRL Cikarang"], lat: -6.21337, lng: 106.89957 },
  { nama: "Stasiun Buaran", moda: "krl", rute: ["KRL Cikarang"], lat: -6.21576, lng: 106.92313 },
  { nama: "Stasiun Klender Baru", moda: "krl", rute: ["KRL Cikarang"], lat: -6.21763, lng: 106.94013 },
  { nama: "Stasiun Cakung", moda: "krl", rute: ["KRL Cikarang"], lat: -6.21942, lng: 106.95201 },
  { nama: "Stasiun Cawang", moda: "krl", rute: ["KRL Bogor"], lat: -6.24262, lng: 106.85886 },
  { nama: "Stasiun Duren Kalibata", moda: "krl", rute: ["KRL Bogor"], lat: -6.2553, lng: 106.85513 },
  { nama: "Stasiun Pasar Minggu Baru", moda: "krl", rute: ["KRL Bogor"], lat: -6.26273, lng: 106.85167 },
  { nama: "Stasiun Pasar Minggu", moda: "krl", rute: ["KRL Bogor"], lat: -6.28436, lng: 106.84472 },
  { nama: "Stasiun Kebayoran", moda: "krl", rute: ["KRL Rangkasbitung"], lat: -6.23718, lng: 106.78249 },
  { nama: "Stasiun Palmerah", moda: "krl", rute: ["KRL Rangkasbitung"], lat: -6.2073, lng: 106.7975 },
  { nama: "Stasiun Rawa Buaya", moda: "krl", rute: ["KRL Tangerang"], lat: -6.16278, lng: 106.72357 },
  { nama: "Stasiun Bojong Indah", moda: "krl", rute: ["KRL Tangerang"], lat: -6.15991, lng: 106.73669 },
  { nama: "Stasiun Tanjung Priok", moda: "krl", rute: ["KRL Tanjung Priok"], lat: -6.11054, lng: 106.88149 },
  { nama: "Stasiun Ancol", moda: "krl", rute: ["KRL Tanjung Priok"], lat: -6.12776, lng: 106.84539 },
  { nama: "Stasiun Blok M BCA", moda: "mrt", rute: ["MRT Utara–Selatan"], lat: -6.2444, lng: 106.79814 },
  { nama: "Stasiun ASEAN", moda: "mrt", rute: ["MRT Utara–Selatan"], lat: -6.23879, lng: 106.79844 },
  { nama: "Stasiun Dukuh Atas BNI", moda: "mrt", rute: ["MRT Utara–Selatan"], lat: -6.20084, lng: 106.8228 },
  { nama: "Stasiun Rasuna Said", moda: "lrt", rute: ["LRT Jabodebek"], lat: -6.22138, lng: 106.83226 },
  { nama: "Stasiun Kuningan", moda: "lrt", rute: ["LRT Jabodebek"], lat: -6.22866, lng: 106.83315 },
  { nama: "Stasiun Setiabudi", moda: "lrt", rute: ["LRT Jabodebek"], lat: -6.20917, lng: 106.83008 },
  { nama: "Stasiun Pancoran", moda: "lrt", rute: ["LRT Jabodebek"], lat: -6.24214, lng: 106.83851 },
  { nama: "Stasiun Rawamangun", moda: "lrt", rute: ["LRT Jakarta"], lat: -6.19314, lng: 106.88251 },
  { nama: "Stasiun Jakarta International Stadium", moda: "krl", rute: ["KRL Tanjung Priok"], lat: -6.12282, lng: 106.86136 },
];

function jarakHaversineM(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLng = (lng2 - lng1) * rad;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLng / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function dalamBboxDki(lat, lng) {
  return lat >= BBOX_DKI.minLat && lat <= BBOX_DKI.maxLat && lng >= BBOX_DKI.minLng && lng <= BBOX_DKI.maxLng;
}

/** Pembaca ZIP minimal (Central Directory -> Local Header) untuk arsip GTFS resmi. */
function ekstrakBerkasZip(buffer, targetNama) {
  const targetSet = new Set(targetNama);
  const hasil = new Map();

  // Cari End of Central Directory (0x06054b50) dari belakang buffer.
  let eocdOffset = -1;
  const batasCari = Math.max(0, buffer.length - 65558);
  for (let i = buffer.length - 22; i >= batasCari; i--) {
    if (buffer.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset < 0) throw new Error("Header ZIP GTFS tidak ditemukan");

  const cdCount = buffer.readUInt16LE(eocdOffset + 10);
  let cdOffset = buffer.readUInt32LE(eocdOffset + 16);

  for (let i = 0; i < cdCount; i++) {
    if (buffer.readUInt32LE(cdOffset) !== 0x02014b50) break;
    const method = buffer.readUInt16LE(cdOffset + 10);
    const compressedSize = buffer.readUInt32LE(cdOffset + 20);
    const fileNameLen = buffer.readUInt16LE(cdOffset + 28);
    const extraLen = buffer.readUInt16LE(cdOffset + 30);
    const commentLen = buffer.readUInt16LE(cdOffset + 32);
    const localHeaderOffset = buffer.readUInt32LE(cdOffset + 42);
    const nama = buffer.toString("utf8", cdOffset + 46, cdOffset + 46 + fileNameLen);
    const namaDasar = nama.split("/").pop() ?? nama;

    if (targetSet.has(namaDasar)) {
      if (buffer.readUInt32LE(localHeaderOffset) !== 0x04034b50) {
        throw new Error(`Local file header tidak valid untuk ${nama}`);
      }
      const lhNameLen = buffer.readUInt16LE(localHeaderOffset + 26);
      const lhExtraLen = buffer.readUInt16LE(localHeaderOffset + 28);
      const dataStart = localHeaderOffset + 30 + lhNameLen + lhExtraLen;
      const terkompresi = buffer.subarray(dataStart, dataStart + compressedSize);
      const data = method === 0 ? terkompresi : method === 8 ? inflateRawSync(terkompresi) : null;
      if (!data) throw new Error(`Metode kompresi ZIP ${method} tidak didukung untuk ${nama}`);
      hasil.set(namaDasar, data.toString("utf8"));
    }

    cdOffset += 46 + fileNameLen + extraLen + commentLen;
  }

  return hasil;
}

/** Parser CSV ringan yang menangani tanda kutip ganda GTFS. */
function uraiCsv(teks, onBaris) {
  const bersih = teks.charCodeAt(0) === 0xfeff ? teks.slice(1) : teks;
  let i = 0;
  const n = bersih.length;
  let headers = null;
  let baris = [];
  let kolom = "";
  let dalamKutip = false;

  const selesaiBaris = () => {
    baris.push(kolom);
    kolom = "";
    if (!headers) {
      headers = baris.map((h) => h.trim());
    } else if (baris.length > 1 || baris[0] !== "") {
      const obj = {};
      for (let c = 0; c < headers.length; c++) {
        obj[headers[c]] = baris[c] ?? "";
      }
      onBaris(obj);
    }
    baris = [];
  };

  while (i < n) {
    const ch = bersih[i];
    if (dalamKutip) {
      if (ch === '"') {
        if (bersih[i + 1] === '"') {
          kolom += '"';
          i += 2;
          continue;
        }
        dalamKutip = false;
      } else {
        kolom += ch;
      }
      i++;
    } else if (ch === '"') {
      dalamKutip = true;
      i++;
    } else if (ch === ",") {
      baris.push(kolom);
      kolom = "";
      i++;
    } else if (ch === "\r") {
      if (bersih[i + 1] === "\n") i++;
      selesaiBaris();
      i++;
    } else if (ch === "\n") {
      selesaiBaris();
      i++;
    } else {
      kolom += ch;
      i++;
    }
  }
  if (kolom !== "" || baris.length > 0) selesaiBaris();
}

function urutkanKodeRute(a, b) {
  const na = Number.parseInt(a, 10);
  const nb = Number.parseInt(b, 10);
  if (!Number.isNaN(na) && !Number.isNaN(nb) && na !== nb) return na - nb;
  return a.localeCompare(b, "id");
}

function bersihkanNamaHalte(nama) {
  return nama.replace(/\s+/g, " ").trim();
}

function kunciNamaHalte(nama) {
  return bersihkanNamaHalte(nama)
    .toLowerCase()
    .replace(/^(sbr\.?|seberang|dpn\.?|depan)\s+/i, "")
    .replace(/\b(halte|stasiun|bus stop|pengumpan)\b/g, "")
    .replace(/\barah\s+(utara|selatan|timur|barat)\b/g, "")
    .replace(/\s+\d+[a-z]?$/i, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

async function muatTransJakartaGtfs() {
  console.log("Mengunduh GTFS resmi TransJakarta...");
  const res = await fetch(GTFS_URL, { headers: { "User-Agent": "satu-nama/1.1" } });
  if (!res.ok) throw new Error(`Gagal mengunduh GTFS TransJakarta: HTTP ${res.status}`);
  const buffer = Buffer.from(await res.arrayBuffer());
  const berkas = ekstrakBerkasZip(buffer, ["stops.txt", "routes.txt", "trips.txt", "stop_times.txt"]);

  for (const wajib of ["stops.txt", "routes.txt", "trips.txt", "stop_times.txt"]) {
    if (!berkas.has(wajib)) throw new Error(`Berkas ${wajib} tidak ditemukan di arsip GTFS`);
  }

  const routeShortById = new Map();
  uraiCsv(berkas.get("routes.txt"), (r) => {
    const id = r.route_id?.trim();
    const kode = (r.route_short_name || r.route_long_name || "").trim();
    if (id && kode) routeShortById.set(id, kode);
  });

  const routeIdByTrip = new Map();
  uraiCsv(berkas.get("trips.txt"), (t) => {
    const tripId = t.trip_id?.trim();
    const routeId = t.route_id?.trim();
    if (tripId && routeId) routeIdByTrip.set(tripId, routeId);
  });

  const rutePerStop = new Map();
  uraiCsv(berkas.get("stop_times.txt"), (st) => {
    const routeId = routeIdByTrip.get(st.trip_id?.trim());
    if (!routeId) return;
    const kode = routeShortById.get(routeId);
    if (!kode) return;
    const stopId = st.stop_id?.trim();
    if (!stopId) return;
    let set = rutePerStop.get(stopId);
    if (!set) {
      set = new Set();
      rutePerStop.set(stopId, set);
    }
    set.add(kode);
  });

  const titik = [];
  uraiCsv(berkas.get("stops.txt"), (s) => {
    const lat = Number(s.stop_lat);
    const lng = Number(s.stop_lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || !dalamBboxDki(lat, lng)) return;
    const stopId = s.stop_id?.trim();
    const rute = rutePerStop.get(stopId);
    if (!rute || rute.size === 0) return;
    const nama = bersihkanNamaHalte(s.stop_name || "");
    if (!nama) return;
    titik.push({
      nama,
      moda: "transjakarta",
      rute: [...rute].sort(urutkanKodeRute),
      lat,
      lng,
    });
  });

  console.log(`GTFS TransJakarta dimuat: ${titik.length} halte/bus stop aktif di DKI Jakarta.`);
  return titik;
}

function klasifikasiStasiun(tags) {
  const teks = `${tags.network ?? ""} ${tags.operator ?? ""} ${tags.name ?? ""} ${tags.station ?? ""}`.toLowerCase();
  if (teks.includes("mrt")) return { moda: "mrt", rute: ["MRT Utara–Selatan"] };
  if (teks.includes("lrt") || tags.station === "light_rail") {
    const lrtJakarta =
      teks.includes("lrt jakarta") ||
      /kelapa gading|boulevard|pulomas|equestrian|velodrome|rawamangun|pramuka|matraman/.test(teks);
    return {
      moda: "lrt",
      rute: [lrtJakarta ? "LRT Jakarta" : "LRT Jabodebek"],
    };
  }
  return { moda: "krl", rute: ["KRL Commuter Line"] };
}

async function muatStasiunRel() {
  const query = `[out:json][timeout:25];
(
  node["railway"="station"][!"construction"][!"proposed"]["disused"!="yes"]["abandoned"!="yes"](${BBOX_DKI.minLat},${BBOX_DKI.minLng},${BBOX_DKI.maxLat},${BBOX_DKI.maxLng});
);
out body;`;

  for (const endpoint of OVERPASS_URLS) {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "User-Agent": "satu-nama/1.1",
        },
        body: `data=${encodeURIComponent(query)}`,
        signal: AbortSignal.timeout(25000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const dariOsm = (json.elements ?? [])
        .filter(
          (el) =>
            Number.isFinite(el.lat) &&
            Number.isFinite(el.lon) &&
            el.tags?.name &&
            el.tags.railway === "station" &&
            !el.tags.construction &&
            !el.tags.proposed,
        )
        .map((el) => {
          const { moda, rute } = klasifikasiStasiun(el.tags);
          const namaMentah = el.tags.name.trim();
          const nama = /^stasiun\b/i.test(namaMentah) ? namaMentah : `Stasiun ${namaMentah}`;
          return { nama, moda, rute, lat: el.lat, lng: el.lon };
        });

      if (dariOsm.length > 0) {
        // Gabungkan dengan cadangan jika ada stasiun cadangan yang belum tercakup dalam radius 250 m.
        const gabungan = [...dariOsm];
        for (const cad of CADANGAN_STASIUN) {
          const sudahAda = gabungan.some((g) => jarakHaversineM(g.lat, g.lng, cad.lat, cad.lng) <= 250 && g.moda === cad.moda);
          if (!sudahAda) gabungan.push(cad);
        }
        console.log(`Stasiun rel dimuat: ${gabungan.length} stasiun (${dariOsm.length} dari Overpass OSM).`);
        return gabungan;
      }
    } catch (err) {
      console.warn(`Overpass (${endpoint}) dilewati: ${err.message}`);
    }
  }

  console.warn("Memakai daftar stasiun rel cadangan terkurasi.");
  return CADANGAN_STASIUN;
}

/** Gabungkan halte bernama dasar sama & berdekatan, lalu pilih maks 3 paling relevan per kantor. */
function pilihTransitKantor(kantor, semuaTitik) {
  const kandidat = [];
  for (const t of semuaTitik) {
    const jarakM = jarakHaversineM(kantor.lat, kantor.lng, t.lat, t.lng);
    if (jarakM <= RADIUS_MAKS_M && !/^pool\b/i.test(t.nama)) kandidat.push({ ...t, jarakM });
  }
  kandidat.sort((a, b) => a.jarakM - b.jarakM);

  const tergabung = [];
  for (const item of kandidat) {
    const kunci = kunciNamaHalte(item.nama);
    const cocok = tergabung.find(
      (x) =>
        x.moda === item.moda &&
        (kunciNamaHalte(x.nama) === kunci ||
          (x.nama.toLowerCase() === item.nama.toLowerCase())) &&
        jarakHaversineM(x.lat, x.lng, item.lat, item.lng) <= 350,
    );
    if (cocok) {
      const gabungRute = new Set([...cocok.rute, ...item.rute]);
      cocok.rute = [...gabungRute].sort(urutkanKodeRute);
      if (item.jarakM < cocok.jarakM) {
        cocok.nama = item.nama;
        cocok.jarakM = item.jarakM;
        cocok.lat = item.lat;
        cocok.lng = item.lng;
      }
    } else {
      tergabung.push({ ...item, rute: [...item.rute] });
    }
  }

  tergabung.sort((a, b) => a.jarakM - b.jarakM);

  // Utamakan variasi moda: ambil 1 stasiun rel terdekat jika ada, ditambah halte TransJakarta terdekat.
  const rel = tergabung.filter((t) => t.moda !== "transjakarta");
  const bus = tergabung.filter((t) => t.moda === "transjakarta");

  const dipilih = [];
  if (rel.length > 0 && bus.length > 0) {
    dipilih.push(...bus.slice(0, MAKS_TITIK_PER_KANTOR - 1), rel[0]);
  } else {
    dipilih.push(...tergabung.slice(0, MAKS_TITIK_PER_KANTOR));
  }

  dipilih.sort((a, b) => a.jarakM - b.jarakM);

  return dipilih.slice(0, MAKS_TITIK_PER_KANTOR).map((t) => ({
    nama: t.nama,
    moda: t.moda,
    rute: t.rute.slice(0, MAKS_RUTE_PER_TITIK),
    lokasi: [Number(t.lat.toFixed(5)), Number(t.lng.toFixed(5))],
    jarakM: t.jarakM,
  }));
}

const teksKantor = await readFile(SUMBER_KANTOR, "utf8");
const blok = teksKantor.match(/const LOKASI[^{]*\{([\s\S]*?)\n\};/);
if (!blok) throw new Error("Blok LOKASI tidak ditemukan di lib/data/kantor.ts");

const daftarKantor = [...blok[1].matchAll(/"([a-z-]+)":\s*\[(-?[\d.]+),\s*(-?[\d.]+)\]/g)].map(([, id, lat, lng]) => ({
  id,
  lat: Number(lat),
  lng: Number(lng),
}));
if (!daftarKantor.length) throw new Error("Tidak ada koordinat di blok LOKASI");

const [titikTj, titikRel] = await Promise.all([muatTransJakartaGtfs(), muatStasiunRel()]);
const semuaTitik = [...titikTj, ...titikRel];

const transit = {};
for (const k of daftarKantor) {
  const hasil = pilihTransitKantor(k, semuaTitik);
  transit[k.id] = hasil;
  console.log(
    `${k.id}: ${hasil.map((x) => `${x.nama} (${x.moda}, ${x.jarakM} m)`).join(" · ") || "tidak ada dalam 1,5 km"}`,
  );
}

const keluaran = {
  sumber: "GTFS TransJakarta (CC BY 4.0) & OpenStreetMap",
  dibuat: new Date().toISOString().slice(0, 10),
  transit,
};

await writeFile(KELUARAN, `${JSON.stringify(keluaran, null, 2)}\n`);
console.log(`Tersimpan data transit untuk ${daftarKantor.length} kantor di lib/data/transit-kantor.json`);
