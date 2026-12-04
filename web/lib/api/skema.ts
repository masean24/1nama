/*
 * Skema Zod untuk respons API, disalin dari plan/api/openapi.yaml (components/schemas).
 * Respons yang tidak cocok dianggap galat; pemanggil lalu memakai data lokal.
 * Ubah file ini bersamaan dengan openapi.yaml dan catat di plan/04-kontrak-api.md §8.
 */
import { z } from "zod";

// CSP melarang eval (next.config.ts). Tanpa ini Zod mencoba new Function("") dan memicu laporan pelanggaran CSP.
z.config({ jitless: true });

export const JenisKantorSkema = z.enum(["dukcapil", "sekolah", "pn", "bpjs", "mpp"]);
export const JalurSkema = z.enum(["pembetulan", "perubahan"]);
const SlugSkema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(80);

export const MetaSkema = z.object({
  dataDicekPada: z.iso.date(),
  indeksMinLaporan: z.int().min(1),
  indeksAmbangBebasPungli: z.int().min(0).max(100),
  simulasi: z.boolean(),
});
export type Meta = z.infer<typeof MetaSkema>;

export const IndeksSkema = z.object({
  n: z.int().min(0),
  rataHari: z.number().min(0).nullable(),
  persenTidakDiminta: z.int().min(0).max(100).nullable(),
  status: z.enum(["sesuai", "perhatian", "kurang-data"]),
  simulasi: z.boolean(),
});

/** GET /v1/kantor: frontend hanya memakai id dan indeks; kolom lain diabaikan (data kurasi tetap dari lib/data). */
export const DaftarKantorIndeksSkema = z.object({
  data: z.array(z.object({ id: SlugSkema, indeks: IndeksSkema })),
});

export const ButirBerkasSkema = z.object({
  id: SlugSkema,
  label: z.string().min(1),
  keterangan: z.string().nullable(),
  wajib: z.boolean(),
});
export type ButirBerkas = z.infer<typeof ButirBerkasSkema>;

export const BerkasSkema = z.object({
  jenis: JenisKantorSkema,
  jalur: JalurSkema.nullable(),
  butir: z.array(ButirBerkasSkema),
  sumber: z.string().min(1),
  dicekPada: z.iso.date(),
  terverifikasi: z.boolean(),
});
export type Berkas = z.infer<typeof BerkasSkema>;

export const RespBerkasSkema = z.object({ data: BerkasSkema });
