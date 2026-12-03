"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";
import { SUMBER_RUTE, formatDurasi, formatJarak, ruteUrut, tautanGoogleMaps } from "@/lib/peta/rute";
import { IkonKantor, NAMA_IKON } from "@/features/peta/ikon-kantor";
import type { Henti } from "./PetaRute";

const PetaRute = dynamic(() => import("./PetaRute"), {
  ssr: false,
  loading: () => <div className="size-full animate-pulse bg-panel-2" aria-hidden="true" />,
});

const fmtDibuat = new Date(`${SUMBER_RUTE.dibuat}T00:00:00`).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

/**
 * Peta rute kunjungan (PRD F4.1): pin bernomor, garis jalan antarkantor, jarak tiap ruas,
 * dan tombol untuk melanjutkan navigasi di Google Maps.
 */
export function PanelRute({ henti, aktif, onPilih }: { henti: Henti[]; aktif: number | null; onPilih: (nomor: number) => void }) {
  const ruas = useMemo(() => ruteUrut(henti.map((h) => h.id)), [henti]);
  const nama = useMemo(() => new Map(henti.map((h) => [h.id, h])), [henti]);
  const total = ruas.reduce((n, r) => n + (r.ruas?.jarakM ?? 0), 0);
  const google = tautanGoogleMaps(henti.map((h) => h.lokasi));

  if (!henti.length) return null;

  return (
    <figure className="overflow-hidden rounded-card border border-line bg-panel">
      <div className="relative isolate h-[300px] sm:h-[360px]" data-lenis-prevent>
        <PetaRute henti={henti} aktif={aktif} onPilih={onPilih} />
      </div>
      <figcaption className="p-4">
        <ul aria-label="Legenda pin" className="mb-3 flex flex-wrap gap-x-4 gap-y-1.5 border-b border-line pb-3 text-[13px] text-muted">
          {[...new Set(henti.map((h) => h.jenis))].map((j) => (
            <li key={j} className="flex items-center gap-1.5">
              <IkonKantor jenis={j} className="size-4 shrink-0 text-text" />
              {NAMA_IKON[j]}
            </li>
          ))}
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="grid size-4 place-items-center rounded-full bg-accent text-[10px] font-bold text-on-accent">
              1
            </span>
            Nomor = urutan kunjungan
          </li>
        </ul>
        {ruas.length > 0 ? (
          <>
            <p className="text-[14px] text-muted">
              {total < 50 ? (
                "Semua kantor di rute ini berada di satu kompleks."
              ) : (
                <>
                  Total sekitar <span className="font-medium text-text">{formatJarak(total)}</span> antarkantor
                </>
              )}
            </p>
            <ol className="mt-3 space-y-1">
              {ruas.map((r) => {
                const dari = nama.get(r.dari)!;
                const ke = nama.get(r.ke)!;
                const on = aktif === ke.nomor;
                return (
                  <li key={`${r.dari}>${r.ke}`}>
                    <button
                      type="button"
                      onClick={() => onPilih(ke.nomor)}
                      aria-pressed={on}
                      className={`flex w-full items-center gap-3 rounded-[10px] px-2 py-2 text-left text-[14px] transition-colors ${
                        on ? "bg-brand-soft" : "hover:bg-panel-2"
                      }`}
                    >
                      <span className="shrink-0 font-medium tabular-nums">
                        {dari.nomor} → {ke.nomor}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-muted">{ke.nama}</span>
                      <span className="shrink-0 text-right tabular-nums">
                        {r.ruas && r.ruas.jarakM < 50 ? (
                          <span className="text-muted">satu kompleks</span>
                        ) : r.ruas ? (
                          <>
                            {formatJarak(r.ruas.jarakM)}
                            <span className="block text-[12px] text-muted">±{formatDurasi(r.ruas.durasiS)}</span>
                          </>
                        ) : (
                          <span className="text-muted">jarak belum ada</span>
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </>
        ) : (
          <p className="text-[14px] text-muted">Cukup satu kantor untuk semua langkah.</p>
        )}

        {google && (
          <a
            href={google}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 flex h-12 items-center justify-center gap-2 rounded-full border border-line bg-panel text-[15px] font-medium transition-colors hover:bg-panel-2"
          >
            <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M10 2.5 17 17l-7-3.2L3 17z" />
            </svg>
            Buka navigasi di Google Maps
            <span className="sr-only">(tab baru)</span>
          </a>
        )}
        <p className="mt-3 text-[12px] leading-[1.5] text-muted">
          Garis jalan dan waktu tempuh dihitung {fmtDibuat} dengan OSRM dari data OpenStreetMap, profil mobil tanpa macet.{" "}
          {henti.some((h) => h.simulasi)
            ? "Lokasi kantor di rute ini masih data simulasi."
            : "Lokasi kantor dari OpenStreetMap; cocokkan alamatnya sebelum berangkat."}{" "}
          Google Maps memakai lokasimu sendiri sebagai titik awal; Satu Nama tidak membaca lokasimu.
        </p>
      </figcaption>
    </figure>
  );
}
