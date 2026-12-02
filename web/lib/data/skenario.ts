import type { Names } from "@/lib/rules";

/** Tiga skenario demo juri (docs/06). Nama di sini contoh, bukan data warga. */
export const SKENARIO = {
  a: {
    label: "A · Salah 1 huruf",
    keperluan: "CPNS",
    tenggatHari: 18,
    names: { akta: "Nur Hidayah", kk: "Nur Hidayah", ktp: "Nurhidayah", ijazah: "Nur Hidayat", bpjs: "" } satisfies Names,
  },
  b: {
    label: "B · Beda kata",
    keperluan: "Kerja",
    tenggatHari: null,
    names: { akta: "Dewi Lestari", kk: "Dewi Lestari", ktp: "Dewi Lestari", ijazah: "Dewi Ayu Lestari", bpjs: "Dewi Ayu Lestari" } satisfies Names,
  },
  c: {
    label: "C · Ejaan lama",
    keperluan: "Kuliah",
    tenggatHari: null,
    names: {
      akta: "Muhammad Hidayat",
      kk: "Muhammad Hidayat",
      ktp: "Muhammad Hidayat",
      ijazah: "Moehammad Hidajat",
      bpjs: "Muhammad Hidayat",
    } satisfies Names,
  },
} as const;

export type SkenarioId = keyof typeof SKENARIO;

export function isSkenario(v: string | null | undefined): v is SkenarioId {
  return v === "a" || v === "b" || v === "c";
}
