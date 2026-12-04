/*
 * Klien GET /v1/meta (plan/api/openapi.yaml). Ambang indeks dan tanggal cek data berasal dari sini.
 * Tanpa server (NEXT_PUBLIC_API_BASE_URL kosong) atau saat server gagal, dipakai META_LOKAL yang sama dengan mock.
 */
import { API_BASE, memakaiMock } from "./laporan";
import { MetaSkema, type Meta } from "./skema";

export type { Meta };

/** Nilai yang dipakai mock dan cadangan. Sama dengan bawaan hitungIndeks di lib/lapor/model.ts. */
export const META_LOKAL: Meta = {
  dataDicekPada: "2026-11-30",
  indeksMinLaporan: 5,
  indeksAmbangBebasPungli: 90,
  simulasi: true,
};

/** Melempar galat bila server tidak menjawab dengan bentuk yang sesuai kontrak. */
export async function ambilMeta(signal?: AbortSignal): Promise<Meta> {
  if (memakaiMock) return META_LOKAL;
  const res = await fetch(`${API_BASE}/v1/meta`, { credentials: "omit", cache: "no-store", signal });
  if (!res.ok) throw new Error(`GET /v1/meta ${res.status}`);
  return MetaSkema.parse(await res.json());
}
