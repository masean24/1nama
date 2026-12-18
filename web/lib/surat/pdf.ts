/*
 * Gambar halaman paket (lib/surat/paket.ts) ke PDF A4 dengan pdf-lib. Modul ini diimpor secara dinamis saat tombol
 * "Unduh paket PDF" ditekan, jadi pdf-lib tidak ikut bundel awal halaman. Tidak ada permintaan jaringan.
 * Metadata PDF tidak memuat nama warga.
 */
import { PDFDocument, rgb, StandardFonts, type PDFFont } from "pdf-lib";
import { amanWinAnsi, type GayaBaris, type Halaman } from "./paket";

const A4: [number, number] = [595.28, 841.89];
const TEPI = 68;
const INDENT = 14;
const KOLOM_LABEL = 104;
const LEBAR_TTD = 185;

export async function buatPdfPaket(halaman: Halaman[], dibuatPada: Date): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle("Paket berkas Satu Nama");
  doc.setSubject("Checklist berkas, draf surat permohonan, dan SPTJM");
  doc.setCreator("Satu Nama (prototipe Techcomfest 2027)");
  doc.setProducer("Satu Nama");
  doc.setCreationDate(dibuatPada);

  const sans = await doc.embedFont(StandardFonts.Helvetica);
  const tebal = await doc.embedFont(StandardFonts.HelveticaBold);
  const serif = await doc.embedFont(StandardFonts.TimesRoman);
  const serifTebal = await doc.embedFont(StandardFonts.TimesRomanBold);
  const gaya: Record<GayaBaris, { font: PDFFont; ukuran: number; warna: [number, number, number]; tengah?: boolean }> = {
    judul: { font: tebal, ukuran: 18, warna: [0.1, 0.17, 0.21] },
    subjudul: { font: tebal, ukuran: 12, warna: [0.1, 0.17, 0.21] },
    biasa: { font: sans, ukuran: 10.5, warna: [0.1, 0.17, 0.21] },
    kecil: { font: sans, ukuran: 8.5, warna: [0.38, 0.45, 0.5] },
    surat: { font: serif, ukuran: 12, warna: [0, 0, 0] },
    "surat-tebal": { font: serifTebal, ukuran: 12, warna: [0, 0, 0] },
    "surat-tengah": { font: serifTebal, ukuran: 12.5, warna: [0, 0, 0], tengah: true },
  };

  const lebarIsi = A4[0] - TEPI * 2;
  let nomor = 0;

  for (const h of halaman) {
    let page = doc.addPage(A4);
    nomor++;
    let y = A4[1] - TEPI;

    for (const b of h.baris) {
      const g = gaya[b.gaya];
      const tinggi = g.ukuran * 1.5;
      const awal = (b.indent ?? 0) * INDENT;
      const geser = b.label ? awal + KOLOM_LABEL : awal;
      const isi = b.label ? `: ${b.teks}` : b.teks;
      const batasLebar = b.kanan ? LEBAR_TTD : lebarIsi - geser;
      y -= (b.jarak ?? 0) * tinggi;
      let pertama = true;
      for (const potong of bungkus(amanWinAnsi(isi), g.font, g.ukuran, batasLebar)) {
        if (y - tinggi < TEPI + (h.resmi ? 0 : 24)) {
          if (!h.resmi) kaki(page, sans, nomor);
          page = doc.addPage(A4);
          nomor++;
          y = A4[1] - TEPI;
        }
        y -= tinggi;
        const lebar = g.font.widthOfTextAtSize(potong, g.ukuran);
        const x = g.tengah ? (A4[0] - lebar) / 2 : b.kanan ? A4[0] - TEPI - LEBAR_TTD : TEPI + geser;
        page.drawText(potong, { x, y, size: g.ukuran, font: g.font, color: rgb(...g.warna) });
        if (b.label && pertama) page.drawText(amanWinAnsi(b.label), { x: TEPI + awal, y, size: g.ukuran, font: g.font, color: rgb(...g.warna) });
        pertama = false;
      }
    }
    if (!h.resmi) kaki(page, sans, nomor);
  }
  return doc.save();
}

function kaki(page: ReturnType<PDFDocument["addPage"]>, font: PDFFont, nomor: number) {
  page.drawText(amanWinAnsi(`Satu Nama · prototipe Techcomfest 2027, bukan situs resmi pemerintah · halaman ${nomor}`), {
    x: TEPI,
    y: TEPI - 20,
    size: 8,
    font,
    color: rgb(0.45, 0.5, 0.55),
  });
}

/**
 * Bungkus teks per kata ke lebar tertentu; kata yang lebih panjang dari satu baris dipotong per huruf.
 * Deret spasi di tengah baris dipertahankan (mis. jarak antara Saksi 1 dan Saksi 2); di titik potong baris spasinya dibuang.
 */
export function bungkus(teks: string, font: PDFFont, ukuran: number, lebar: number): string[] {
  const ukur = (s: string) => font.widthOfTextAtSize(s, ukuran);
  const hasil: string[] = [];
  let baris = "";
  // split dengan grup tangkap: indeks genap = kata, ganjil = deret spasi sebelum kata berikutnya.
  const bagian = teks.split(/( +)/);
  for (let i = 0; i < bagian.length; i += 2) {
    const kata = bagian[i]!;
    const jeda = i > 0 ? bagian[i - 1]! : "";
    const coba = baris ? `${baris}${jeda}${kata}` : kata;
    if (ukur(coba) <= lebar) {
      baris = coba;
      continue;
    }
    if (baris) hasil.push(baris);
    baris = "";
    let sisa = kata;
    while (ukur(sisa) > lebar) {
      let n = sisa.length;
      while (n > 1 && ukur(sisa.slice(0, n)) > lebar) n--;
      hasil.push(sisa.slice(0, n));
      sisa = sisa.slice(n);
    }
    baris = sisa;
  }
  hasil.push(baris);
  return hasil;
}
