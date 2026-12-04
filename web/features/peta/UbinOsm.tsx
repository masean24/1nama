"use client";

import { useRef, useState } from "react";
import { TileLayer } from "react-leaflet";

const BATAS_GAGAL = 4;

/*
 * Ubin OpenStreetMap untuk semua peta. Bila ubin gagal dimuat (offline, diblokir, server ubin mati)
 * dan belum ada satu pun yang berhasil, tampilkan pesan pengganti di atas peta (plan/07 §4 uji offline).
 * Isi halaman di luar peta (daftar langkah, daftar kantor) tidak bergantung pada ubin.
 */
export function UbinOsm({ pesan }: { pesan: string }) {
  const hitung = useRef({ gagal: 0, muat: 0 });
  const [gagal, setGagal] = useState(false);

  return (
    <>
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">kontributor OpenStreetMap</a>'
        maxZoom={19}
        // Situs memasang Referrer-Policy: no-referrer. OSM menolak (403) ubin tanpa Referer,
        // jadi khusus ubin kirim origin saja. Path tidak ikut, dan nama warga tidak pernah ada di URL.
        referrerPolicy="strict-origin-when-cross-origin"
        eventHandlers={{
          tileload: () => {
            hitung.current.muat += 1;
            if (gagal) setGagal(false);
          },
          tileerror: () => {
            hitung.current.gagal += 1;
            if (!gagal && hitung.current.muat === 0 && hitung.current.gagal >= BATAS_GAGAL) setGagal(true);
          },
        }}
      />
      {gagal && (
        <div className="pointer-events-none absolute inset-x-3 top-3 z-[1000] flex justify-center">
          <p role="status" className="max-w-[420px] rounded-[12px] border border-line bg-panel px-4 py-3 text-[14px] leading-[1.5] text-text shadow-card">
            <span className="font-medium">Peta tidak bisa dimuat.</span> {pesan}
          </p>
        </div>
      )}
    </>
  );
}
