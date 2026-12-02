"use client";

import { motion } from "motion/react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useId } from "react";
import { useCekHydrated } from "@/stores/use-hydrated";
import { LaporWizard } from "./LaporWizard";

/*
 * /lapor sebagai halaman sendiri (dibuka dari navigasi, Beranda, atau tautan langsung).
 * Desktop: kartu di tengah di atas peta yang diredupkan, seperti frame "Lapor · Modal — Desktop".
 * Ponsel: halaman penuh. ?kantor=<id> memilih kantor; tanpa itu warga memilih sendiri.
 */
export function LaporHalaman() {
  const ready = useCekHydrated();
  const kantor = useSearchParams().get("kantor");
  const router = useRouter();
  const judulId = useId();

  function tutup() {
    if (window.history.length > 1) router.back();
    else router.push("/", { transitionTypes: ["nav-back"] });
  }

  return (
    <div className="relative md:min-h-[calc(100dvh-72px)]">
      <div className="pointer-events-none absolute inset-0 hidden overflow-hidden md:block" aria-hidden="true">
        <Image src="/img/peta-rute-terang.jpg" alt="" fill sizes="100vw" className="object-cover opacity-70 [[data-tema=gelap]_&]:hidden" />
        <Image src="/img/peta-rute-gelap.jpg" alt="" fill sizes="100vw" className="hidden object-cover opacity-70 [[data-tema=gelap]_&]:block" />
        <div className="absolute inset-0 bg-brand-strong/35" />
        <p className="absolute bottom-2 right-3 rounded bg-panel/80 px-1.5 text-[11px] text-muted">© kontributor OpenStreetMap</p>
      </div>
      <div className="page-gutter relative py-6 md:grid md:min-h-[calc(100dvh-72px)] md:place-items-center md:py-12">
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: "spring", visualDuration: 0.45, bounce: 0.12 }}
          className="mx-auto w-full max-w-[520px] md:rounded-[20px] md:bg-panel md:p-6 md:shadow-card"
          style={{ viewTransitionName: "judul-layar" }}
        >
          {ready ? <LaporWizard kantorAwal={kantor} onTutup={tutup} judulId={judulId} /> : <div className="min-h-[420px]" aria-busy="true" />}
        </motion.div>
      </div>
    </div>
  );
}
