/*
 * Potong-otomatis kartu untuk Pindai (PRD F11). Murni: bekerja pada larik luminans 0–255, tanpa kanvas atau API browser.
 *
 * Foto KTP yang dipegang di tangan sering hanya mengisi ±20% foto; sisanya latar gelap, sehingga OCR gagal total.
 * Kartu identitas terang dan berbentuk kartu (ID-1, rasio 85,6 × 54 mm ≈ 1,59), jadi kotak area terang yang berbentuk
 * kartu dan cukup kecil terhadap foto dipotong sebelum OCR. Syaratnya sengaja ketat: dokumen yang mengisi seluruh gambar
 * (pindaian, tangkapan layar KK) dan pita terang yang bukan kartu (kop KK) tidak dipotong, karena memotongnya membuang
 * bagian yang memuat nama. Foto kartu di atas latar terang tidak terdeteksi dan diproses utuh seperti sebelumnya.
 */

export interface Kotak {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Luminans yang dihitung "terang". Kartu biru muda KTP-el ±170–220; latar foto gelap ±10–80. */
const AMBANG_TERANG = 140;
/** Baris/kolom dianggap bagian kartu bila lebih dari porsi ini terang (di dalam kotak kandidat). */
const PORSI_TERANG = 0.35;
/** Tahap awal (rentang baris kasar, terhadap lebar gambar): longgar, karena kartu tegak bisa sempit di foto mendatar. */
const PORSI_AWAL = 0.15;
/** Rasio sisi panjang/pendek yang diterima sebagai kartu (ID-1 ≈ 1,59, dengan kelonggaran perspektif). */
const RASIO_MIN = 1.35;
const RASIO_MAKS = 1.95;
/** Luas kotak terhadap gambar: di bawah ini bintik, di atas ini dokumennya sudah mengisi gambar. */
const LUAS_MIN = 0.05;
const LUAS_MAKS = 0.5;

/** Rentang indeks terpanjang yang nilainya di atas batas. */
function rentangTerpanjang(nilai: ArrayLike<number>, batas: number): [number, number] | null {
  let terbaik: [number, number] | null = null;
  let mulai = -1;
  for (let i = 0; i < nilai.length; i++) {
    if (nilai[i]! > batas) {
      if (mulai < 0) mulai = i;
      if (!terbaik || i - mulai > terbaik[1] - terbaik[0]) terbaik = [mulai, i];
    } else mulai = -1;
  }
  return terbaik;
}

/** Jumlah piksel terang per baris (y0..y1 dari kolom x0..x1) atau per kolom. */
function proyeksiBaris(lum: ArrayLike<number>, w: number, x0: number, x1: number, h: number): Uint32Array {
  const hasil = new Uint32Array(h);
  for (let y = 0; y < h; y++) {
    let n = 0;
    for (let x = x0; x <= x1; x++) if (lum[y * w + x]! > AMBANG_TERANG) n++;
    hasil[y] = n;
  }
  return hasil;
}

/**
 * Kotak kartu di gambar luminans `lum` (panjang w × h), atau null bila tidak ada kartu yang layak dipotong.
 * Tiga tahap: rentang baris kasar (ambang longgar terhadap lebar gambar), rentang kolom di dalam baris itu, lalu rentang
 * baris dipertegas di dalam kolom itu. Dengan begitu kartu tegak yang sempit di foto mendatar tetap ditemukan.
 */
export function kotakKartu(lum: ArrayLike<number>, w: number, h: number): Kotak | null {
  if (w < 2 || h < 2 || lum.length < w * h) return null;
  const kasar = rentangTerpanjang(proyeksiBaris(lum, w, 0, w - 1, h), w * PORSI_AWAL);
  if (!kasar) return null;

  const kolom = new Uint32Array(w);
  for (let y = kasar[0]; y <= kasar[1]; y++) for (let x = 0; x < w; x++) if (lum[y * w + x]! > AMBANG_TERANG) kolom[x]!++;
  const rk = rentangTerpanjang(kolom, (kasar[1] - kasar[0] + 1) * PORSI_TERANG);
  if (!rk) return null;
  const [x0, x1] = rk;
  const lebar = x1 - x0 + 1;

  const rb = rentangTerpanjang(proyeksiBaris(lum, w, x0, x1, h), lebar * PORSI_TERANG);
  if (!rb) return null;
  const [y0, y1] = rb;
  const tinggi = y1 - y0 + 1;

  const luas = (lebar * tinggi) / (w * h);
  const rasio = Math.max(lebar, tinggi) / Math.min(lebar, tinggi);
  if (luas < LUAS_MIN || luas > LUAS_MAKS || rasio < RASIO_MIN || rasio > RASIO_MAKS) return null;
  return { left: x0, top: y0, width: lebar, height: tinggi };
}

/**
 * Rentangkan kontras: persentil 2% dan 98% luminans dipetakan ke 0 dan 255 (abaikan bintik ekstrem).
 * Dipakai hanya pada potongan kartu, yang hurufnya pudar di foto redup.
 */
export function regangKontras(lum: Uint8ClampedArray): Uint8ClampedArray {
  const hist = new Uint32Array(256);
  for (let i = 0; i < lum.length; i++) hist[lum[i]!]!++;
  const ambil = (porsi: number) => {
    const target = porsi * lum.length;
    let jumlah = 0;
    for (let v = 0; v < 256; v++) {
      jumlah += hist[v]!;
      if (jumlah > target) return v;
    }
    return 255;
  };
  const rendah = ambil(0.02);
  const tinggi = ambil(0.98);
  if (tinggi <= rendah) return lum;
  const skala = 255 / (tinggi - rendah);
  const hasil = new Uint8ClampedArray(lum.length);
  for (let i = 0; i < lum.length; i++) hasil[i] = (lum[i]! - rendah) * skala;
  return hasil;
}
