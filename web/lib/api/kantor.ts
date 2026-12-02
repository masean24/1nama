/*
 * Klien GET /v1/kantor (plan/api/openapi.yaml), hanya kolom `indeks` per kantor.
 * Nama, alamat, tarif, dan koordinat tetap dari data kurasi di lib/data/kantor.ts.
 * Bila NEXT_PUBLIC_API_BASE_URL kosong, indeks diambil dari mock di browser (lib/api/laporan.ts).
 */
import { semuaKantor } from "@/lib/data/kantor";
import type { Indeks } from "@/lib/lapor/model";
import { API_BASE, indeksKantor, memakaiMock } from "./laporan";

export type PetaIndeks = Record<string, Indeks>;

export const INDEKS_KOSONG: Indeks = { n: 0, rataHari: null, persenTidakDiminta: null, status: "kurang-data", simulasi: true };

/** Indeks semua kantor, dikunci ID kantor. Melempar galat bila server tidak menjawab dengan benar. */
export async function ambilIndeksKantor(signal?: AbortSignal): Promise<PetaIndeks> {
  if (memakaiMock) {
    return Object.fromEntries(semuaKantor().flatMap(({ kantor }) => kantor.map((k) => [k.id, indeksKantor(k.id)])));
  }
  const res = await fetch(`${API_BASE}/v1/kantor`, { credentials: "omit", cache: "no-store", signal });
  if (!res.ok) throw new Error(`GET /v1/kantor ${res.status}`);
  const json = (await res.json()) as { data?: { id: string; indeks: Indeks }[] };
  if (!Array.isArray(json.data)) throw new Error("GET /v1/kantor: bentuk respons tidak sesuai");
  return Object.fromEntries(json.data.map((k) => [k.id, k.indeks]));
}
