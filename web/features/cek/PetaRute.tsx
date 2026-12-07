"use client";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useMemo, useRef } from "react";
import { MapContainer, Marker, Polyline, useMap } from "react-leaflet";
import { htmlPinKantor } from "@/features/peta/ikon-kantor";
import { UbinOsm } from "@/features/peta/UbinOsm";
import { LapisLokasiTransit } from "@/features/peta/LapisLokasiTransit";
import { usePetaTerpasang } from "@/features/peta/usePetaTerpasang";
import type { TitikTransit } from "@/lib/data/kantor";
import { ruteUrut, type Titik } from "@/lib/peta/rute";
import type { OfficeKind } from "@/lib/rules";

/*
 * Peta rute kunjungan: pin berikon jenis kantor dengan lencana nomor urut, dan garis jalan antarkantor
 * yang sudah dipra-hitung (lib/peta/rute.ts). Hanya koordinat kantor publik; lokasi warga tidak dipakai.
 */

export interface Henti {
  id: string;
  nomor: number;
  nama: string;
  kotaLabel: string;
  lokasi: Titik;
  jenis: OfficeKind;
  /** Lokasi kantor masih data simulasi prototipe. */
  simulasi: boolean;
  transit: TitikTransit[];
}

const kurangiGerak = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function PetaRute(props: {
  henti: Henti[];
  aktif: number | null;
  onPilih: (nomor: number) => void;
  lokasiWarga?: Titik | null;
  tampilTransit?: boolean;
}) {
  // Lepas peta saat halaman disembunyikan Next.js, pasang baru saat tampil lagi (usePetaTerpasang).
  if (!usePetaTerpasang()) return <div className="size-full bg-panel-2" aria-hidden="true" />;
  return <IsiPetaRute {...props} />;
}

function IsiPetaRute({
  henti,
  aktif,
  onPilih,
  lokasiWarga = null,
  tampilTransit = true,
}: {
  henti: Henti[];
  aktif: number | null;
  onPilih: (nomor: number) => void;
  lokasiWarga?: Titik | null;
  tampilTransit?: boolean;
}) {
  const ruas = useMemo(() => ruteUrut(henti.map((h) => h.id)), [henti]);
  const lokasi = useMemo(() => new Map(henti.map((h) => [h.id, h.lokasi])), [henti]);
  const transitAktif = useMemo(
    () => (tampilTransit ? henti.flatMap((h) => h.transit) : []),
    [tampilTransit, henti],
  );

  // Garis tiap ruas; ruas tanpa data jalan digambar lurus putus-putus sebagai cadangan.
  const garis = ruas.map((r, i) => ({
    kunci: `${r.dari}>${r.ke}`,
    titik: r.ruas ? r.ruas.titik : [lokasi.get(r.dari)!, lokasi.get(r.ke)!],
    lurus: !r.ruas,
    // Ruas ke-i menuju henti bernomor i + 2.
    keAktif: aktif === i + 2,
  }));
  const adaAktif = aktif !== null && aktif > 1;
  const titikKamera = [
    ...garis.flatMap((g) => g.titik),
    ...henti.map((h) => h.lokasi),
    ...(lokasiWarga ? [lokasiWarga] : []),
  ];
  const kunciKamera = `${henti.map((h) => h.id).join(",")}|${lokasiWarga ? "gps" : "no"}`;

  return (
    <MapContainer center={henti[0]?.lokasi ?? [-6.2, 106.845]} zoom={13} minZoom={10} maxZoom={18} className="peta-ubin size-full" attributionControl>
      <UbinOsm pesan="Daftar langkah dan alamat kantor di bawah tetap bisa dipakai." />
      <Kamera titik={titikKamera} kunci={kunciKamera} />
      {lokasiWarga && henti[0] && (
        <Polyline
          positions={[lokasiWarga, henti[0].lokasi]}
          pathOptions={{ className: "garis-warga", weight: 3, dashArray: "5 8", lineCap: "round", interactive: false }}
        />
      )}
      {garis.map((g) => (
        <Polyline
          key={`alas-${g.kunci}-${g.keAktif}`}
          positions={g.titik}
          pathOptions={{ className: g.keAktif ? "garis-alas-aktif" : "garis-alas", weight: g.keAktif ? 10 : 9, interactive: false }}
        />
      ))}
      {garis.map((g) => (
        <Polyline
          key={`${g.kunci}-${g.keAktif}-${adaAktif}`}
          positions={g.titik}
          pathOptions={{
            className: `${g.keAktif ? "garis-rute-aktif" : "garis-rute"} ${adaAktif && !g.keAktif ? "garis-redup" : ""}`,
            weight: g.keAktif ? 6 : 5,
            dashArray: g.lurus ? "2 10" : undefined,
            lineCap: "round",
            interactive: false,
          }}
        />
      ))}
      {henti.map((h) => (
        <Pin key={`${h.id}-${aktif === h.nomor}`} h={h} aktif={aktif === h.nomor} onPilih={onPilih} />
      ))}
      <LapisLokasiTransit lokasiWarga={lokasiWarga} transit={transitAktif} />
    </MapContainer>
  );
}

