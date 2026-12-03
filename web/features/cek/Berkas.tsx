"use client";

import { AnimatePresence, motion } from "motion/react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { PageHeading } from "@/components/ui/PageHeading";
import { CHECKLIST, JENIS_LABEL, kantorJenis } from "@/lib/data/kantor";
import { DOCS, type OfficeKind, type Step } from "@/lib/rules";
import { useCek } from "@/stores/cek";
import { useCekHydrated } from "@/stores/use-hydrated";
import { useDiagnosis } from "./useDiagnosis";

const KEY = "satunama:v1:checklist";

/** Centang berkas disimpan di localStorage perangkat; isinya hanya indeks centang, tanpa nama. */
function useCentang() {
  // Komponen ini hanya dirender di klien (useSearchParams di bawah Suspense), jadi aman membaca localStorage di sini.
  const [v, setV] = useState<Record<string, number[]>>(() => {
    if (typeof window === "undefined") return {};
    try {
      return JSON.parse(localStorage.getItem(KEY) ?? "{}");
    } catch {
      return {};
    }
  });
  const toggle = (office: string, i: number) =>
    setV((prev) => {
      const cur = new Set(prev[office] ?? []);
      if (cur.has(i)) cur.delete(i);
      else cur.add(i);
      const next = { ...prev, [office]: [...cur] };
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* penyimpanan penuh atau diblokir */
      }
      return next;
    });
  return [v, toggle] as const;
}

function daftarBerkas(office: OfficeKind): string[] {
  if (office === "mpp") return [...CHECKLIST.dukcapil, ...CHECKLIST.bpjs.filter((b) => !CHECKLIST.dukcapil.includes(b))];
  return CHECKLIST[office];
}

