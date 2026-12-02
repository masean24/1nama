import { describe, expect, it } from "vitest";
import { align, classify, diagnose, gabungMpp, perkiraanSelesai, skor, validateFormat } from "./index";

// Semua kasus dari prototype/js/rules.test.mjs, tanpa mengubah harapan.
describe("classify", () => {
  const cases: [string, string, string][] = [
    ["Nur Hidayah", "Nur Hidayah", "cocok"],
    ["nur  hidayah", "Nur Hidayah", "cocok"],
    ["Nurhidayah", "Nur Hidayah", "spasi"],
    ["Soemantri", "Sumantri", "ejaan"],
    ["Hidajat", "Hidayat", "ejaan"],
    ["Djoko Susilo", "Joko Susilo", "ejaan"],
    ["M. Rizki", "Muhammad Rizki", "singkatan"],
    ["Nur Hidayat", "Nur Hidayah", "huruf"],
    ["Muhamad Rizki", "Muhammad Rizki", "huruf"],
    ["Dewi Ayu Lestari", "Dewi Lestari", "kata"],
    ["Dewi Lestari", "Dewi Ayu Lestari", "kata"],
    ["Siti Rahmawati", "Nur Hidayah", "beda-jauh"],
  ];
  it.each(cases)("%s vs %s -> %s", (t, r, want) => {
    expect(classify(t, r)).toBe(want);
  });
});

const B = { akta: "Dewi Lestari", kk: "Dewi Lestari", ktp: "Dewi Lestari", ijazah: "Dewi Ayu Lestari", bpjs: "Dewi Ayu Lestari" };

describe("diagnose (prototipe)", () => {
  it("skenario A: pembetulan, Dukcapil lalu Sekolah", () => {
    const d = diagnose({ akta: "Nur Hidayah", kk: "Nur Hidayah", ktp: "Nurhidayah", ijazah: "Nur Hidayat", bpjs: "" });
    expect(d.reference).toBe("akta");
    expect(d.path).toBe("pembetulan");
    expect(d.steps.map((s) => s.office)).toEqual(["dukcapil", "sekolah"]);
    expect(d.summary).toEqual({ present: 4, matching: 2, off: 2 });
  });

  it("skenario B: pilih nama dulu, lalu dua jalur", () => {
    expect(diagnose(B).needs).toBe("pilih-nama");
    expect(diagnose(B).path).toBeNull();
    const ubah = diagnose(B, { choice: "ubah-acuan" });
    expect(ubah.path).toBe("perubahan");
    expect(ubah.steps.map((s) => s.office)).toEqual(["pn", "dukcapil", "sekolah", "bpjs"]);
    const ikuti = diagnose(B, { choice: "ikuti-acuan" });
    expect(ikuti.path).toBe("pembetulan");
    expect(ikuti.steps.map((s) => s.office)).toEqual(["sekolah", "bpjs"]);
  });

  it("dokumen orang lain: konfirmasi pemilik", () => {
    const n = { akta: "Nur Hidayah", kk: "Nur Hidayah", ktp: "Nur Hidayah", ijazah: "", bpjs: "Siti Rahmawati" };
    expect(diagnose(n).needs).toBe("konfirmasi-pemilik");
    expect(diagnose(n).steps).toHaveLength(0);
    const ya = diagnose(n, { owner: "ya" });
    expect(ya.needs).toBeNull();
    expect(ya.steps.map((s) => s.office)).toEqual(["bpjs"]);
  });

  it("semua selaras", () => {
    const n = "Nur Hidayah";
    expect(diagnose({ akta: n, kk: n, ktp: n, ijazah: n, bpjs: n }).path).toBe("selaras");
  });

  it("KK dan KTP salah: satu langkah Dukcapil, KK sebelum KTP", () => {
    const d = diagnose({ akta: "Muhammad Rizki", kk: "Muhamad Rizki", ktp: "Muhamad Rizki", ijazah: "", bpjs: "" });
    expect(d.steps[0]!.docs).toEqual(["kk", "ktp"]);
  });

  it("penjajaran: spasi hilang menjadi satu sel gap", () => {
    const cells = align("NURHIDAYAH", "NUR HIDAYAH");
    expect(cells.filter((c) => c.st === "gap")).toHaveLength(1);
    expect(cells.find((c) => c.st === "gap")!.ref).toBe(" ");
  });

  it("ejaan lama di ijazah: hanya sekolah", () => {
    const d = diagnose({ akta: "Muhammad Hidayat", kk: "Muhammad Hidayat", ktp: "Muhammad Hidayat", ijazah: "Moehammad Hidajat", bpjs: "Muhammad Hidayat" });
    expect(d.rows.find((x) => x.doc.id === "ijazah")!.kind).toBe("ejaan");
    expect(d.steps.map((s) => s.office)).toEqual(["sekolah"]);
  });

  it("format Permendagri 73/2022", () => {
    expect(validateFormat("Hidayah").find((x) => x.id === "kata")!.ok).toBe(false);
    expect(validateFormat("M. Rizki").find((x) => x.id === "singkatan")!.ok).toBe(false);
    expect(validateFormat("A".repeat(61) + " B").find((x) => x.id === "panjang")!.ok).toBe(false);
  });
});

describe("aturan baru R1–R5", () => {
  it("R1 guardrail Akta ≠ KK", () => {
    const d = diagnose({ akta: "Muhammad Rizki", kk: "Muhamad Rizki", ktp: "Muhamad Rizki", ijazah: "Muhamad Rizki", bpjs: "" });
    expect(d.guardrail).toBe("acuan-tidak-selaras");
    expect(d.sarankanKonsultasi).toBe(false);
    expect(d.steps.map((s) => s.office)).toEqual(["dukcapil", "sekolah"]);
    expect(d.steps[0]!.docs).toEqual(["kk", "ktp"]);
    expect(diagnose({ akta: "Nur Hidayah", kk: "Nur Hidayah", ktp: "Nurhidayah" }).guardrail).toBeNull();
  });

  it("R1 sarankan konsultasi bila Akta–KK beda kata", () => {
    const d = diagnose({ akta: "Dewi Lestari", kk: "Dewi Ayu Lestari" });
    expect(d.guardrail).toBe("acuan-tidak-selaras");
    expect(d.sarankanKonsultasi).toBe(true);
  });

  it("R3 skor skenario A = 2 dari 4", () => {
    expect(skor(diagnose({ akta: "Nur Hidayah", kk: "Nur Hidayah", ktp: "Nurhidayah", ijazah: "Nur Hidayat" }))).toEqual({ cocok: 2, total: 4 });
  });

  it("R4 Rute Hemat: PN, MPP, Sekolah", () => {
    const steps = diagnose(B, { choice: "ubah-acuan" }).steps;
    expect(gabungMpp(steps, ["dukcapil", "bpjs"]).map((s) => s.office)).toEqual(["pn", "mpp", "sekolah"]);
    expect(gabungMpp(steps, null)).toBe(steps);
  });

  it("R5 perkiraan selesai dalam hari kerja", () => {
    const senin = new Date(2026, 11, 7);
    const steps = diagnose({ akta: "Nur Hidayah", kk: "Nur Hidayah", ktp: "Nurhidayah", ijazah: "Nur Hidayat" }).steps;
    const hasil = perkiraanSelesai(senin, steps, { dukcapil: 3, sekolah: 7 });
    expect(hasil?.toDateString()).toBe(new Date(2026, 11, 21).toDateString());
    expect(perkiraanSelesai(senin, diagnose(B, { choice: "ubah-acuan" }).steps, { dukcapil: 3 })).toBeNull();
  });
});
