"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { bacaProgres, mulaiProgres, tandaiSelesai, ubahStatus, type Progres, type StatusLangkah } from "@/lib/progres/model";
import type { DiagnoseOptions, DocId, Names, Step } from "@/lib/rules";

/*
 * State Pantau Progres (plan/03 §5: useProgresStore). Disimpan di localStorage (satunama:v1:progres)
 * hanya setelah warga menekan "Mulai pantau progres". Tidak pernah dikirim ke jaringan atau masuk URL.
 */
export const KUNCI_PROGRES = "satunama:v1:progres";

interface ProgresStore {
  progres: Progres | null;
  mulai: (names: Names, pilihan: DiagnoseOptions, steps: Step[], kota: string, tanggal: string) => void;
  ubah: (i: number, status: StatusLangkah, tanggal: string) => void;
  selesai: (i: number, namaBaru: Partial<Record<DocId, string>>, tanggal: string) => void;
}

export const useProgres = create<ProgresStore>()(
  persist(
    (set) => ({
      progres: null,
      mulai: (names, pilihan, steps, kota, tanggal) => set({ progres: mulaiProgres(names, pilihan, steps, kota, tanggal) }),
      ubah: (i, status, tanggal) => set((s) => (s.progres ? { progres: ubahStatus(s.progres, i, status, tanggal) } : s)),
      selesai: (i, namaBaru, tanggal) => set((s) => (s.progres ? { progres: tandaiSelesai(s.progres, i, namaBaru, tanggal) } : s)),
    }),
    {
      name: KUNCI_PROGRES,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: ({ progres }) => ({ progres }),
      // Data rusak atau dari versi lain dibuang, bukan dipaksakan ke bentuk baru.
      merge: (tersimpan, kini) => ({ ...kini, progres: bacaProgres((tersimpan as { progres?: unknown } | undefined)?.progres) }),
    },
  ),
);

if (typeof window !== "undefined") void useProgres.persist.rehydrate();
