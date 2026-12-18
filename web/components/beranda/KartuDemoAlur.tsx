"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { SegLine } from "./SegLine";

const DemoAlurCek = dynamic(() => import("./DemoAlurCek"), {
  ssr: false,
  loading: () => <div className="size-full animate-pulse bg-panel-2" aria-hidden="true" />,
});

/**
 * Seksi pratinjau alur Cek Nama di Beranda (lazy-load saat mendekati layar).
 * Memutar simulasi alur Cek Nama secara otomatis tanpa tombol tambahan, persis seperti panggung layar hidup.
 */
export function KartuDemoAlur() {
  const wadahRef = useRef<HTMLElement>(null);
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
    <section
      ref={wadahRef}
      id="demo"
      aria-labelledby="h-demo"
      className="relative scroll-mt-16 py-16 md:scroll-mt-[72px] md:py-24"
      data-seg
    >
      <SegLine />
      <div className="page-gutter page-max">
        <div className="grid gap-4 lg:grid-cols-2 lg:items-end lg:gap-16">
          <h2 id="h-demo" className="text-section" data-reveal>
            Dari pindai sampai
            <br />
            cetak surat.
          </h2>
          <p className="max-w-[460px] text-[16px] leading-[1.6] text-muted md:text-[17px]" data-reveal>
            Simulasi langsung alur cek nama, pindai OCR dokumen contoh, rute kantor, hingga surat permohonan resmi.
          </p>
        </div>

        <figure className="mt-8 md:mt-10">
          <div className="relative -mx-2 aspect-[16/9] max-h-[640px] w-[calc(100%+1rem)] overflow-hidden rounded-[12px] border border-line bg-bg shadow-card sm:mx-0 sm:w-full sm:rounded-card">
            {dekat ? <DemoAlurCek /> : <div className="size-full bg-panel-2" aria-hidden="true" />}
          </div>
          <figcaption className="mt-3 text-[13px] text-muted">
            Contoh simulasi menggunakan data fiktif (Nur Hidayah) dan KTP-el contoh. Semua pemrosesan nama &amp; pindai OCR berjalan lokal di perangkatmu.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
