"use client";

import L from "leaflet";
import { useMemo } from "react";
import { Marker, Tooltip } from "react-leaflet";
import type { TitikTransit } from "@/lib/data/kantor";
import { formatJarak, type Titik } from "@/lib/peta/rute";
import { MODA_LABEL, htmlPinTransit, htmlPinWarga } from "./ikon-kantor";

/**
 * Lapisan pin lokasi perangkat (hanya di peramban warga) dan titik halte/stasiun umum terdekat.
 * Hanya dimuat di komponen peta client-only (PetaRute & PetaLeaflet).
 */
export function LapisLokasiTransit({
  lokasiWarga,
  transit = [],
}: {
  lokasiWarga?: Titik | null;
  transit?: TitikTransit[];
}) {
  const unik = useMemo(() => {
    const dilihat = new Set<string>();
    return transit.filter((t) => {
      const k = `${t.moda}:${t.nama.toLowerCase()}`;
      if (dilihat.has(k)) return false;
      dilihat.add(k);
      return true;
    });
  }, [transit]);

  return (
    <>
      {unik.map((t) => (
        <PinTransit key={`${t.moda}-${t.nama}`} t={t} />
      ))}
      {lokasiWarga && <PinWarga posisi={lokasiWarga} />}
    </>
  );
}

function PinTransit({ t }: { t: TitikTransit }) {
  const icon = useMemo(
    () =>
      L.divIcon({
        className: "",
        html: htmlPinTransit(t),
        iconSize: [34, 24],
        iconAnchor: [17, 12],
      }),
    [t],
  );
  const label = `${t.nama} (${MODA_LABEL[t.moda]}: ${t.rute.join(", ")}) · ±${formatJarak(t.jarakM)}`;

  return (
    <Marker position={t.lokasi} icon={icon} zIndexOffset={200} title={label} alt={label}>
      <Tooltip direction="top" offset={[0, -12]}>
        <span className="text-[12px] font-medium">{t.nama}</span>
        <span className="block text-[11px]">
          {MODA_LABEL[t.moda]}
          {t.rute.length > 0 ? ` · ${t.rute.join(", ")}` : ""} · ±{formatJarak(t.jarakM)}
        </span>
      </Tooltip>
    </Marker>
  );
}

function PinWarga({ posisi }: { posisi: Titik }) {
  const icon = useMemo(
    () =>
      L.divIcon({
        className: "",
        html: htmlPinWarga(),
        iconSize: [20, 20],
        iconAnchor: [10, 10],
      }),
    [],
  );

  return (
    <Marker
      position={posisi}
      icon={icon}
      zIndexOffset={900}
      interactive={false}
      title="Lokasimu saat ini (hanya di peramban ini)"
      alt="Lokasimu saat ini"
    />
  );
}
