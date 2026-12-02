import type { Context } from "hono";
import type { ContentfulStatusCode } from "hono/utils/http-status";
import { z } from "zod";

export const JENIS_KANTOR = ["dukcapil", "sekolah", "pn", "bpjs", "mpp"] as const;
export type JenisKantor = (typeof JENIS_KANTOR)[number];

export const JALUR = ["pembetulan", "perubahan"] as const;
export type Jalur = (typeof JALUR)[number];

export const KATEGORI_LAPORAN = ["pungli", "lambat", "baik"] as const;
export type KategoriLaporan = (typeof KATEGORI_LAPORAN)[number];

export const KISARAN_RP = ["lt50rb", "50-150rb", "150-500rb", "gt500rb"] as const;
export type KisaranRp = (typeof KISARAN_RP)[number];

export const LAYANAN = ["ktp", "kk", "akta", "ijazah", "bpjs", "penetapan-nama"] as const;
export type Layanan = (typeof LAYANAN)[number];

export const STATUS_INDEKS = ["sesuai", "perhatian", "kurang-data"] as const;
export type StatusIndeks = (typeof STATUS_INDEKS)[number];

export const KODE_GALAT = [
  "VALIDASI",
  "TURNSTILE_GAGAL",
  "TIDAK_DITEMUKAN",
  "BATAS_HARIAN",
  "TERLALU_SERING",
  "GALAT_SERVER",
] as const;
export type KodeGalat = (typeof KODE_GALAT)[number];

export const LAYANAN_SAH: Record<JenisKantor, readonly Layanan[]> = {
  dukcapil: ["ktp", "kk", "akta"],
  sekolah: ["ijazah"],
  bpjs: ["bpjs"],
  pn: ["penetapan-nama"],
  mpp: ["ktp", "kk", "akta", "bpjs"],
};

export const SlugSchema = z
  .string()
  .min(1)
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Harus berupa slug huruf kecil, angka, dan strip");

export const JenisKantorSchema = z.enum(JENIS_KANTOR);
export const JalurSchema = z.enum(JALUR);
export const KategoriLaporanSchema = z.enum(KATEGORI_LAPORAN);
export const KisaranRpSchema = z.enum(KISARAN_RP);
export const LayananSchema = z.enum(LAYANAN);
export const BulanSchema = z.string().regex(/^[0-9]{4}-(0[1-9]|1[0-2])$/, "Format bulan harus YYYY-MM");

export const LaporanBaruSchema = z
  .object({
    kantorId: SlugSchema,
    kategori: KategoriLaporanSchema,
    layanan: LayananSchema,
    bulan: BulanSchema,
    lamaHari: z.number().int().min(0).max(365).nullable(),
    kisaranRp: KisaranRpSchema.nullable(),
    turnstileToken: z.string().min(1).max(2048),
  })
  .strict()
  .superRefine((val, ctx) => {
    if (val.kategori === "pungli") {
      if (val.kisaranRp === null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["kisaranRp"],
          message: "Kolom kisaranRp wajib untuk kategori pungli.",
        });
      }
    } else {
      if (val.kisaranRp !== null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["kisaranRp"],
          message: "Kolom kisaranRp harus null selain kategori pungli.",
        });
      }
      if (val.lamaHari === null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["lamaHari"],
          message: "Kolom lamaHari wajib untuk kategori lambat dan baik.",
        });
      }
    }
  });

export type LaporanBaru = z.infer<typeof LaporanBaruSchema>;

export function galatJson(
  c: Context,
  status: ContentfulStatusCode,
  kode: KodeGalat,
  pesan: string,
  kolom: string | null = null,
) {
  return c.json(
    {
      galat: {
        kode,
        pesan,
        kolom,
      },
    },
    status,
  );
}

export function extractZodErrorField(error: z.ZodError): { kolom: string | null; pesan: string } {
  const issue = error.issues[0];
  if (!issue) {
    return { kolom: null, pesan: "Permintaan tidak sesuai skema." };
  }
  if (issue.code === z.ZodIssueCode.unrecognized_keys) {
    const unknownKey = issue.keys[0] ?? null;
    return {
      kolom: unknownKey,
      pesan: unknownKey ? `Kolom tidak dikenal: ${unknownKey}.` : "Terdapat kolom yang tidak dikenal.",
    };
  }
  const kolom = issue.path[0] !== undefined ? String(issue.path[0]) : null;
  return {
    kolom,
    pesan: issue.message,
  };
}
