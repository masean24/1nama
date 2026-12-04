"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { Chip } from "@/components/ui/Chip";
import { LetakNama } from "@/components/nama/LetakNama";
import { PageHeading } from "@/components/ui/PageHeading";
import { KOTA, type KotaId } from "@/lib/data/kantor";
import { DOCS, type DocId } from "@/lib/rules";
import { useCek } from "@/stores/cek";
import { useCekHydrated, useCekView } from "@/stores/use-hydrated";

const KEPERLUAN = ["CPNS", "Kuliah", "Kerja", "BPJS", "Lainnya"];

const IKON: Record<DocId, string> = {
  akta: "/img/meja/dok-akta.svg",
  kk: "/img/fee/dok-kk.svg",
  ktp: "/img/meja/dok-ktp.svg",
  ijazah: "/img/meja/dok-ijazah.svg",
  bpjs: "/img/fee/dok-ktp.svg",
};

function hariLagi(iso: string | null): number | null {
  if (!iso) return null;
  const t = new Date(`${iso}T00:00:00`);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.round((t.getTime() - now.getTime()) / 86_400_000);
}

function KartuDokumen({ id, peran }: { id: DocId; peran: "acuan" | "wajib" | "opsional" }) {
  const doc = DOCS.find((d) => d.id === id)!;
  const fieldId = useId();
  const nama = useCekView((s) => s.names[id] ?? "");
  const setName = useCek((s) => s.setName);
  const [luar, setLuar] = useState(false);
  const label = id === "ijazah" ? "Ijazah terakhir" : doc.label;

  return (
    <motion.div layout="position" className="border-b border-line pb-5" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
      <div className="flex items-center gap-3">
        <Image src={IKON[id]} alt="" width={30} height={28} unoptimized className="h-7 w-8 object-contain" />
        <label htmlFor={fieldId} className="text-[17px] font-medium">
          {label}
        </label>
        {peran === "acuan" && <Chip tone="brand">Acuan</Chip>}
        {peran === "opsional" && <Chip tone="neutral">opsional</Chip>}
      </div>
      <input
        id={fieldId}
        value={nama}
        onChange={(e) => setName(id, e.target.value)}
        autoComplete="off"
        spellCheck={false}
        maxLength={60}
        placeholder="Ketik persis seperti tertulis"
        style={id === "akta" ? { viewTransitionName: "kolom-akta" } : undefined}
        className="mt-3 h-12 w-full rounded-[10px] border border-field bg-panel px-4 font-mono text-[16px] tracking-[0.02em] transition-colors placeholder:font-sans placeholder:text-[15px] placeholder:tracking-normal placeholder:text-muted"
      />
      <LetakNama id={id} label={id === "ijazah" ? "Ijazah" : doc.short === "BPJS" ? "kartu BPJS" : doc.short} />
      {(id === "akta" || id === "ijazah") && (
        <>
          <label className="mt-3 flex items-center gap-2.5 text-[14px] text-muted">
            <input type="checkbox" checked={luar} onChange={(e) => setLuar(e.target.checked)} className="size-[18px] accent-brand-strong" />
            Diterbitkan di luar Jakarta
          </label>
          {luar && (
            <p className="mt-2 text-[13px] leading-[1.5] text-warn">
              Catatan: pembetulan biasanya diurus di instansi yang menerbitkan dokumen ini. Tanyakan ke kantor tujuan sebelum berangkat.
            </p>
          )}
        </>
      )}
    </motion.div>
  );
}

