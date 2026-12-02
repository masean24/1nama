/*
 * "Hapus semua data saya" (PRD F8.5). Menghapus semua yang Satu Nama simpan tentang warga di perangkat ini:
 * nama di sesi, progres, centang berkas, dan catatan batas lapor harian.
 * Dua hal sengaja dibiarkan: pilihan tema (preferensi tampilan, bukan data warga) dan mock agregat laporan
 * (pengganti server di demo; laporan anonim di server sungguhan juga tidak ikut terhapus).
 */
const AWALAN = "satunama:";
const DIBIARKAN = new Set(["satunama:v1:tema", "satunama:v1:mock-laporan", "satunama:v1:mock-laporan-harian"]);

function bersihkan(s: Storage) {
  const kunci: string[] = [];
  for (let i = 0; i < s.length; i++) {
    const k = s.key(i);
    if (k?.startsWith(AWALAN) && !DIBIARKAN.has(k)) kunci.push(k);
  }
  kunci.forEach((k) => s.removeItem(k));
}

export function hapusDataSaya() {
  try {
    bersihkan(localStorage);
    bersihkan(sessionStorage);
  } catch {
    /* penyimpanan diblokir: tidak ada yang tersimpan */
  }
}
