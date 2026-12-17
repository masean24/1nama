/*
 * Ambil kandidat nama dari teks hasil OCR dokumen (PRD F2.10 / F11). Murni: tanpa React, tesseract, atau API browser.
 * Heuristik sengaja sederhana dan hasilnya selalu ditandai "bisa keliru": warga wajib mencocokkan huruf per huruf.
 * Huruf hasil pindai tidak "dibetulkan" di sini (O→0 dan sejenisnya hanya dibuang bila berupa angka), karena
 * tujuan Satu Nama justru menemukan beda huruf; menebak huruf bisa menyembunyikan beda yang asli.
 */
import type { DocId } from "../rules";

/** Kata kop dan label dokumen yang hampir pasti bukan bagian nama. */
const BUKAN_NAMA = new Set(
  (
    "REPUBLIK INDONESIA PROVINSI DKI JAKARTA KOTA KABUPATEN KOTAMADYA ADMINISTRASI KARTU TANDA PENDUDUK KELUARGA NIK NO NOMOR " +
    "KUTIPAN AKTA KELAHIRAN PENCATATAN SIPIL KEPENDUDUKAN DINAS SUKU IJAZAH SEKOLAH MENENGAH ATAS DASAR PERTAMA KEJURUAN " +
    "TEMPAT TGL TANGGAL LAHIR JENIS KELAMIN ALAMAT AGAMA STATUS PERKAWINAN PEKERJAAN KEWARGANEGARAAN BERLAKU HINGGA SEUMUR HIDUP " +
    "BPJS KESEHATAN SEHAT JAMINAN PESERTA FASKES TINGKAT KABUPATEN KECAMATAN KELURAHAN DESA RT RW GOL DARAH WNI ISLAM KRISTEN " +
    "KATOLIK HINDU BUDDHA KONGHUCU LAKI PEREMPUAN BELUM KAWIN CERAI PELAJAR MAHASISWA KARYAWAN SWASTA MENGURUS RUMAH TANGGA " +
    "TAHUN BULAN HARI KEPALA ORANG TUA AYAH IBU NAMA LENGKAP DENGAN INI MENERANGKAN BAHWA YANG BERTANDA TANGAN " +
    "CONTOH UNTUK SPESIMEN SALINAN SAH ASLI BERLAKU"
  ).split(" "),
);

/** Label "Nama" yang menunjuk orang lain, bukan pemilik dokumen. */
const LABEL_LAIN = /^(ibu|ayah|orang\s*tua|sekolah|kepala\s*sekolah|satuan|instansi|faskes|bank|ahli\s*waris)/i;

