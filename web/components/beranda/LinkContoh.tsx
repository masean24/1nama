"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { SkenarioId } from "@/lib/data/skenario";
import { useCek } from "@/stores/cek";

/*
 * Tautan ke diagnosis contoh. Skenario dimuat ke store sebelum navigasi, sehingga komparator di
 * halaman tujuan sudah terisi saat View Transition memotretnya dan Meja Huruf bisa bermorf ke sana.
 */
export function LinkContoh({ contoh, className, children }: { contoh: SkenarioId; className?: string; children: ReactNode }) {
  return (
    <Link
      href={`/cek/diagnosis?contoh=${contoh}`}
      transitionTypes={["nav-forward"]}
      onClick={() => useCek.getState().muatContoh(contoh)}
      className={className}
    >
      {children}
    </Link>
  );
}
