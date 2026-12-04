"use client";

import { useEffect, useState } from "react";
import { ambilMeta, META_LOKAL, type Meta } from "@/lib/api/meta";

// Satu permintaan GET /v1/meta per kunjungan; semua komponen memakai hasil yang sama.
let tersimpan: Meta | null = null;
let janji: Promise<Meta> | null = null;

/**
 * Meta dari API (ambang indeks, tanggal cek data). Render pertama memakai META_LOKAL agar sama dengan HTML server;
 * nilai dari server menggantikannya begitu tiba. Galat jaringan atau bentuk respons salah: tetap META_LOKAL.
 */
export function useMeta(): Meta {
  const [meta, setMeta] = useState<Meta>(tersimpan ?? META_LOKAL);
  useEffect(() => {
    if (tersimpan) return;
    janji ??= ambilMeta().catch(() => META_LOKAL);
    let hidup = true;
    janji.then((m) => {
      tersimpan = m;
      if (hidup) setMeta(m);
    });
    return () => {
      hidup = false;
    };
  }, []);
  return meta;
}