export function Berkas() {
  const ready = useCekHydrated();
  const d = useDiagnosis();
  const kota = useCek((s) => s.kota);
  const langkahParam = Number(useSearchParams().get("langkah") ?? "1");
  const [aktif, setAktif] = useState(Math.max(0, langkahParam - 1));
  const [centang, toggle] = useCentang();

  if (!ready) return <div className="min-h-[60vh]" aria-busy="true" />;
  if (!d.steps.length) {
    return (
      <div className="max-w-[560px] py-10">
        <PageHeading sub="Daftar berkas muncul setelah diagnosis dan rute tersusun.">Belum ada berkas untuk disiapkan</PageHeading>
        <ButtonLink href="/cek" transitionTypes={["nav-back"]} className="mt-8">
          Mulai dari langkah 1
        </ButtonLink>
      </div>
    );
  }

  const idx = Math.min(aktif, d.steps.length - 1);
  const step = d.steps[idx]!;
  const list = daftarBerkas(step.office);
  const done = (centang[step.office] ?? []).filter((i) => i < list.length).length;

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_480px] lg:gap-14">
      <div className="min-w-0">
        <PageHeading sub="Centang yang sudah siap. Centang tersimpan di perangkat ini saja.">Berkas &amp; surat</PageHeading>

        <div role="tablist" aria-label="Langkah" className="mt-8 flex flex-wrap gap-2">
          {d.steps.map((s, i) => (
            <button
              key={s.office}
              role="tab"
              aria-selected={i === idx}
              onClick={() => setAktif(i)}
              className={`relative h-10 rounded-full px-4 text-[14px] ${i === idx ? "text-bg" : "border border-line bg-panel"}`}
            >
              {i === idx && <motion.span layoutId="berkas-tab" className="absolute inset-0 rounded-full bg-brand-strong" aria-hidden="true" />}
              <span className="relative">
                {i + 1}. {JENIS_LABEL[s.office]}
              </span>
            </button>
          ))}
        </div>

        <AnimatePresence mode="popLayout" initial={false}>
          <motion.section
            key={step.office}
            role="tabpanel"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            className="mt-6 rounded-card border border-line bg-panel p-5 md:p-6"
            aria-label={`Berkas untuk ${JENIS_LABEL[step.office]}`}
          >
            <div className="flex items-center justify-between gap-3">
              <p className="font-medium">{kantorJenis(kota, step.office)?.nama ?? JENIS_LABEL[step.office]}</p>
              <Chip tone={done === list.length ? "ok" : "neutral"}>
                {done} dari {list.length} siap
              </Chip>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-brand-soft">
              <motion.div className="h-full origin-left bg-ok" animate={{ scaleX: list.length ? done / list.length : 0 }} initial={false} />
            </div>
            <ul className="mt-5 space-y-1">
              {list.map((b, i) => {
                const on = (centang[step.office] ?? []).includes(i);
                return (
                  <li key={b}>
                    <label className="flex cursor-pointer items-start gap-3 rounded-[10px] p-2.5 hover:bg-panel-2">
                      <input type="checkbox" checked={on} onChange={() => toggle(step.office, i)} className="mt-1 size-[18px] shrink-0 accent-ok" />
                      <span className={on ? "text-muted line-through" : ""}>{b}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
            <p className="mt-4 flex items-center gap-2 text-[13px] text-muted">
              <Chip tone="simulasi">Data simulasi</Chip> Ringkasan umum; cocokkan dengan standar pelayanan kantor tujuan.
            </p>
          </motion.section>
        </AnimatePresence>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-card border border-line bg-panel-2 p-5">
          <p className="max-w-[420px] text-[15px]">
            <span className="block font-medium">Sudah ke kantor?</span>
            <span className="text-muted">Tandai tiap langkah dan lihat skor keselarasan naik.</span>
          </p>
          <ButtonLink href="/progres" transitionTypes={["nav-forward"]} size="sm" style={{ viewTransitionName: "cta-lanjut" }}>
            Pantau progres
          </ButtonLink>
        </div>
      </div>

      <Surat step={step} />
    </div>
  );
}

/** Draf surat permohonan. Nama hanya dirender di halaman ini; tidak dikirim ke mana pun. */
function Surat({ step }: { step: Step }) {
  const d = useDiagnosis();
  const kota = useCek((s) => s.kota);
  const k = kantorJenis(kota, step.office);
  const acuan = d.referenceName ?? "";
  const salah = d.rows.filter((r) => step.docs.includes(r.doc.id) && r.name && r.name !== acuan);
  const hal = step.office === "pn" ? "Permohonan penetapan ganti nama" : step.office === "sekolah" ? "Permohonan surat keterangan kesalahan penulisan ijazah" : "Permohonan pembetulan nama";
  const tgl = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });

  return (
    <aside className="lg:sticky lg:top-28 lg:self-start" aria-label="Draf surat">
      <article className="rounded-[6px] bg-paper p-7 font-mono text-[13px] leading-[1.7] text-paper-ink shadow-card print:shadow-none">
        <p className="mb-4 inline-block rounded bg-warn-soft px-2 py-0.5 font-sans text-[12px] text-warn">Draf · belum ditandatangani</p>
        <p>Hal: {hal}</p>
        <p className="mt-4">Kepada Yth.</p>
        <p>Kepala {k?.nama ?? JENIS_LABEL[step.office]}</p>
        <p>di tempat</p>
        <p className="mt-4">Dengan hormat, saya yang bertanda tangan di bawah ini:</p>
        <p className="mt-2 grid grid-cols-[60px_1fr]">
          <span>Nama</span>
          <span>: {acuan}</span>
        </p>
        <p className="grid grid-cols-[60px_1fr]">
          <span>NIK</span>
          <span>: ................................</span>
        </p>
        <p className="mt-4">
          {step.office === "pn"
            ? `mengajukan permohonan penetapan ganti nama dari ${acuan} sesuai alasan yang saya lampirkan.`
            : `mengajukan ${hal.toLowerCase().replace("permohonan ", "")} pada ${step.docs
                .map((id) => DOCS.find((x) => x.id === id)!.label)
                .join(", ")}${salah.length ? ` yang tertulis ${salah.map((r) => r.name).join(" / ")}` : ""}, seharusnya ${acuan} sesuai Akta Kelahiran.`}
        </p>
        <p className="mt-6">Jakarta, {tgl}</p>
        <p>Hormat saya,</p>
        <p className="mt-10">( {acuan} )</p>
      </article>
      <button
        type="button"
        onClick={() => window.print()}
        className="mt-4 inline-flex h-11 items-center rounded-full border border-line bg-panel px-5 text-[15px] font-medium"
        data-no-print
      >
        Cetak draf
      </button>
    </aside>
  );
}
