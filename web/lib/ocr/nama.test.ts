import { describe, expect, it } from "vitest";
import { kandidatNama, rapikanNama } from "./nama";

describe("kandidat nama dari teks OCR", () => {
  it("KTP-el: nilai setelah label Nama, berhenti sebelum field berikutnya", () => {
    const teks = `PROVINSI DKI JAKARTA
JAKARTA TIMUR
NIK : 3175xxxxxxxxxxxx
Nama : NUR HIDAYA
Tempat/Tgl Lahir : JAKARTA, 12-03-1998
Jenis Kelamin : PEREMPUAN`;
    expect(kandidatNama(teks, "ktp")[0]).toBe("NUR HIDAYA");
  });

  it("label rusak OCR (Narna, titik koma) tetap dikenali", () => {
    expect(kandidatNama("Narna ; SITI NURHALIZA\nAlamat : JL. MAWAR", "ktp")[0]).toBe("SITI NURHALIZA");
  });

  it("nilai di baris berikutnya bila baris label kosong", () => {
    expect(kandidatNama("Nama Lengkap\nDEWI LESTARI\nNo. Peserta 000123", "bpjs")[0]).toBe("DEWI LESTARI");
  });

  it("Akta: nama setelah 'telah lahir', berhenti di 'anak ke'", () => {
    const teks = "Bahwa di JAKARTA pada tanggal dua belas Maret\ntahun seribu sembilan ratus sembilan puluh delapan telah lahir\nNUR HIDAYAH anak ke-satu, perempuan dari ayah";
    expect(kandidatNama(teks, "akta")[0]).toBe("NUR HIDAYAH");
  });

  it("KK: Nama Kepala Keluarga didahulukan untuk dokumen KK", () => {
    const teks = "KARTU KELUARGA\nNo. 3175000000000001\nNama Kepala Keluarga : AHMAD SUBARJO\nAlamat : JL. KENANGA";
    expect(kandidatNama(teks, "kk")[0]).toBe("AHMAD SUBARJO");
  });

  // Baris di bawah ini hasil OCR asli (tesseract.js, bahasa Indonesia) dari dua gambar KK pada 17 Des 2026.
  it("KK: derau sebelum label (lambang Garuda) dan kolom kanan di baris yang sama", () => {
    const teks = "KARTU KELUARGA |\nSA Nama Kepala Keluarga: ANDI SAPUTRA KodeDesa — : 317502 “al\nAlamat : Jl. Melati";
    expect(kandidatNama(teks, "kk")[0]).toBe("ANDI SAPUTRA");
    expect(kandidatNama("Si Nama Kepala Keluarga: ANDI SAPUTRA Kode Desa : 317502 Sal", "kk")[0]).toBe("ANDI SAPUTRA");
  });

  // Pola derau di bawah ini dari OCR KK sungguhan; nama dan kecamatannya diganti rekaan agar tidak ada data warga di repo.
  it("KK: kata Keluarga salah baca dan Kecamatan terpotong di depan", () => {
    expect(kandidatNama("Nama Kepala kersarga — BUDI HARTANA, ST #ecamatan MATRAMAN", "kk")[0]).toBe("BUDI HARTANA, ST");
  });

  it("KK: N terbaca M ('Mama Kepala') dan pemisah berulang", () => {
    expect(kandidatNama("Mama Kepala Ketsarga — — RUDI HARTANA, ST #ecamatan MATRAMAN", "kk")[0]).toBe("RUDI HARTANA, ST");
    expect(kandidatNama("Mama Kepala Kenanga — BUDI HARTAMA, ST #ecamatan NATRAMAN", "kk")[0]).toBe("BUDI HARTAMA, ST");
  });

  it("derau 1–2 huruf di ujung nama (dari foto di samping baris) dibuang, gelar setelah koma tetap", () => {
    expect(kandidatNama("Nama : SITI RAHMAWATI PUTRI SS\nTempat/Tgl Lahir : BANDUNG", "ktp")[0]).toBe("SITI RAHMAWATI PUTRI");
    expect(kandidatNama("Nama : BUDI HARTANA, ST", "ktp")[0]).toBe("BUDI HARTANA, ST");
    // Nama dua kata tidak dipangkas: kata pendek di ujungnya bisa memang bagian nama.
    expect(kandidatNama("Nama : ANDI AL", "ktp")[0]).toBe("ANDI AL");
  });

  it("cadangan menolak baris pendek berangka Romawi seperti 'KE II'", () => {
    expect(kandidatNama("KE II\nLEMBAR III", "kk")).toEqual([]);
  });

  it("Nama Ibu / Nama Sekolah tidak dianggap nama pemilik", () => {
    const teks = "Nama Sekolah : SMA NEGERI 1\nNama : RINA AGUSTINA\nNama Orang Tua : BUDI SANTOSO";
    expect(kandidatNama(teks, "ijazah")).toEqual(["RINA AGUSTINA"]);
  });

  it("cadangan baris kapital, tanpa kop dan tanpa duplikat", () => {
    expect(kandidatNama("KARTU INDONESIA SEHAT\nMUHAMMAD RIZKI\n0001234567890", "bpjs")).toEqual(["MUHAMMAD RIZKI"]);
    expect(kandidatNama("REPUBLIK INDONESIA\nPROVINSI DKI JAKARTA", "ktp")).toEqual([]);
  });

  it("gelar dan apostrof dipertahankan, angka dan simbol dibuang", () => {
    expect(rapikanNama("  Dr. ABDUL MU’IN, S.Kom 1| ")).toBe("Dr. ABDUL MU'IN, S.Kom");
  });
});
