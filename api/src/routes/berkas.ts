import { asc, eq } from "drizzle-orm";
import { Hono } from "hono";
import type { AppConfig } from "../config.js";
import type { AppDb } from "../db/client.js";
import { berkasButir } from "../db/schema.js";
import { galatJson, JalurSchema, JenisKantorSchema, SlugSchema, type Jalur, type JenisKantor } from "../domain/contract.js";

type BerkasRow = typeof berkasButir.$inferSelect;

async function loadBerkasForJenis(
  db: AppDb,
  jenis: Exclude<JenisKantor, "mpp">,
  jalur: Jalur | null,
  kota: string | null,
): Promise<BerkasRow[]> {
  const rows = await db
    .select()
    .from(berkasButir)
    .where(eq(berkasButir.jenis, jenis))
    .orderBy(asc(berkasButir.urutan));

  const kotaSpecific = kota ? rows.filter((r) => r.kota === kota) : [];
  const byKota = kotaSpecific.length > 0 ? kotaSpecific : rows.filter((r) => r.kota === null);

  const jalurSpecific = jalur ? byKota.filter((r) => r.jalur === jalur) : [];
  return jalurSpecific.length > 0 ? jalurSpecific : byKota.filter((r) => r.jalur === null);
}

export function createBerkasRoutes(db: AppDb, config: AppConfig) {
  const app = new Hono();

  app.get("/", async (c) => {
    const rawQuery = c.req.queries();
    for (const key of Object.keys(rawQuery)) {
      if (key !== "jenis" && key !== "jalur" && key !== "kota") {
        return galatJson(c, 400, "VALIDASI", `Parameter query tidak dikenal: ${key}.`, key);
      }
    }

    const jenisValues = rawQuery.jenis ?? [];
    if (jenisValues.length !== 1) {
      return galatJson(c, 400, "VALIDASI", "Parameter query jenis wajib diisi satu nilai.", "jenis");
    }
    const parsedJenis = JenisKantorSchema.safeParse(jenisValues[0]);
    if (!parsedJenis.success) {
      return galatJson(c, 400, "VALIDASI", "Parameter jenis kantor tidak valid.", "jenis");
    }

    const jalurValues = rawQuery.jalur ?? [];
    if (jalurValues.length > 1) {
      return galatJson(c, 400, "VALIDASI", "Parameter jalur hanya boleh satu nilai.", "jalur");
    }
    let jalur: Jalur | null = null;
    if (jalurValues[0] !== undefined) {
      const parsedJalur = JalurSchema.safeParse(jalurValues[0]);
      if (!parsedJalur.success) {
        return galatJson(c, 400, "VALIDASI", "Parameter jalur tidak valid.", "jalur");
      }
      jalur = parsedJalur.data;
    }

    const kotaValues = rawQuery.kota ?? [];
    if (kotaValues.length > 1) {
      return galatJson(c, 400, "VALIDASI", "Parameter kota hanya boleh satu nilai.", "kota");
    }
    let kota: string | null = null;
    if (kotaValues[0] !== undefined) {
      const parsedKota = SlugSchema.safeParse(kotaValues[0]);
      if (!parsedKota.success) {
        return galatJson(c, 400, "VALIDASI", "Parameter kota tidak valid.", "kota");
      }
      kota = parsedKota.data;
    }

    const jenis = parsedJenis.data;
    let items: BerkasRow[];
    let sumberOverride: string | null = null;

    if (jenis === "mpp") {
      const [dukcapilItems, bpjsItems] = await Promise.all([
        loadBerkasForJenis(db, "dukcapil", jalur, kota),
        loadBerkasForJenis(db, "bpjs", jalur, kota),
      ]);
      const seen = new Set<string>();
      items = [...dukcapilItems, ...bpjsItems].filter((item) => {
        if (seen.has(item.id)) return false;
        seen.add(item.id);
        return true;
      });
      sumberOverride = "https://mpp.jakarta.go.id";
    } else {
      items = await loadBerkasForJenis(db, jenis, jalur, kota);
    }

    if (items.length === 0) {
      return galatJson(c, 404, "TIDAK_DITEMUKAN", "Checklist berkas tidak ditemukan.", "jenis");
    }

    const first = items[0]!;
    const latestDicekPada = items.reduce(
      (latest, item) => (item.dicekPada > latest ? item.dicekPada : latest),
      first.dicekPada || config.dataDicekPada,
    );

    return c.json({
      data: {
        jenis,
        jalur,
        butir: items.map((item) => ({
          id: item.id,
          label: item.label,
          keterangan: item.keterangan,
          wajib: item.wajib,
        })),
        sumber: sumberOverride ?? first.sumber,
        dicekPada: latestDicekPada,
        terverifikasi: items.every((item) => item.terverifikasi),
      },
    });
  });

  return app;
}
