"use client";

import { useEffect, useState } from "react";

/**
 * Next.js menyimpan halaman yang ditinggalkan dalam keadaan tersembunyi (React Activity) lalu menampilkannya lagi
 * saat warga kembali. Saat disembunyikan, efek dibersihkan dan react-leaflet menghapus petanya; saat ditampilkan
 * lagi, MapContainer lama tidak membuat peta baru sehingga layer gagal dipasang ("Map container is being reused").
 * Hook ini mengembalikan false sejak disembunyikan sampai efek berjalan lagi, sehingga pemanggil melepas
 * MapContainer lalu memasangnya kembali dari awal.
 */
export function usePetaTerpasang(): boolean {
  const [terpasang, setTerpasang] = useState(false);
  useEffect(() => {
    // Disengaja: status ini justru harus mengikuti siklus efek (pasang/lepas), bukan turunan dari render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTerpasang(true);
    return () => setTerpasang(false);
  }, []);
  return terpasang;
}
