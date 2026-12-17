/*
 * OCR di perangkat dengan tesseract.js (PRD F11). Modul ini hanya diimpor dinamis saat warga memilih foto,
 * jadi tidak menambah JS awal /cek. Worker, inti WASM, dan data bahasa Indonesia dimuat dari /ocr/ di situs
 * sendiri (disalin scripts/salin-ocr.mjs); tidak ada permintaan ke CDN. Gambar tidak dikirim ke mana pun dan
 * kanvas sementara dikosongkan setelah dipakai.
 */
import { createWorker, OEM } from "tesseract.js";
import { kotakKartu, regangKontras, type Kotak } from "./potong";

const SISI_MAKS = 2000;
/** Sisi terpanjang kanvas kecil untuk mencari kotak kartu (cukup untuk proyeksi, murah di ponsel). */
const SISI_ANALISIS = 480;
/*
 * Gambar kecil (tangkapan layar, unduhan WhatsApp) diperbesar sampai 2× sebelum OCR: pada KK selebar 523–678 px,
 * baris "Nama Kepala Keluarga" tidak terbaca sama sekali di ukuran asli, tetapi terbaca utuh setelah diperbesar 2×
 * (diuji 17 Des 2026).
 */
const SISI_MIN = 1400;
const PERBESAR_MAKS = 2;

/** Luminans (0–255) dari data RGBA kanvas. */
function luminans(rgba: Uint8ClampedArray): Uint8ClampedArray {
  const lum = new Uint8ClampedArray(rgba.length / 4);
  for (let i = 0, j = 0; j < lum.length; i += 4, j++) lum[j] = 0.299 * rgba[i]! + 0.587 * rgba[i + 1]! + 0.114 * rgba[i + 2]!;
  return lum;
}

/**
 * Cari kotak kartu di foto (lib/ocr/potong.ts) pada kanvas kecil, lalu petakan ke ukuran asli. Null bila tidak ada kartu
 * yang layak dipotong; foto lalu diproses utuh seperti sebelumnya.
 */
function cariKartu(bmp: ImageBitmap): Kotak | null {
  const s = Math.min(1, SISI_ANALISIS / Math.max(bmp.width, bmp.height));
  const kanvas = document.createElement("canvas");
  kanvas.width = Math.max(1, Math.round(bmp.width * s));
  kanvas.height = Math.max(1, Math.round(bmp.height * s));
  const ctx = kanvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(bmp, 0, 0, kanvas.width, kanvas.height);
  const k = kotakKartu(luminans(ctx.getImageData(0, 0, kanvas.width, kanvas.height).data), kanvas.width, kanvas.height);
  kanvas.width = kanvas.height = 0;
  if (!k) return null;
  const left = Math.round(k.left / s);
  const top = Math.round(k.top / s);
  return { left, top, width: Math.min(bmp.width - left, Math.round(k.width / s)), height: Math.min(bmp.height - top, Math.round(k.height / s)) };
}

/**
 * Siapkan foto untuk OCR. Foto KTP yang dipegang di tangan dipotong ke kartunya lalu dijadikan abu-abu dan kontrasnya
 * direntangkan (pada foto KTP 720 × 1520 px, kartu ±18% foto: tanpa potong OCR gagal total). Lalu ukurannya disesuaikan:
 * foto kamera yang sangat besar diperkecil, gambar kecil diperbesar. Mengembalikan Blob PNG sementara.
 */
async function siapkanGambar(gambar: Blob): Promise<Blob> {
  const bmp = await createImageBitmap(gambar);
  try {
    const kartu = cariKartu(bmp);
    const sumber = kartu ?? { left: 0, top: 0, width: bmp.width, height: bmp.height };
    const sisi = Math.max(sumber.width, sumber.height);
    const skala = sisi > SISI_MAKS ? SISI_MAKS / sisi : sisi < SISI_MIN ? Math.min(PERBESAR_MAKS, SISI_MAKS / sisi) : 1;
    if (!kartu && skala === 1) return gambar;
    const kanvas = document.createElement("canvas");
    kanvas.width = Math.round(sumber.width * skala);
    kanvas.height = Math.round(sumber.height * skala);
    const ctx = kanvas.getContext("2d", { willReadFrequently: !!kartu })!;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bmp, sumber.left, sumber.top, sumber.width, sumber.height, 0, 0, kanvas.width, kanvas.height);
    if (kartu) {
      const data = ctx.getImageData(0, 0, kanvas.width, kanvas.height);
      const terang = regangKontras(luminans(data.data));
      for (let i = 0, j = 0; j < terang.length; i += 4, j++) data.data[i] = data.data[i + 1] = data.data[i + 2] = terang[j]!;
      ctx.putImageData(data, 0, 0);
    }
    const hasil = await new Promise<Blob | null>((ok) => kanvas.toBlob(ok, "image/png"));
    kanvas.width = kanvas.height = 0;
    return hasil ?? gambar;
  } finally {
    bmp.close();
  }
}

export async function bacaTeks(gambar: Blob, onProgres: (persen: number) => void): Promise<string> {
  const kecil = await siapkanGambar(gambar);
  const worker = await createWorker("ind", OEM.LSTM_ONLY, {
    workerPath: "/ocr/worker.min.js",
    corePath: "/ocr",
    langPath: "/ocr",
    gzip: true,
    // Worker dari URL situs sendiri, bukan blob:, supaya CSP tidak perlu dibuka untuk blob.
    workerBlobURL: false,
    logger: (m) => {
      if (m.status === "recognizing text") onProgres(Math.round(m.progress * 100));
    },
  });
  try {
    const { data } = await worker.recognize(kecil);
    return data.text;
  } finally {
    await worker.terminate();
  }
}
