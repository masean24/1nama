import { describe, expect, it } from "vitest";
import { diagnose } from "../rules";
import { namaTujuan, perluSptjm, susunSptjm, susunSurat, teksSptjm, teksSurat } from "./model";

const A = { akta: "Nur Hidayah", kk: "Nur Hidayah", ktp: "Nurhidayah", ijazah: "Nur Hidayat" };
const B = { akta: "Dewi Lestari", kk: "Dewi Lestari", ktp: "Dewi Lestari", ijazah: "Dewi Ayu Lestari", bpjs: "Dewi Ayu Lestari" };

describe("draf surat permohonan", () => {
  it("pembetulan: menyebut tulisan yang salah dan nama acuan", () => {
    const d = diagnose(A);
    const s = susunSurat(d, {}, d.steps[0]!, "Sudin Dukcapil Jakarta Timur", "Jakarta", "7 Desember 2026");
    expect(s.hal).toBe("Permohonan pembetulan nama");
    expect(s.isi).toBe("mengajukan pembetulan nama pada KTP-el yang tertulis NURHIDAYAH, seharusnya NUR HIDAYAH sesuai Akta Kelahiran.");
    expect(s.identitas[0]).toEqual({ label: "Nama", nilai: "NUR HIDAYAH" });
    expect(s.lampiran).toContain("Fotokopi dokumen pendukung yang memuat nama benar");
  });

  it("acuan KK bila Akta kosong: tidak menyebut Akta Kelahiran", () => {
    const d = diagnose({ kk: "Nur Hidayah", ktp: "Nurhidayah" });
    const s = susunSurat(d, {}, d.steps[0]!, "Sudin Dukcapil");
    expect(s.isi).toContain("sesuai Kartu Keluarga");
    expect(s.isi).not.toContain("Akta");
  });

  it("perubahan: nama tujuan adalah nama yang dipilih warga, bukan acuan lama", () => {
    const pilihan = { choice: "ubah-acuan" as const };
    const d = diagnose(B, pilihan);
    expect(namaTujuan(d, pilihan)).toBe("DEWI AYU LESTARI");

    const pn = susunSurat(d, pilihan, d.steps[0]!, "Pengadilan Negeri Jakarta Timur");
    expect(pn.isi).toBe(
      "mengajukan permohonan penetapan perubahan nama dari DEWI LESTARI menjadi DEWI AYU LESTARI, dengan alasan dan bukti sebagaimana terlampir.",
    );

    const dukcapil = susunSurat(d, pilihan, d.steps[1]!, "Sudin Dukcapil Jakarta Timur");
    expect(dukcapil.hal).toBe("Permohonan pencatatan perubahan nama");
    expect(dukcapil.isi).toContain("dari DEWI LESTARI menjadi DEWI AYU LESTARI");
    expect(dukcapil.isi).not.toContain("seharusnya DEWI LESTARI");
    expect(dukcapil.lampiran).toContain("Salinan penetapan Pengadilan Negeri tentang perubahan nama");
  });

  it("ikuti acuan: kembali ke pembetulan dengan nama acuan", () => {
    const pilihan = { choice: "ikuti-acuan" as const };
    const d = diagnose(B, pilihan);
    const s = susunSurat(d, pilihan, d.steps[0]!, "Sekolah asal");
    expect(s.isi).toBe(
      "mengajukan surat keterangan kesalahan penulisan ijazah pada Ijazah yang tertulis DEWI AYU LESTARI, seharusnya DEWI LESTARI sesuai Akta Kelahiran.",
    );
  });

  it("teks salin memuat lampiran bernomor dan tanda tangan", () => {
    const d = diagnose(A);
    const t = teksSurat(susunSurat(d, {}, d.steps[0]!, "Sudin Dukcapil Jakarta Timur"));
    expect(t).toContain("Lampiran:\n1. Fotokopi KTP-el");
    expect(t.trim().endsWith("( NUR HIDAYAH )")).toBe(true);
  });
});

describe("draf SPTJM", () => {
  it("hanya untuk pembetulan di Dukcapil atau MPP", () => {
    const a = diagnose(A);
    expect(perluSptjm(a.steps[0]!, a, {})).toBe(true);
    expect(perluSptjm(a.steps[1]!, a, {})).toBe(false);
    const pilihan = { choice: "ubah-acuan" as const };
    const b = diagnose(B, pilihan);
    expect(perluSptjm(b.steps[1]!, b, pilihan)).toBe(false);
  });

  it("menyatakan nama benar dan tulisan yang salah", () => {
    const d = diagnose(A);
    const s = susunSptjm(d, d.steps[0]!, "Jakarta", "7 Desember 2026");
    expect(s.pernyataan[0]).toBe("Nama saya yang benar adalah NUR HIDAYAH, sesuai Akta Kelahiran.");
    expect(s.pernyataan[1]).toBe("Penulisan nama NURHIDAYAH pada KTP-el merupakan kesalahan penulisan.");
    expect(s.identitas.map((b) => b.label)).toEqual(["Nama", "NIK", "Tempat/tgl lahir", "Alamat"]);
    expect(teksSptjm(s)).toContain("(meterai Rp10.000)");
  });
});
