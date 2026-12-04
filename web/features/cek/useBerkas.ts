"use client";

import { useEffect, useState } from "react";
import { ambilBerkas, berkasLokal, type Berkas, type Jalur } from "@/lib/api/berkas";
import { memakaiMock } from "@/lib/api/laporan";
import type { OfficeKind } from "@/lib/rules";

export type SumberBerkas = "api" | "lokal" | "cadangan";

/**
 * Checklist satu langkah dari GET /v1/berkas. Checklist lokal langsung tampil (tanpa layar kosong atau
 * pergeseran tata letak), lalu diganti data server bila tersedia. "cadangan" berarti server gagal dan data lokal dipakai.
 */
export function useBerkas(jenis: OfficeKind, jalur: Jalur | null, kota: string): { berkas: Berkas; sumber: SumberBerkas } {
  const kunci = `${jenis}|${jalur ?? ""}|${kota}`;
  const [hasil, setHasil] = useState<{ kunci: string; berkas: Berkas; sumber: SumberBerkas } | null>(null);

  useEffect(() => {
    if (memakaiMock) return;
    const ctrl = new AbortController();
    ambilBerkas(jenis, jalur, kota, ctrl.signal).then(
      (berkas) => setHasil({ kunci, berkas, sumber: "api" }),
      () => {
        if (!ctrl.signal.aborted) setHasil({ kunci, berkas: berkasLokal(jenis, jalur), sumber: "cadangan" });
      },
    );
    return () => ctrl.abort();
  }, [kunci, jenis, jalur, kota]);

  if (hasil?.kunci === kunci) return { berkas: hasil.berkas, sumber: hasil.sumber };
  return { berkas: berkasLokal(jenis, jalur), sumber: "lokal" };
}
