"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Titik } from "./rute";

export type StatusLokasiWarga = "mati" | "meminta" | "aktif" | "ditolak" | "tidak-tersedia";

export interface LokasiWargaState {
  status: StatusLokasiWarga;
  posisi: Titik | null;
  akurasiM: number | null;
  aktifkan: () => void;
  matikan: () => void;
}

/**
 * Pembaca lokasi perangkat (hanya di peramban warga).
 * Izin baru diminta saat warga menekan tombol secara sadar; koordinat hanya hidup
 * di memori komponen React dan tidak pernah disimpan atau dikirim ke server.
 */
export function useLokasiWarga(onLokasiPertama?: (pos: Titik) => void): LokasiWargaState {
  const [status, setStatus] = useState<StatusLokasiWarga>("mati");
  const [posisi, setPosisi] = useState<Titik | null>(null);
  const [akurasiM, setAkurasiM] = useState<number | null>(null);
  const watchIdRef = useRef<number | null>(null);
  const sudahPertamaRef = useRef(false);
  const callbackRef = useRef(onLokasiPertama);

  useEffect(() => {
    callbackRef.current = onLokasiPertama;
  }, [onLokasiPertama]);

  const bersihkan = useCallback(() => {
    if (watchIdRef.current !== null && typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  }, []);

  const matikan = useCallback(() => {
    bersihkan();
    setPosisi(null);
    setAkurasiM(null);
    setStatus("mati");
  }, [bersihkan]);

  const aktifkan = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setStatus("tidak-tersedia");
      return;
    }
    bersihkan();
    sudahPertamaRef.current = false;
    setStatus("meminta");
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const titik: Titik = [pos.coords.latitude, pos.coords.longitude];
        setPosisi(titik);
        setAkurasiM(Math.round(pos.coords.accuracy));
        setStatus("aktif");
        if (!sudahPertamaRef.current) {
          sudahPertamaRef.current = true;
          callbackRef.current?.(titik);
        }
      },
      (err) => {
        bersihkan();
        setPosisi(null);
        setAkurasiM(null);
        if (err.code === 1) {
          setStatus("ditolak");
        } else {
          setStatus("tidak-tersedia");
        }
      },
      {
        enableHighAccuracy: true,
        maximumAge: 15_000,
        timeout: 15_000,
      },
    );
  }, [bersihkan]);

  useEffect(() => bersihkan, [bersihkan]);

  return { status, posisi, akurasiM, aktifkan, matikan };
}