/** Rapikan kandidat: hanya huruf, spasi, apostrof, titik, koma, tanda hubung; buang ekor yang bukan nama. */
export function rapikanNama(s: string): string {
  return s
    .replace(/[‘’ʼ`´]/g, "'")
    .replace(/[^\p{L}\s'.,-]/gu, " ")
    .replace(/\s+/g, " ")
    .replace(/^[\s'.,-]+|[\s'.,-]+$/g, "")
    .trim();
}

function masukAkal(nama: string): boolean {
  const kata = nama.split(" ").filter(Boolean);
  if (!kata.length || kata.length > 7 || nama.length < 3 || nama.length > 60) return false;
  const huruf = nama.replace(/[^\p{L}]/gu, "");
  if (huruf.length < 3) return false;
  // Semua kata kop (mis. "PROVINSI DKI JAKARTA") bukan nama.
  return !kata.every((k) => BUKAN_NAMA.has(k.replace(/[.,]/g, "").toUpperCase()));
}

/** Potong nilai setelah label di tempat field berikutnya biasanya dimulai. */
function potongEkor(s: string): string {
  // Kolom kanan KK (Kode Desa, Kecamatan, Kabupaten/Kota, Provinsi) sering terbaca di baris yang sama dengan nama;
  // "Kecamatan" kerap kehilangan huruf pertamanya ("#ecamatan").
  return (
    s.split(
      /\s{3,}|\b(?:tempat|tgl|tanggal|lahir|nik|jenis kelamin|alamat|no\.?\s*peserta|anak ke|kode\s*desa|kode\s*pos|[a-z]?ecamatan|kabupaten|provinsi|kelurahan)\b/i,
    )[0] ?? s
  );
}

/**
 * Buang satu kata 1–2 huruf tanpa tanda baca di ujung nama ("SITI RAHMAWATI PUTRI SS"): derau dari foto atau garis di samping
 * baris nama pada KTP. Hanya bila masih tersisa minimal tiga kata, dan bukan gelar setelah koma (", ST").
 */
function buangEkorPendek(nama: string): string {
  const kata = nama.split(" ");
  if (kata.length < 4) return nama;
  const akhir = kata[kata.length - 1]!;
  const sebelum = kata[kata.length - 2]!;
  if (/^\p{L}{1,2}$/u.test(akhir) && !sebelum.endsWith(",")) return kata.slice(0, -1).join(" ");
  return nama;
}

/** Angka Romawi (LEMBAR I–IV, "KE II") sering lolos sebagai baris kapital tetapi bukan bagian nama. */
const ROMAWI = /^(?:I{1,3}|IV|V|VI{1,3}|IX|X)$/;

/** Kandidat nama, paling mungkin lebih dulu (maksimal 3, tanpa duplikat). */
export function kandidatNama(teks: string, dok: DocId): string[] {
  const baris = teks
    .split(/\r?\n/)
    .map((b) => b.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  const hasil: { nama: string; skor: number }[] = [];
  const tambah = (mentah: string, skor: number) => {
    const nama = buangEkorPendek(rapikanNama(potongEkor(mentah)));
    if (masukAkal(nama)) hasil.push({ nama, skor });
  };

  // Akta: "... telah lahir NUR HIDAYAH anak ke-..." (bisa terpotong ke baris berikutnya).
  if (dok === "akta") {
    const gabung = baris.join(" ");
    const m = /telah\s+lahir\s*[:;]?\s*(.+?)(?=\s+anak\b|\s+(?:laki|perempuan)\b|[,;]|$)/i.exec(gabung);
    if (m?.[1]) tambah(m[1], 100);
  }

  baris.forEach((b, i) => {
    // KK: "Nama Kepala Keluarga : ...". Labelnya rawan salah baca ("Narna", "Mama", "Keluarga" → "kersarga"),
    // dan sering didahului derau dari lambang Garuda di kiri label ("SA Nama Kepala ..."), jadi tidak dikunci ke awal baris.
    // "Kepala k…" sesudahnya membuat "Mama" tetap aman dianggap label.
    const kk = /(?:^|\s)[nm]\s*[a@]\s*(?:m|rn)\s*[a@]\s+kepala\s+k\S{4,8}(?:\s*[:;=.—–-])*\s*(.*)$/i.exec(b);
    if (kk) {
      tambah(kk[1] || baris[i + 1] || "", dok === "kk" ? 95 : 60);
      return;
    }
    const m = /^n\s*[a@]\s*(?:m|rn)\s*[a@]\b\s*(.*)$/i.exec(b);
    if (!m) return;
    const sisa = (m[1] ?? "").trim();
    if (LABEL_LAIN.test(sisa)) return;
    const nilai = sisa.replace(/^(?:lengkap|peserta|siswa|pemegang)\b/i, "").replace(/^\s*[:;=.]\s*/, "");
    // Nilai bisa di baris yang sama atau, bila kosong, di baris berikutnya.
    tambah(nilai || baris[i + 1] || "", 90);
  });

  // Cadangan: baris berhuruf kapital 2–5 kata yang bukan kop.
  for (const b of baris) {
    if (b !== b.toUpperCase() || /\d/.test(b)) continue;
    const kata = rapikanNama(b).split(" ").filter(Boolean);
    const bukan = (k: string) => BUKAN_NAMA.has(k.replace(/[.,]/g, "")) || ROMAWI.test(k.replace(/[.,]/g, ""));
    if (kata.length >= 2 && kata.length <= 5 && !kata.some(bukan)) tambah(b, 20 + kata.length);
  }

  const urut = hasil.sort((a, b) => b.skor - a.skor).map((h) => h.nama);
  return [...new Set(urut.map((n) => n.toUpperCase()))].slice(0, 3).map((u) => urut.find((n) => n.toUpperCase() === u)!);
}
