/*
 * Klien GET /v1/berkas (plan/api/openapi.yaml): checklist per jenis kantor dan jalur.
 * Tanpa server, atau saat server gagal, dipakai berkasLokal() dari CHECKLIST di lib/data/kantor.ts (data simulasi).
 * Permintaan hanya memuat jenis kantor, jalur, dan kota; tidak ada nama atau data warga.
 */
import { CHECKLIST } from "@/lib/data/kantor";
import type { OfficeKind } from "@/lib/rules";
import { API_BASE, memakaiMock } from "./laporan";
import { RespBerkasSkema, type Berkas, type ButirBerkas } from "./skema";

export type { Berkas, ButirBerkas };
export type Jalur = "pembetulan" | "perubahan";

const SUMBER_LOKAL = "Data simulasi prototipe";
const CEK_LOKAL = "2026-11-30";

function slug(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

function daftarLokal(jenis: OfficeKind): string[] {
  if (jenis === "mpp") return [...CHECKLIST.dukcapil, ...CHECKLIST.bpjs.filter((b) => !CHECKLIST.dukcapil.includes(b))];
  return CHECKLIST[jenis];
}

/** Checklist lokal dalam bentuk kontrak Berkas. */
export function berkasLokal(jenis: OfficeKind, jalur: Jalur | null): Berkas {
  return {
    jenis,
    jalur,
    butir: daftarLokal(jenis).map((label) => ({
      id: slug(label),
      label,
      keterangan: null,
      // Butir bersyarat ("bila …") tidak wajib.
      wajib: !/\bbila\b/i.test(label),
    })),
    sumber: SUMBER_LOKAL,
    dicekPada: CEK_LOKAL,
    terverifikasi: false,
  };
}

/** Melempar galat bila server tidak menjawab dengan bentuk yang sesuai kontrak. */
export async function ambilBerkas(jenis: OfficeKind, jalur: Jalur | null, kota: string | null, signal?: AbortSignal): Promise<Berkas> {
  if (memakaiMock) return berkasLokal(jenis, jalur);
  const q = new URLSearchParams({ jenis });
  if (jalur) q.set("jalur", jalur);
  if (kota) q.set("kota", kota);
  const res = await fetch(`${API_BASE}/v1/berkas?${q}`, { credentials: "omit", cache: "no-store", signal });
  if (!res.ok) throw new Error(`GET /v1/berkas ${res.status}`);
  return RespBerkasSkema.parse(await res.json()).data;
}