export function CekForm() {
  const router = useRouter();
  const ready = useCekHydrated();
  const { names, kota, keperluan, tenggat, setuju, pakaiBpjs, set } = useCekView((s) => s);
  const kotaId = useId();
  const tglId = useId();
  const [coba, setCoba] = useState(false);

  const terisi = (Object.values(names) as string[]).filter((v) => v?.trim()).length;
  const cukup = terisi >= 2;
  const bisa = cukup && setuju;
  const sisa = hariLagi(tenggat);

  function kirim(e: React.FormEvent) {
    e.preventDefault();
    setCoba(true);
    if (!bisa) return;
    router.push("/cek/diagnosis", { transitionTypes: ["nav-forward"] });
  }

  return (
    <form onSubmit={kirim} noValidate className="grid gap-10 lg:grid-cols-[380px_1fr] lg:gap-14" aria-busy={!ready}>
      <div>
        <PageHeading sub="Ketik persis seperti tertulis, termasuk spasi dan titik. Akta dan KK menjadi acuan.">Nama di dokumenmu</PageHeading>

        <div className="mt-8 space-y-6">
          <div>
            <label htmlFor={kotaId} className="text-[15px] font-medium">
              Domisili
            </label>
            <div className="relative mt-2.5">
              <select
                id={kotaId}
                value={kota}
                onChange={(e) => set({ kota: e.target.value as KotaId })}
                className="h-12 w-full appearance-none rounded-[10px] border border-field bg-panel px-4 text-[16px]"
              >
                {KOTA.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.label}
                  </option>
                ))}
              </select>
              <span aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[10px] text-muted">
                ▼
              </span>
            </div>
          </div>

          <fieldset>
            <legend className="text-[15px] font-medium">
              Untuk keperluan apa? <span className="font-normal text-muted">(opsional)</span>
            </legend>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {KEPERLUAN.map((k) => {
                const on = keperluan === k;
                return (
                  <label
                    key={k}
                    className={`relative inline-flex h-11 cursor-pointer items-center rounded-full border px-4 text-[14px] transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 ${
                      on ? "border-transparent text-bg" : "border-line bg-panel text-text hover:border-steel"
                    }`}
                  >
                    {on && <motion.span layoutId="keperluan-aktif" className="absolute inset-0 rounded-full bg-brand-strong" aria-hidden="true" />}
                    <input
                      type="radio"
                      name="keperluan"
                      value={k}
                      checked={on}
                      onChange={() => set({ keperluan: k })}
                      onClick={() => on && set({ keperluan: null })}
                      className="sr-only"
                    />
                    <span className="relative">{k}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div>
            <label htmlFor={tglId} className="text-[15px] font-medium">
              Tenggat <span className="font-normal text-muted">(opsional)</span>
            </label>
            <div className="mt-2.5 flex h-12 items-center gap-3 rounded-[10px] border border-field bg-panel px-4 fokus-dalam">
              <input
                id={tglId}
                type="date"
                value={tenggat ?? ""}
                onChange={(e) => set({ tenggat: e.target.value || null })}
                className="min-w-0 flex-1 bg-transparent text-[16px] outline-none"
                aria-describedby={`${tglId}-sisa`}
              />
              <span id={`${tglId}-sisa`} className="shrink-0 text-[14px] text-muted" aria-live="polite">
                {sisa == null ? "" : sisa < 0 ? "sudah lewat" : sisa === 0 ? "hari ini" : `${sisa} hari lagi`}
              </span>
            </div>
          </div>

          <div className="border-t border-line pt-6">
            <label className="flex gap-3 text-[15px] leading-[1.55]">
              <input
                type="checkbox"
                checked={setuju}
                onChange={(e) => set({ setuju: e.target.checked })}
                className="mt-0.5 size-5 shrink-0 accent-brand-strong"
              />
              <span>Saya setuju nama saya diproses di perangkat ini. Tidak ada data yang dikirim ke server.</span>
            </label>
          </div>

          <p className="flex gap-3 rounded-[12px] bg-brand-soft p-5 text-[15px] leading-[1.55]">
            <svg aria-hidden="true" viewBox="0 0 16 16" className="mt-1 size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.4">
              <circle cx="8" cy="8" r="6.5" />
              <path d="M8 7.2v4M8 4.8v.2" strokeLinecap="round" />
            </svg>
            NIK dan nomor KK tidak pernah diminta. Nama hilang saat tab ditutup.
          </p>
        </div>
      </div>

      <div>
        <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
          <KartuDokumen id="akta" peran="acuan" />
          <KartuDokumen id="kk" peran="acuan" />
          <KartuDokumen id="ktp" peran="wajib" />
          <KartuDokumen id="ijazah" peran="opsional" />
          <AnimatePresence initial={false}>{pakaiBpjs && <KartuDokumen key="bpjs" id="bpjs" peran="opsional" />}</AnimatePresence>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 rounded-[14px] border border-dashed border-line px-4 py-4 text-[15px]">
          <button
            type="button"
            onClick={() => {
              if (pakaiBpjs) useCek.getState().setName("bpjs", "");
              set({ pakaiBpjs: !pakaiBpjs });
            }}
            className="inline-flex min-h-11 items-center rounded-full px-4 font-medium hover:bg-panel-2"
            aria-pressed={pakaiBpjs}
          >
            {pakaiBpjs ? "− Hapus BPJS Kesehatan" : "+ BPJS Kesehatan"}
          </button>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <p className="text-[14px] text-muted" aria-live="polite">
            {coba && !cukup
              ? "Isi nama di paling sedikit 2 dokumen."
              : coba && !setuju
                ? "Centang persetujuan dulu."
                : `${terisi} dokumen terisi.`}
          </p>
          <button
            type="submit"
            aria-disabled={!bisa}
            style={{ viewTransitionName: "cta-lanjut" }}
            className={`inline-flex h-12 items-center rounded-full px-7 text-[15px] font-medium transition-[opacity,transform] active:scale-[0.97] ${
              bisa ? "bg-accent text-on-accent hover:shadow-accent" : "bg-accent/50 text-on-accent/70"
            }`}
          >
            Periksa nama
          </button>
        </div>
        <p className="mt-6 text-[13px] text-muted">
          Mau melihat contoh?{" "}
          {(["a", "b", "c"] as const).map((c, i) => (
            <span key={c}>
              {i > 0 && " · "}
              <button type="button" onClick={() => useCek.getState().muatContoh(c)} className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-text">
                Skenario {c.toUpperCase()}
              </button>
            </span>
          ))}
        </p>
      </div>
    </form>
  );
}