function Pin({ h, aktif, onPilih }: { h: Henti; aktif: boolean; onPilih: (nomor: number) => void }) {
  const icon = useMemo(
    () =>
      L.divIcon({
        className: "",
        html: htmlPinKantor(h.jenis, `pin-langkah${h.jenis === "pn" ? " pin-langkah-pn" : ""}${aktif ? " pin-terpilih" : ""}`, h.nomor),
        iconSize: [40, 46],
        iconAnchor: [18, 44],
      }),
    [h.nomor, h.jenis, aktif],
  );
  return (
    <Marker
      position={h.lokasi}
      icon={icon}
      zIndexOffset={aktif ? 1000 : 0}
      title={`Langkah ${h.nomor}: ${h.nama}`}
      alt={`Langkah ${h.nomor}: ${h.nama}`}
      keyboard
      eventHandlers={{ click: () => onPilih(h.nomor), keypress: (e) => (e.originalEvent as KeyboardEvent).key === "Enter" && onPilih(h.nomor) }}
    />
  );
}

/** Muat seluruh rute di layar; bergerak lagi hanya bila urutan kantor berubah (misalnya Rute Hemat). */
function Kamera({ titik, kunci }: { titik: Titik[]; kunci: string }) {
  const map = useMap();
  const pertama = useRef(true);
  useEffect(() => {
    if (!titik.length) return;
    map.invalidateSize();
    const batas = L.latLngBounds(titik);
    const opsi = { padding: L.point(36, 36), maxZoom: 15 };
    // Pemuatan pertama langsung di tempat; perubahan urutan terbang pelan kecuali gerak dikurangi.
    if (pertama.current || kurangiGerak()) map.fitBounds(batas, { ...opsi, animate: false });
    else map.flyToBounds(batas, { ...opsi, duration: 0.8 });
    pertama.current = false;
    // Titik dihitung ulang setiap render; kamera cukup mengikuti himpunan kantor.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kunci, map]);

  // Bila ukuran peta berubah (putar layar, ubah jendela), muat ulang seluruh rute selama warga belum menggeser peta sendiri.
  useEffect(() => {
    let digeser = false;
    const tandai = () => (digeser = true);
    map.on("dragstart", tandai);
    const amati = new ResizeObserver(() => {
      map.invalidateSize();
      if (!digeser && titik.length) map.fitBounds(L.latLngBounds(titik), { padding: L.point(36, 36), maxZoom: 15, animate: false });
    });
    amati.observe(map.getContainer());
    return () => {
      amati.disconnect();
      map.off("dragstart", tandai);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kunci, map]);
  return null;
}
