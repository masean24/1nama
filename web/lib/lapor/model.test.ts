import { describe, expect, it } from "vitest";
import { bulanPilihan, drafSp4n, hitungIndeks, kolomTidakSah, tambahLaporan, type Agregat } from "./model";

// Sudin Dukcapil Jakarta Timur di data simulasi: 24 laporan, total 96 hari, 2 pungli (docs/05, plan/04 §4.3).
const JAKTIM: Agregat = { n: 24, pungli: 2, nHari: 24, totalHari: 96, simulasi: true };

describe("hitungIndeks", () => {
  it("cocok dengan angka desain: 4,0 hari, 92%, perhatian (SLA maks 3)", () => {
    expect(hitungIndeks(JAKTIM, 3)).toEqual({ n: 24, rataHari: 4, persenTidakDiminta: 92, status: "perhatian", simulasi: true });
  });

  it("satu laporan pungli tanpa lama proses: 92% → 88% dari 25 laporan, rata-rata tetap", () => {
    const sesudah = hitungIndeks(tambahLaporan(JAKTIM, { kategori: "pungli", lamaHari: null }), 3);
    expect(sesudah).toMatchObject({ n: 25, rataHari: 4, persenTidakDiminta: 88, status: "perhatian" });
  });

  it("kurang dari 5 laporan: angka disembunyikan", () => {
    expect(hitungIndeks({ n: 4, pungli: 0, nHari: 4, totalHari: 4, simulasi: false }, 3)).toEqual({
      n: 4,
      rataHari: null,
      persenTidakDiminta: null,
      status: "kurang-data",
      simulasi: false,
    });
  });

  it("sesuai bila ≥ 90% dan rata-rata dalam SLA; PN tanpa SLA hanya dinilai dari pungli", () => {
    const baik: Agregat = { n: 10, pungli: 1, nHari: 10, totalHari: 20, simulasi: false };
    expect(hitungIndeks(baik, 3).status).toBe("sesuai");
    expect(hitungIndeks({ ...baik, totalHari: 200 }, null).status).toBe("sesuai");
    expect(hitungIndeks({ ...baik, pungli: 2 }, 3).status).toBe("perhatian");
  });
});

describe("kolomTidakSah", () => {
  const dasar = { kantorId: "jakarta-timur-dukcapil", bulan: "2026-11" };

  it("pungli wajib kisaran, lama proses opsional", () => {
    expect(kolomTidakSah({ ...dasar, kategori: "pungli", layanan: "ktp", lamaHari: null, kisaranRp: "50-150rb" }, "dukcapil")).toBeNull();
    expect(kolomTidakSah({ ...dasar, kategori: "pungli", layanan: "ktp", lamaHari: null, kisaranRp: null }, "dukcapil")).toBe("kisaranRp");
  });

  it("lambat dan baik wajib lama proses dan tanpa kisaran", () => {
    expect(kolomTidakSah({ ...dasar, kategori: "lambat", layanan: "kk", lamaHari: 9, kisaranRp: null }, "dukcapil")).toBeNull();
    expect(kolomTidakSah({ ...dasar, kategori: "baik", layanan: "kk", lamaHari: null, kisaranRp: null }, "dukcapil")).toBe("lamaHari");
    expect(kolomTidakSah({ ...dasar, kategori: "baik", layanan: "kk", lamaHari: 2, kisaranRp: "lt50rb" }, "dukcapil")).toBe("kisaranRp");
    expect(kolomTidakSah({ ...dasar, kategori: "lambat", layanan: "kk", lamaHari: 366, kisaranRp: null }, "dukcapil")).toBe("lamaHari");
  });

  it("layanan harus sah untuk jenis kantor", () => {
    expect(kolomTidakSah({ ...dasar, kategori: "baik", layanan: "ijazah", lamaHari: 2, kisaranRp: null }, "dukcapil")).toBe("layanan");
    expect(kolomTidakSah({ ...dasar, kategori: "baik", layanan: "bpjs", lamaHari: 2, kisaranRp: null }, "mpp")).toBeNull();
  });
});

describe("bulanPilihan", () => {
  it("bulan ini dan 11 bulan sebelumnya, melewati pergantian tahun", () => {
    const b = bulanPilihan(new Date(2026, 1, 15));
    expect(b).toHaveLength(12);
    expect(b[0]).toEqual({ nilai: "2026-02", label: "Februari 2026" });
    expect(b[2]).toEqual({ nilai: "2025-12", label: "Desember 2025" });
  });
});

describe("drafSp4n", () => {
  const kantor = { nama: "Sudin Dukcapil Jakarta Timur", tarif: "Rp 0", slaHari: [1, 3] as [number, number] };

  it("pungli menyebut kisaran dan layanan gratis, tanpa nama siapa pun", () => {
    const teks = drafSp4n(
      { kantorId: "jakarta-timur-dukcapil", kategori: "pungli", layanan: "ktp", bulan: "2026-11", lamaHari: null, kisaranRp: "50-150rb" },
      kantor,
    );
    expect(teks).toBe(
      "Pada November 2026 saya mengurus pembetulan nama KTP-el di Sudin Dukcapil Jakarta Timur. Saya diminta membayar sekitar Rp 50.000–150.000, padahal layanan ini tidak dipungut biaya. Mohon ditindaklanjuti.",
    );
  });

  it("lambat menyebut lama proses dan janji layanan", () => {
    const teks = drafSp4n(
      { kantorId: "jakarta-timur-dukcapil", kategori: "lambat", layanan: "kk", bulan: "2026-10", lamaHari: 9, kisaranRp: null },
      kantor,
    );
    expect(teks).toContain("memakan waktu 9 hari, lebih lama dari janji layanan 1–3 hari kerja");
  });
});
