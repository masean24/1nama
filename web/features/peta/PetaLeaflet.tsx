"use client";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useMemo, useRef } from "react";
import { MapContainer, Marker, TileLayer, useMap } from "react-leaflet";
import { HURUF_PIN, STATUS_LABEL, type KantorPeta } from "./data";

/*
 * Peta Leaflet + ubin OpenStreetMap (plan/03: dimuat dinamis tanpa SSR).
 * Hanya koordinat kantor publik yang dipakai; tidak ada data warga di peta.
 */

export interface Ruang {
  kiri: number;
  atas: number;
  bawah: number;
  /** Ruang yang tertutup kartu kantor terpilih. */
  kananPilih: number;
  bawahPilih: number;
}

const PUSAT_JAKARTA: [number, number] = [-6.2, 106.845];

const kurangiGerak = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function ikon(k: KantorPeta, i: number, aktif: boolean) {
  const status = k.indeks.status;
  if (aktif) {
    return L.divIcon({
      className: "",
      html: `<span class="pin-aktif pin-${status}"><b>${HURUF_PIN[k.jenis]}</b></span>`,
      iconSize: [40, 40],
      iconAnchor: [3, 43],
    });
  }
  return L.divIcon({ className: "", html: `<span class="pin pin-${status}" style="--i:${i}"></span>`, iconSize: [22, 22], iconAnchor: [11, 11] });
}

export default function PetaLeaflet({
  kantor,
  terpilih,
  onPilih,
  ruang,
}: {
  kantor: KantorPeta[];
  terpilih: string | null;
  onPilih: (id: string) => void;
  /** Ruang yang tertutup panel di atas peta (px), agar pin tidak tersembunyi di baliknya. */
  ruang: Ruang;
}) {
  return (
    <MapContainer
      center={PUSAT_JAKARTA}
      zoom={12}
      minZoom={10}
      maxZoom={18}
      zoomControl={false}
      className="peta-ubin size-full"
      attributionControl
    >
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">kontributor OpenStreetMap</a>'
        maxZoom={19}
      />
      <Pengatur kantor={kantor} terpilih={terpilih} ruang={ruang} />
      {kantor.map((k, i) => (
        <Pin key={`${k.id}-${terpilih === k.id}`} k={k} i={i} aktif={terpilih === k.id} onPilih={onPilih} />
      ))}
    </MapContainer>
  );
}

function Pin({ k, i, aktif, onPilih }: { k: KantorPeta; i: number; aktif: boolean; onPilih: (id: string) => void }) {
  const icon = useMemo(() => ikon(k, i, aktif), [k, i, aktif]);
  const persen = k.indeks.persenTidakDiminta;
  return (
    <Marker
      position={k.lokasi}
      icon={icon}
      zIndexOffset={aktif ? 1000 : 0}
      title={`${k.nama}: ${STATUS_LABEL[k.indeks.status]}${persen !== null ? `, ${persen}% tidak diminta bayar` : ""}`}
      alt={k.nama}
      keyboard
      eventHandlers={{ click: () => onPilih(k.id), keypress: (e) => (e.originalEvent as KeyboardEvent).key === "Enter" && onPilih(k.id) }}
    />
  );
}

/** Menyesuaikan kamera: muat semua pin saat filter berubah, terbang ke kantor saat dipilih. */
function Pengatur({ kantor, terpilih, ruang }: { kantor: KantorPeta[]; terpilih: string | null; ruang: Ruang }) {
  const map = useMap();
  const kunci = kantor.map((k) => k.id).join(",");
  const pertama = useRef(true);
  useEffect(() => {
    if (!kantor.length) return;
    map.invalidateSize();
    const batas = L.latLngBounds(kantor.map((k) => k.lokasi));
    const opsi = {
      paddingTopLeft: L.point(ruang.kiri + 32, ruang.atas + 32),
      paddingBottomRight: L.point(48, ruang.bawah + 32),
      maxZoom: 14,
    };
    // Pemuatan pertama langsung di tempat; perubahan filter terbang pelan kecuali gerak dikurangi.
    if (pertama.current || kurangiGerak()) map.fitBounds(batas, { ...opsi, animate: false });
    else map.flyToBounds(batas, { ...opsi, duration: 0.9 });
    pertama.current = false;
    // Kamera hanya bergerak saat himpunan kantor atau ruang panel berubah, bukan setiap render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kunci, ruang.kiri, ruang.atas, ruang.bawah, map]);

  useEffect(() => {
    const k = kantor.find((x) => x.id === terpilih);
    if (!k) return;
    const zoom = Math.max(map.getZoom(), 13);
    // Taruh pin di tengah area yang tidak tertutup panel filter maupun kartu kantor.
    const geser = L.point((ruang.kiri - ruang.kananPilih) / 2, (ruang.atas - ruang.bawahPilih) / 2);
    const pusat = map.unproject(map.project(k.lokasi, zoom).subtract(geser), zoom);
    if (kurangiGerak()) map.setView(pusat, zoom);
    else map.flyTo(pusat, zoom, { duration: 0.8 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [terpilih, map]);

  return null;
}
