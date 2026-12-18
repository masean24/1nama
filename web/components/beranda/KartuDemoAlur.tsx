"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const DemoAlurCek = dynamic(() => import("./DemoAlurCek"), {
  ssr: false,
  loading: () => <div className="size-full animate-pulse bg-panel-2" aria-hidden="true" />,
});

/**
 * Kartu pratinjau alur Cek Nama di bawah Tanya Jawab Beranda (lazy-load saat mendekati layar).
 * Memutar simulasi alur Cek Nama secara otomatis tanpa tombol tambahan, persis seperti panggung layar hidup.
 */
export function KartuDemoAlur() {
  const wadahRef = useRef<HTMLDivElement>(null);
  const [dekat, setDekat] = useState(false);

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

  return (
    <div ref={wadahRef} className="page-gutter page-max mt-14 md:mt-20">
      <div>
        <h3 className="text-[22px] leading-tight font-semibold tracking-[-0.02em] md:text-[26px]">
          Lihat cara kerjanya dari awal sampai cetak surat
        </h3>
        <p className="mt-1.5 text-[15px] text-muted">
          Simulasi langsung alur cek nama, pindai OCR dokumen contoh, rute kantor, hingga surat permohonan resmi.
        </p>
      </div>

      <figure className="mt-5">
        <div className="relative aspect-[4/5] max-h-[540px] w-full overflow-hidden rounded-card border border-line bg-bg shadow-card sm:aspect-[16/10] lg:aspect-[16/9] lg:max-h-[640px]">
          {dekat ? <DemoAlurCek /> : <div className="size-full bg-panel-2" aria-hidden="true" />}
        </div>
        <figcaption className="mt-2.5 text-[13px] text-muted">
          Contoh simulasi menggunakan data fiktif (Nur Hidayah) dan KTP-el contoh. Semua pemrosesan nama &amp; pindai OCR berjalan lokal di perangkatmu.
        </figcaption>
      </figure>
    </div>
  );
}
