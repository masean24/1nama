"use client";

import { useEffect, useState } from "react";
import { ambilIndeksKantor, type PetaIndeks } from "@/lib/api/kantor";

export type MuatIndeks = { status: "memuat" } | { status: "siap"; indeks: PetaIndeks } | { status: "galat" };

/**
 * Indeks semua kantor dari GET /v1/kantor (atau mock bila tanpa server).
 * `versi` dinaikkan pemanggil setelah laporan terkirim agar indeks dimuat ulang.
 * Hanya berjalan setelah hidrasi (`aktif`), karena mock membaca localStorage.
 */
export function useIndeksKantor(aktif: boolean, versi = 0): MuatIndeks {
  const [hasil, setHasil] = useState<MuatIndeks>({ status: "memuat" });

  useEffect(() => {
    if (!aktif) return;
    const ctrl = new AbortController();
    ambilIndeksKantor(ctrl.signal).then(
      (indeks) => setHasil({ status: "siap", indeks }),
      () => {
        if (!ctrl.signal.aborted) setHasil({ status: "galat" });
      },
    );
    return () => ctrl.abort();
  }, [aktif, versi]);

  return hasil;
}
