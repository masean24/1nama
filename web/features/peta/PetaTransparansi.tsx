"use client";

import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { Chip } from "@/components/ui/Chip";
import { LaporDialog } from "@/features/lapor/LaporDialog";
import { KOTA, kantorDi, type KotaId } from "@/lib/data/kantor";
import type { OfficeKind } from "@/lib/rules";
import { useCekHydrated } from "@/stores/use-hydrated";
import { useMeta } from "@/stores/use-meta";
import { FILTER_JENIS, JENIS_SINGKAT, gabungKantorPeta, labelKota, urutkanTerbaik, type FilterJenis, type KantorPeta } from "./data";
import { IkonKantor, NAMA_IKON, TetesanContoh } from "./ikon-kantor";
import { KartuKantor } from "./KartuKantor";
import { useIndeksKantor } from "./useIndeksKantor";

const PetaLeaflet = dynamic(() => import("./PetaLeaflet"), {
  ssr: false,
  loading: () => <div className="size-full animate-pulse bg-panel-2" aria-hidden="true" />,
});

const MQ = "(min-width: 1024px)";
const subscribe = (cb: () => void) => {
  const m = window.matchMedia(MQ);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

/** Ruang yang tertutup panel: di desktop panel filter 340 px di kiri; di ponsel judul + pil di atas dan lembar ringkas di bawah. */
const RUANG_DESKTOP = { kiri: 356, atas: 56, bawah: 0, kananPilih: 376, bawahPilih: 0 };
const RUANG_HP = { kiri: 0, atas: 96, bawah: 250, kananPilih: 0, bawahPilih: 330 };

type FilterKota = "semua" | KotaId;

export function PetaTransparansi() {
  const ready = useCekHydrated();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const desktop = useSyncExternalStore(subscribe, () => window.matchMedia(MQ).matches, () => true);

  const kotaParam = params.get("kota");
  const kota: FilterKota = KOTA.some((k) => k.id === kotaParam) ? (kotaParam as KotaId) : "semua";
  const daftar = params.get("tampil") === "daftar";

  const [jenis, setJenis] = useState<FilterJenis>("semua");
  const [terpilih, setTerpilih] = useState<string | null>(null);
  const [lapor, setLapor] = useState<string | null>(null);
  const [versi, setVersi] = useState(0);

  // Indeks dimuat setelah hidrasi dan dimuat ulang (`versi`) setelah laporan terkirim.
  const muat = useIndeksKantor(ready, versi);
  // Bila server gagal, kantor tetap tampil tanpa indeks dan pesan galat muncul di atas peta.
  const semua = useMemo(
    () => (muat.status === "siap" ? gabungKantorPeta(muat.indeks) : muat.status === "galat" ? gabungKantorPeta({}) : []),
    [muat],
  );
  const tampak = useMemo(
    () => semua.filter((k) => (jenis === "semua" || k.jenis === jenis) && (kota === "semua" || k.kota === kota)),
    [semua, jenis, kota],
  );
  const kantorTerpilih = tampak.find((k) => k.id === terpilih) ?? null;

  const ubahUrl = useCallback(
    (ubah: Record<string, string | null>) => {
      const p = new URLSearchParams(params.toString());
      for (const [kunci, nilai] of Object.entries(ubah)) {
        if (nilai === null) p.delete(kunci);
        else p.set(kunci, nilai);
      }
      const q = p.toString();
      router.replace(q ? `${pathname}?${q}` : pathname, { scroll: false });
    },
    [params, pathname, router],
  );

  const tutupLapor = () => {
    setLapor(null);
    setVersi((v) => v + 1);
  };

  const filter = (
    <Filter
      jenis={jenis}
      kota={kota}
      onJenis={(j) => {
        setJenis(j);
        setTerpilih(null);
      }}
      onKota={(k) => {
        ubahUrl({ kota: k === "semua" ? null : k });
        setTerpilih(null);
      }}
    />
  );

  if (!ready || muat.status === "memuat")
    return <div className="h-[calc(100dvh-65px-64px-env(safe-area-inset-bottom))] md:h-[calc(100dvh-73px)]" aria-busy="true" />;

  return (
    <>
      <AnimatePresence mode="wait" initial={false}>
        {daftar ? (
          <motion.div key="daftar" {...geser(-1)}>
            <Daftar
              kantor={tampak}
              kota={kota}
              filter={filter}
              onPeta={(id) => {
                setTerpilih(id ?? null);
                ubahUrl({ tampil: null });
              }}
              onLapor={setLapor}
            />
          </motion.div>
        ) : (
          <motion.div key="peta" {...geser(1)} className="relative isolate h-[calc(100dvh-65px-64px-env(safe-area-inset-bottom))] overflow-hidden md:h-[calc(100dvh-73px)]">
            <div className="absolute inset-0" data-lenis-prevent>
              <PetaLeaflet kantor={tampak} terpilih={terpilih} onPilih={setTerpilih} ruang={desktop ? RUANG_DESKTOP : RUANG_HP} />
            </div>

            {desktop ? (
              <>
                <section
                  aria-labelledby="judul-peta"
                  className="absolute top-4 left-4 z-[500] w-[300px] max-h-[calc(100%-32px)] overflow-y-auto rounded-card border border-line bg-panel p-5 shadow-card xl:w-[340px]"
                  data-lenis-prevent
                >
                  <JudulPeta />
                  <div className="mt-5">{filter}</div>
                  <Legenda className="mt-6" />
                  <CatatanData className="mt-5" />
                </section>
                <div className="absolute top-4 right-4 z-[500] flex w-[320px] flex-col items-end gap-3 xl:w-[360px]">
                  <TombolDaftar onClick={() => ubahUrl({ tampil: "daftar" })} />
                  <AnimatePresence mode="popLayout">
                    {kantorTerpilih && (
                      <motion.div
                        key={kantorTerpilih.id}
                        {...muncul()}
                        className="max-h-[calc(100dvh-73px-96px)] w-full overflow-y-auto rounded-card"
                        data-lenis-prevent
                      >
                        <KartuKantor k={kantorTerpilih} onLapor={setLapor} onTutup={() => setTerpilih(null)} bayangan />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <>
                <div className="absolute inset-x-0 top-0 z-[500] bg-gradient-to-b from-bg/95 to-bg/0 px-4 pt-3 pb-6">
                  <JudulPeta ringkas />
                  <div className="mt-2">
                    <PillJenis jenis={jenis} onJenis={(j) => { setJenis(j); setTerpilih(null); }} geser />
                  </div>
                </div>
                <div className="absolute inset-x-0 bottom-0 z-[500] p-3">
                  <AnimatePresence mode="popLayout" initial={false}>
                    {kantorTerpilih ? (
                      <motion.div key={kantorTerpilih.id} {...naik()} className="max-h-[60dvh] overflow-y-auto rounded-card" data-lenis-prevent>
                        <KartuKantor k={kantorTerpilih} onLapor={setLapor} onTutup={() => setTerpilih(null)} bayangan />
                      </motion.div>
                    ) : (
                      <motion.section key="ringkas" {...naik()} aria-label="Ringkasan peta" className="rounded-card border border-line bg-panel p-4 shadow-card">
                        <div className="flex items-center justify-between gap-3">
                          <p className="font-semibold">
                            {tampak.length} kantor di {kota === "semua" ? "Jakarta" : labelKota(kota)}
                          </p>
                          <Chip tone="simulasi">Data simulasi</Chip>
                        </div>
                        <Legenda ringkas className="mt-3" />
                        <TombolDaftar onClick={() => ubahUrl({ tampil: "daftar" })} penuh className="mt-4" />
                      </motion.section>
                    )}
                  </AnimatePresence>
                </div>
              </>
            )}

            {muat.status === "galat" && (
              <p
                role="alert"
                className="absolute top-[104px] left-1/2 z-[600] w-[min(360px,calc(100%-32px))] -translate-x-1/2 rounded-card border border-line bg-warn-soft px-4 py-3 text-[14px] text-warn shadow-card lg:top-auto lg:bottom-4"
              >
                Indeks laporan warga gagal dimuat. Data kantor tetap tampil; coba muat ulang halaman.
              </p>
            )}

            {!tampak.length && (
              <p role="status" className="absolute top-1/2 left-1/2 z-[400] -translate-x-1/2 -translate-y-1/2 rounded-card border border-line bg-panel px-5 py-4 text-center text-[14px] shadow-card">
                {kota !== "semua" && !semua.some((k) => k.kota === kota)
                  ? `Data kantor ${labelKota(kota)} belum tersedia.`
                  : "Tidak ada kantor untuk filter ini."}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <LaporDialog kantorId={lapor} onTutup={tutupLapor} />
    </>
  );
}

/* ---------- Bagian ---------- */

function JudulPeta({ ringkas = false }: { ringkas?: boolean }) {
  if (ringkas) {
    return (
      <h1 id="judul-peta" className="text-[17px] font-semibold">
        Peta Transparansi Layanan
      </h1>
    );
  }
  return (
    <>
      <h1 id="judul-peta" className="text-[22px] leading-tight font-semibold text-balance" style={{ viewTransitionName: "judul-layar" }}>
        Peta Transparansi Layanan
      </h1>
      <p className="mt-2 text-[14px] text-muted">Indeks dari laporan warga: lama proses dan berapa yang tidak diminta bayar di luar tarif.</p>
    </>
  );
}

function Filter({
  jenis,
  kota,
  onJenis,
  onKota,
}: {
  jenis: FilterJenis;
  kota: FilterKota;
  onJenis: (j: FilterJenis) => void;
  onKota: (k: FilterKota) => void;
}) {
  return (
    <div className="space-y-4">
      <PillJenis jenis={jenis} onJenis={onJenis} />
      <label className="block">
        <span className="sr-only">Kota</span>
        <select
          value={kota}
          onChange={(e) => onKota(e.target.value as FilterKota)}
          className="h-11 w-full rounded-[12px] border border-field bg-panel px-3 text-[16px] text-text"
        >
          <option value="semua">Semua kota</option>
          {KOTA.map((k) => (
            <option key={k.id} value={k.id}>
              {k.label}
              {kantorDi(k.id) ? "" : " (belum ada data)"}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

function PillJenis({ jenis, onJenis, geser = false }: { jenis: FilterJenis; onJenis: (j: FilterJenis) => void; geser?: boolean }) {
  const reduce = useReducedMotion();
  return (
    <LayoutGroup id={geser ? "peta-jenis-hp" : "peta-jenis"}>
      <div
        role="radiogroup"
        aria-label="Jenis kantor"
        className={geser ? "-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]" : "flex flex-wrap gap-2"}
      >
        {FILTER_JENIS.map((f) => {
          const on = f.id === jenis;
          return (
            <button
              key={f.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onJenis(f.id)}
              className={`relative h-11 shrink-0 rounded-full border px-3.5 text-[14px] font-medium transition-colors ${
                on ? "border-brand-strong text-bg" : "border-line bg-panel text-text hover:border-steel"
              }`}
            >
              {on && (
                <motion.span
                  layoutId="pil-jenis"
                  className="absolute inset-0 rounded-full bg-brand-strong"
                  transition={reduce ? { duration: 0 } : { type: "spring", duration: 0.35, bounce: 0.15 }}
                  aria-hidden="true"
                />
              )}
              <span className="relative">{f.label}</span>
            </button>
          );
        })}
      </div>
    </LayoutGroup>
  );
}

function Legenda({ ringkas = false, className = "" }: { ringkas?: boolean; className?: string }) {
  const { indeksMinLaporan, indeksAmbangBebasPungli: ambang } = useMeta();
  const baris = [
    { kelas: "pin-sesuai", label: "Sesuai janji", sub: `≥ ${ambang}% tidak diminta bayar, rata-rata dalam janji layanan` },
    { kelas: "pin-perhatian", label: "Perlu perhatian", sub: `Di bawah ${ambang}% atau lebih lama dari janji` },
    { kelas: "pin-kurang-data", label: "Belum cukup laporan", sub: `Kurang dari ${indeksMinLaporan} laporan` },
  ];
  const jenis: OfficeKind[] = ["dukcapil", "mpp", "sekolah", "pn", "bpjs"];

  if (ringkas) {
    return (
      <div className={className}>
        <ul aria-label="Warna pin: indeks warga" className="flex flex-wrap gap-x-4 gap-y-1.5">
          {baris.map((b) => (
            <li key={b.kelas} className="flex items-center gap-1.5 text-[13px]">
              <TetesanContoh kelas={b.kelas} className="h-[18px] w-4 shrink-0" />
              {b.label}
            </li>
          ))}
        </ul>
        <ul aria-label="Ikon pin: jenis kantor" className="mt-2 flex flex-wrap gap-x-3.5 gap-y-1.5">
          {jenis.map((j) => (
            <li key={j} className="flex items-center gap-1 text-[13px] text-muted">
              <IkonKantor jenis={j} className="size-4 shrink-0 text-text" />
              {JENIS_SINGKAT[j]}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div className={className}>
      <h2 className="text-[14px] font-semibold">Legenda</h2>
      <h3 className="mt-3 text-[13px] text-muted">Warna pin: indeks warga</h3>
      <ul className="mt-2 space-y-3">
        {baris.map((b) => (
          <li key={b.kelas} className="flex items-start gap-2.5">
            <TetesanContoh kelas={b.kelas} className="mt-0.5 h-[23px] w-5 shrink-0" />
            <span>
              <span className="block text-[14px]">{b.label}</span>
              <span className="block text-[13px] text-muted">{b.sub}</span>
            </span>
          </li>
        ))}
      </ul>
      <h3 className="mt-5 text-[13px] text-muted">Ikon di dalam pin: jenis kantor</h3>
      <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-2">
        {jenis.map((j) => (
          <li key={j} className="flex items-center gap-2 text-[14px]">
            <IkonKantor jenis={j} className="size-5 shrink-0" />
            {j === "sekolah" ? "Pendidikan" : NAMA_IKON[j]}
          </li>
        ))}
      </ul>
    </div>
  );
}

function CatatanData({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <Chip tone="simulasi">Data simulasi</Chip>
      <Link href="/tentang#metodologi" className="text-[13px] text-accent-text underline underline-offset-4">
        Cara hitung di Tentang &amp; Sumber
      </Link>
    </div>
  );
}

function TombolDaftar({ onClick, penuh = false, className = "" }: { onClick: () => void; penuh?: boolean; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex h-11 items-center justify-center gap-2 rounded-full border border-line bg-panel px-4 text-[14px] font-medium shadow-card transition-colors hover:border-steel ${
        penuh ? "w-full" : ""
      } ${className}`}
    >
      <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true">
        <path d="M4 5h12M4 10h12M4 15h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      Tampilkan sebagai daftar
    </button>
  );
}

function Daftar({
  kantor,
  kota,
  filter,
  onPeta,
  onLapor,
}: {
  kantor: KantorPeta[];
  kota: FilterKota;
  filter: ReactNode;
  onPeta: (id?: string) => void;
  onLapor: (id: string) => void;
}) {
  const reduce = useReducedMotion();
  const urut = useMemo(() => [...kantor].sort(urutkanTerbaik), [kantor]);
  return (
    <div className="page-gutter page-max py-8 md:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] leading-tight font-semibold md:text-[36px]" style={{ viewTransitionName: "judul-layar" }}>
            Daftar kantor
          </h1>
          <p className="mt-2 max-w-[560px] text-muted">
            {urut.length} kantor di {kota === "semua" ? "Jakarta" : labelKota(kota)}, diurutkan dari indeks warga terbaik.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onPeta()}
          className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-panel px-4 text-[14px] font-medium transition-colors hover:border-steel"
        >
          <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true">
            <path d="M10 18s-6-5.2-6-10a6 6 0 1112 0c0 4.8-6 10-6 10z" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <circle cx="10" cy="8" r="2" fill="currentColor" />
          </svg>
          Peta
        </button>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-[1fr_260px] md:items-start">{filter}</div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
        <p className="text-[14px] text-muted">Urutkan: indeks terbaik</p>
        <CatatanData />
      </div>

      {urut.length ? (
        <ul className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {urut.map((k, i) => (
            <motion.li
              key={k.id}
              layout={!reduce}
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, delay: reduce ? 0 : Math.min(i, 8) * 0.04, ease: [0.22, 1, 0.36, 1] }}
            >
              <KartuKantor k={k} onLapor={onLapor} onLihatPeta={onPeta} />
            </motion.li>
          ))}
        </ul>
      ) : (
        <p role="status" className="mt-10 text-center text-muted">
          {kota !== "semua" ? `Data kantor ${labelKota(kota)} belum tersedia.` : "Tidak ada kantor untuk filter ini."}
        </p>
      )}
    </div>
  );
}

/* ---------- Gerak ---------- */

const EASE = [0.22, 1, 0.36, 1] as const;

function geser(arah: 1 | -1) {
  return {
    initial: { opacity: 0, x: 24 * arah },
    animate: { opacity: 1, x: 0, transition: { duration: 0.32, ease: EASE } },
    exit: { opacity: 0, x: -24 * arah, transition: { duration: 0.2, ease: EASE } },
  };
}

function muncul() {
  return {
    initial: { opacity: 0, y: -8, scale: 0.98 },
    animate: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.28, ease: EASE } },
    exit: { opacity: 0, scale: 0.98, transition: { duration: 0.16, ease: EASE } },
  };
}

function naik() {
  return {
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.3, ease: EASE } },
    exit: { opacity: 0, y: 24, transition: { duration: 0.18, ease: EASE } },
  };
}
