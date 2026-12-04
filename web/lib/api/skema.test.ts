import { describe, expect, it } from "vitest";
import { berkasLokal } from "./berkas";
import { META_LOKAL } from "./meta";
import { BerkasSkema, DaftarKantorIndeksSkema, MetaSkema } from "./skema";

describe("data lokal sesuai kontrak openapi.yaml", () => {
  it("META_LOKAL lolos skema Meta", () => {
    expect(MetaSkema.parse(META_LOKAL)).toEqual(META_LOKAL);
  });

  it.each(["dukcapil", "sekolah", "pn", "bpjs", "mpp"] as const)("berkasLokal(%s) lolos skema Berkas, ID unik", (jenis) => {
    const b = BerkasSkema.parse(berkasLokal(jenis, "pembetulan"));
    expect(b.butir.length).toBeGreaterThan(0);
    expect(new Set(b.butir.map((x) => x.id)).size).toBe(b.butir.length);
  });

  it("butir bersyarat (bila …) tidak wajib", () => {
    const sptjm = berkasLokal("dukcapil", null).butir.find((b) => b.label.startsWith("SPTJM"));
    expect(sptjm?.wajib).toBe(false);
  });
});

describe("respons server yang tidak sesuai ditolak", () => {
  it("Meta tanpa indeksMinLaporan", () => {
    expect(MetaSkema.safeParse({ dataDicekPada: "2026-11-30", indeksAmbangBebasPungli: 90, simulasi: true }).success).toBe(false);
  });

  it("indeks dengan persen di luar 0–100", () => {
    const r = DaftarKantorIndeksSkema.safeParse({
      data: [{ id: "jakarta-timur-dukcapil", indeks: { n: 3, rataHari: null, persenTidakDiminta: 140, status: "sesuai", simulasi: true } }],
    });
    expect(r.success).toBe(false);
  });
});
