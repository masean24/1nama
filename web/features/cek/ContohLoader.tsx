"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { isSkenario } from "@/lib/data/skenario";
import { useCek } from "@/stores/cek";

/** Mengisi state dari skenario demo bila URL memuat ?contoh=a|b|c. Tidak merender apa pun. */
export function ContohLoader() {
  const contoh = useSearchParams().get("contoh");
  useEffect(() => {
    if (isSkenario(contoh)) useCek.getState().muatContoh(contoh);
  }, [contoh]);
  return null;
}
