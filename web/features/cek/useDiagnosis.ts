"use client";

import { useMemo } from "react";
import { diagnose } from "@/lib/rules";
import { useCek } from "@/stores/cek";

/** Diagnosis dihitung ulang dari state; tidak ada hasil yang disimpan terpisah. */
export function useDiagnosis() {
  const names = useCek((s) => s.names);
  const pilihan = useCek((s) => s.pilihan);
  return useMemo(() => diagnose(names, pilihan), [names, pilihan]);
}
