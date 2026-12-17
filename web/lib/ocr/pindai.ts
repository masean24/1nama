/*
 * OCR di perangkat dengan tesseract.js (PRD F11). Modul ini hanya diimpor dinamis saat warga memilih foto,
 * jadi tidak menambah JS awal /cek. Worker, inti WASM, dan data bahasa Indonesia dimuat dari /ocr/ di situs
 * sendiri (disalin scripts/salin-ocr.mjs); tidak ada permintaan ke CDN. Gambar tidak dikirim ke mana pun dan
 * kanvas sementara dikosongkan setelah dipakai.
 */
import { createWorker, OEM } from "tesseract.js";

const SISI_MAKS = 2000;
/*
 * Gambar kecil (tangkapan layar, unduhan WhatsApp) diperbesar sampai 2× sebelum OCR: pada KK selebar 523–678 px,
 * baris "Nama Kepala Keluarga" tidak terbaca sama sekali di ukuran asli, tetapi terbaca utuh setelah diperbesar 2×
 * (diuji 17 Des 2026).
 */
const SISI_MIN = 1400;
const PERBESAR_MAKS = 2;

/** Sesuaikan ukuran foto: perkecil foto kamera yang sangat besar, perbesar gambar kecil. Mengembalikan Blob PNG sementara. */
async function sesuaikanUkuran(gambar: Blob): Promise<Blob> {
  const bmp = await createImageBitmap(gambar);
  try {
    const sisi = Math.max(bmp.width, bmp.height);
    const skala = sisi > SISI_MAKS ? SISI_MAKS / sisi : sisi < SISI_MIN ? Math.min(PERBESAR_MAKS, SISI_MAKS / sisi) : 1;
    if (skala === 1) return gambar;
    const kanvas = document.createElement("canvas");
    kanvas.width = Math.round(bmp.width * skala);
    kanvas.height = Math.round(bmp.height * skala);
    const ctx = kanvas.getContext("2d")!;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bmp, 0, 0, kanvas.width, kanvas.height);
    const hasil = await new Promise<Blob | null>((ok) => kanvas.toBlob(ok, "image/png"));
    kanvas.width = kanvas.height = 0;
    return hasil ?? gambar;
  } finally {
    bmp.close();
  }
}

export async function bacaTeks(gambar: Blob, onProgres: (persen: number) => void): Promise<string> {
  const kecil = await sesuaikanUkuran(gambar);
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
