import { describe, expect, it } from "vitest";
import { hitungIndeks, isBulanValid, type LaporanRingkas } from "../domain/indeks.js";

const DEFAULT_CFG = {
  indeksMinLaporan: 5,
  indeksAmbangBebasPungli: 90,
};

describe("hitungIndeks", () => {
  it("menghitung contoh wajib 24 -> 25 laporan (92% -> 88%) untuk Sudin Dukcapil Jaktim", () => {
    const awal: LaporanRingkas[] = [
      ...Array.from({ length: 22 }, () => ({ kategori: "baik", lamaHari: 4, simulasi: true })),
      ...Array.from({ length: 2 }, () => ({ kategori: "pungli", lamaHari: 4, simulasi: true })),
    ];

    const sebelum = hitungIndeks(awal, 3, DEFAULT_CFG);
    expect(sebelum).toEqual({
      n: 24,
      rataHari: 4.0,
      persenTidakDiminta: 92,
      status: "perhatian",
      simulasi: true,
    });

    const sesudah = hitungIndeks(
      [...awal, { kategori: "pungli", lamaHari: null, simulasi: false }],
      3,
      DEFAULT_CFG,
    );
    expect(sesudah).toEqual({
      n: 25,
      rataHari: 4.0,
      persenTidakDiminta: 88,
      status: "perhatian",
      simulasi: true,
    });
  });

  it("mengembalikan null dan status kurang-data bila n < indeksMinLaporan", () => {
    const rows: LaporanRingkas[] = [
      { kategori: "baik", lamaHari: 2, simulasi: true },
      { kategori: "baik", lamaHari: 3, simulasi: true },
      { kategori: "pungli", lamaHari: null, simulasi: false },
      { kategori: "baik", lamaHari: 1, simulasi: true },
    ];
    expect(hitungIndeks(rows, 3, DEFAULT_CFG)).toEqual({
      n: 4,
      rataHari: null,
      persenTidakDiminta: null,
      status: "kurang-data",
      simulasi: true,
    });
  });

  it("berstatus sesuai bila slaMax null (Pengadilan Negeri) dan persen >= ambang", () => {
    const rows: LaporanRingkas[] = Array.from({ length: 5 }, () => ({
      kategori: "baik",
      lamaHari: 21,
      simulasi: false,
    }));
    expect(hitungIndeks(rows, null, DEFAULT_CFG)).toEqual({
      n: 5,
      rataHari: 21.0,
      persenTidakDiminta: 100,
      status: "sesuai",
      simulasi: false,
    });
  });

  it("mengembalikan rataHari null bila semua laporan tidak mengisi lamaHari", () => {
    const rows: LaporanRingkas[] = Array.from({ length: 5 }, () => ({
      kategori: "pungli",
      lamaHari: null,
      simulasi: false,
    }));
    expect(hitungIndeks(rows, 3, DEFAULT_CFG)).toEqual({
      n: 5,
      rataHari: null,
      persenTidakDiminta: 0,
      status: "perhatian",
      simulasi: false,
    });
  });
});

describe("isBulanValid", () => {
  const refDate = new Date("2026-12-02T14:00:00Z"); // 21:00 WIB on 2026-12-02

  it("menerima bulan berjalan dan hingga 12 bulan ke belakang", () => {
    expect(isBulanValid("2026-12", refDate)).toBe(true);
    expect(isBulanValid("2026-01", refDate)).toBe(true);
    expect(isBulanValid("2025-12", refDate)).toBe(true);
  });

  it("menolak bulan di masa depan atau lebih tua dari 12 bulan", () => {
    expect(isBulanValid("2027-01", refDate)).toBe(false);
    expect(isBulanValid("2025-11", refDate)).toBe(false);
    expect(isBulanValid("2026-13", refDate)).toBe(false);
  });
});
