"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

export type AdeganDemo = "cek" | "diagnosis" | "rute" | "berkas";

export const DAFTAR_ADEGAN: readonly { id: AdeganDemo; nomor: number; label: string }[] = [
  { id: "cek", nomor: 1, label: "Isi & Pindai OCR" },
  { id: "diagnosis", nomor: 2, label: "Diagnosis" },
  { id: "rute", nomor: 3, label: "Rute & Peta" },
  { id: "berkas", nomor: 4, label: "Berkas & Surat" },
];

const DemoAlurCek = dynamic(() => import("./DemoAlurCek"), {
  ssr: false,
  loading: () => <div className="size-full animate-pulse bg-panel-2" aria-hidden="true" />,
});

/**
 * Kartu pratinjau alur Cek Nama di bawah Tanya Jawab Beranda (lazy-load saat mendekati layar).
 * Menyediakan pemilih bab & tombol Jeda/Putar yang aksesibel di luar panggung visual.
 */
export function KartuDemoAlur() {
  const wadahRef = useRef<HTMLDivElement>(null);
  const [dekat, setDekat] = useState(false);
  const [adeganAktif, setAdeganAktif] = useState<AdeganDemo>("cek");
  const [jeda, setJeda] = useState(false);
  const [loncat, setLoncat] = useState<{ adegan: AdeganDemo; versi: number } | null>(null);

  useEffect(() => {
    const el = wadahRef.current;
    if (!el || dekat) return;
    if (typeof IntersectionObserver === "undefined") {
      const id = requestAnimationFrame(() => setDekat(true));
      return () => cancelAnimationFrame(id);
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setDekat(true);
          io.disconnect();
        }
      },
      { rootMargin: "320px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [dekat]);

  const pilihAdegan = (adegan: AdeganDemo) => {
    setAdeganAktif(adegan);
    setLoncat((prev) => ({ adegan, versi: (prev?.versi ?? 0) + 1 }));
  };

  return (
    <div ref={wadahRef} className="page-gutter page-max mt-14 md:mt-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h3 className="text-[22px] leading-tight font-semibold tracking-[-0.02em] md:text-[26px]">
            Lihat cara kerjanya dari awal sampai cetak surat
          </h3>
          <p className="mt-1.5 text-[15px] text-muted">
            Simulasi langsung alur cek nama, pindai OCR dokumen contoh, rute kantor, hingga surat permohonan resmi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Pilih tahap pratinjau" className="inline-flex flex-wrap items-center gap-1 rounded-[18px] border border-line bg-panel p-1 sm:rounded-full">
            {DAFTAR_ADEGAN.map((a) => {
              const on = a.id === adeganAktif;
              return (
                <button
                  key={a.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => pilihAdegan(a.id)}
                  className={`h-9 rounded-full px-3 text-[13px] font-medium transition-colors ${
                    on ? "bg-brand-strong text-bg" : "text-muted hover:text-text"
                  }`}
                >
                  {a.nomor}. {a.label}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => setJeda((v) => !v)}
            aria-pressed={jeda}
            className="inline-flex h-11 items-center gap-1.5 rounded-full border border-line bg-panel px-4 text-[13px] font-medium text-text transition-colors hover:border-steel"
          >
            {jeda ? (
              <>
                <svg viewBox="0 0 16 16" className="size-3.5" fill="currentColor" aria-hidden="true">
                  <path d="M4.5 3 13 8l-8.5 5V3z" />
                </svg>
                Putar
              </>
            ) : (
              <>
                <svg viewBox="0 0 16 16" className="size-3.5" fill="currentColor" aria-hidden="true">
                  <rect x="3.5" y="3" width="3" height="10" rx="0.8" />
                  <rect x="9.5" y="3" width="3" height="10" rx="0.8" />
                </svg>
                Jeda
              </>
            )}
          </button>
        </div>
      </div>

      <figure className="mt-5">
        <div className="relative aspect-[4/5] max-h-[540px] w-full overflow-hidden rounded-card border border-line bg-bg shadow-card sm:aspect-[16/10] lg:aspect-[16/9] lg:max-h-[640px]">
          {dekat ? (
            <DemoAlurCek jeda={jeda} loncat={loncat} onAdegan={setAdeganAktif} />
          ) : (
            <div className="size-full bg-panel-2" aria-hidden="true" />
          )}
        </div>
        <figcaption className="mt-2.5 text-[13px] text-muted">
          Contoh simulasi menggunakan data fiktif (Nur Hidayah) dan KTP-el contoh. Semua pemrosesan nama &amp; pindai OCR berjalan lokal di perangkatmu.
        </figcaption>
      </figure>
    </div>
  );
}
