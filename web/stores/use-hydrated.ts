"use client";

import { useSyncExternalStore } from "react";
import { useCek, type CekState } from "./cek";

const noop = () => () => {};

/*
 * false hanya selama hidrasi HTML server; true pada setiap render klien lain.
 * Store sesi sudah dimuat dari sessionStorage saat modul dievaluasi (lihat stores/cek.ts),
 * jadi saat berpindah halaman di klien, isi layar sudah lengkap pada commit pertama.
 * Itu penting agar elemen bersama (komparator, judul) ada saat View Transition memotret halaman baru.
 */
export function useCekHydrated() {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}

/** Seperti useCek(selector), tetapi selama hidrasi mengembalikan nilai awal agar sama dengan HTML server. */
export function useCekView<T>(selector: (s: CekState) => T): T {
  const ready = useCekHydrated();
  const v = useCek(selector);
  return ready ? v : selector(useCek.getInitialState());
}
