"use client";

import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { useId, useState, type ReactNode } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Chip, type ChipTone } from "@/components/ui/Chip";
import { PageHeading } from "@/components/ui/PageHeading";
import { useDiagnosis } from "@/features/cek/useDiagnosis";
import { LaporDialog } from "@/features/lapor/LaporDialog";
import { kantorJenis, type KotaId } from "@/lib/data/kantor";
import { hapusDataSaya } from "@/lib/data-saya";
import { tanggalLokal } from "@/lib/lapor/model";
import {
  cocokAcuan,
  jumlahSelesai,
  LABEL_STATUS,
  namaAcuan,
  RIWAYAT_STATUS,
  selesaiTerakhir,
  skorProgres,
  URUTAN_STATUS,
  type LangkahProgres,
  type Progres,
  type StatusLangkah,
} from "@/lib/progres/model";
import { diagnose } from "@/lib/rules";
import { useCek } from "@/stores/cek";
import { useProgres } from "@/stores/progres";
import { useCekHydrated } from "@/stores/use-hydrated";
import { judulLangkah, tanggalPendek } from "./label";
import { TandaiSelesai } from "./TandaiSelesai";

const NADA_STATUS: Record<StatusLangkah, ChipTone> = {
  belum: "neutral",
  disiapkan: "brand",
  diserahkan: "warn",
  diproses: "warn",
  selesai: "ok",
};

export function ProgresView() {
  const ready = useCekHydrated();
  const progres = useProgres((s) => s.progres);
  const [pesan, setPesan] = useState<string | null>(null);

  if (!ready) return <div className="min-h-[60vh]" aria-busy="true" />;

  return (
    <>
      <p role="status" className="sr-only">
        {pesan}
      </p>
      {progres ? (
        <Pantau
          progres={progres}
          onHapus={() => {
            // Kosongkan store dulu (keduanya menulis ulang penyimpanan), lalu hapus semua kunci Satu Nama.
            useProgres.setState({ progres: null });
            useCek.getState().hapus();
            hapusDataSaya();
            setPesan("Semua data Satu Nama di perangkat ini sudah dihapus.");
          }}
        />
      ) : (
        <Mulai dihapus={!!pesan} />
      )}
    </>
  );
}

/* ---------- Belum dimulai ---------- */

function Mulai({ dihapus }: { dihapus: boolean }) {
  const d = useDiagnosis();
  const names = useCek((s) => s.names);
  const pilihan = useCek((s) => s.pilihan);
  const kota = useCek((s) => s.kota);
  const mulai = useProgres((s) => s.mulai);

  if (!d.steps.length) {
    return (
      <div className="max-w-[560px]">
        {dihapus && (
          <p className="mb-8 rounded-[12px] bg-ok-soft px-4 py-3 text-[15px] text-ok">Semua data Satu Nama di perangkat ini sudah dihapus.</p>
        )}
        <PageHeading sub="Progres disusun dari rute kantor hasil Cek Nama. Mulai dari sana, lalu kembali ke sini untuk menandai tiap langkah.">
          Belum ada progres
        </PageHeading>
        <ButtonLink href="/cek" transitionTypes={["nav-forward"]} className="mt-8">
          Cek nama dulu
        </ButtonLink>
      </div>
    );
  }

  const s = diagnose(names, pilihan).summary;
  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-14">
      <div className="min-w-0">
        <PageHeading sub="Tandai tiap langkah saat berkas disiapkan, diserahkan, diproses, dan selesai. Setiap perubahan bertanggal.">
          Pantau progres
        </PageHeading>
        <ol className="mt-8 divide-y divide-line border-y border-line">
          {d.steps.map((st, i) => (
            <li key={st.office} className="flex items-center gap-3 py-4">
              <Nomor>{i + 1}</Nomor>
              <span>
                <span className="block font-medium">{judulLangkah(st)}</span>
                <span className="block text-[14px] text-muted">{st.task}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
      <aside className="space-y-4 lg:pt-2">
        {s && (
          <div className="rounded-card border border-line bg-panel-2 p-5">
            <p className="text-[14px] text-muted">Keselarasan nama sekarang</p>
            <p className="mt-2 text-[24px] font-semibold">
              {s.matching} dari {s.present} cocok
            </p>
          </div>
        )}
        <div className="rounded-card border border-line bg-panel p-5">
          <p className="text-[15px] leading-[1.6]">
            Nama, status, dan tanggal akan disimpan di <strong>perangkat ini saja</strong>, tidak dikirim ke server. Kamu bisa menghapusnya
            kapan saja.
          </p>
          <Button
            className="mt-5 w-full"
            onClick={() => mulai(names, pilihan, d.steps, kota, tanggalLokal(new Date()))}
            style={{ viewTransitionName: "cta-lanjut" }}
          >
            Mulai pantau progres
          </Button>
        </div>
      </aside>
    </div>
  );
}

/* ---------- Sedang dipantau ---------- */

function Pantau({ progres, onHapus }: { progres: Progres; onHapus: () => void }) {
  const ubah = useProgres((s) => s.ubah);
  const selesai = useProgres((s) => s.selesai);
  const [tandai, setTandai] = useState<{ i: number; tanggal: string } | null>(null);
  const [lapor, setLapor] = useState<string | null>(null);
  const acuan = namaAcuan(progres);

  const skor = <KartuSkor progres={progres} />;
  const sisi = (
    <>
      <Ajakan progres={progres} onLapor={setLapor} />
      <p className="flex gap-3 rounded-[12px] bg-brand-soft p-4 text-[14px] leading-[1.55]">
        <IkonInfo />
        Status ini kamu isi sendiri. Satu Nama tidak terhubung ke sistem instansi mana pun.
      </p>
      <HapusData onHapus={onHapus} />
    </>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-14">
      <div className="min-w-0">
        <PageHeading>Progres saya</PageHeading>
        <div className="mt-6 lg:hidden">{skor}</div>
        <LayoutGroup>
          <ol className="mt-4">
            {progres.langkah.map((l, i) => (
              <KartuLangkah
                key={`${l.office}-${i}`}
                l={l}
                no={i + 1}
                acuan={acuan}
                onUbah={(status, tanggal) => (status === "selesai" ? setTandai({ i, tanggal }) : ubah(i, status, tanggal))}
              />
            ))}
          </ol>
        </LayoutGroup>
        <section className="hidden border-b border-line py-5 lg:block">
          <h2 className="font-semibold">Riwayat bertanggal tersimpan di perangkat ini</h2>
          <p className="mt-2 text-[15px] text-muted">
            Semua perubahan status punya tanggal sebagai jejak, supaya kamu tahu berapa lama tiap kantor memproses.
          </p>
        </section>
      </div>
      <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
        <div className="hidden lg:block">{skor}</div>
        {sisi}
      </aside>

      <TandaiSelesai
        progres={progres}
        indeks={tandai?.i ?? null}
        acuan={acuan}
        onTutup={() => setTandai(null)}
        onSimpan={(i, nama) => {
          selesai(i, nama, tandai?.tanggal ?? tanggalLokal(new Date()));
          setTandai(null);
        }}
      />
      <LaporDialog kantorId={lapor} onTutup={() => setLapor(null)} />
    </div>
  );
}

function KartuSkor({ progres }: { progres: Progres }) {
  const reduce = useReducedMotion();
  const s = skorProgres(progres);
  const n = jumlahSelesai(progres);
  const semua = n === progres.langkah.length;
  return (
    <div className="rounded-card border border-line bg-panel-2 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[15px]">
        <span>Keselarasan nama</span>
        {semua ? (
          <Chip tone="ok">Semua langkah selesai</Chip>
        ) : (
          <span className="text-muted">
            {n} dari {progres.langkah.length} langkah selesai
          </span>
        )}
      </div>
      <p className="mt-3 flex flex-wrap items-baseline gap-x-3">
        <motion.span key={s.sekarang} initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="text-[24px] font-semibold">
          {s.sekarang} dari {s.total} cocok
        </motion.span>
        {s.sekarang > s.awal && (
          <span className="text-[15px] text-ok">
            naik dari {s.awal} dari {s.total}
          </span>
        )}
      </p>
      <div
        className="mt-3 h-2.5 overflow-hidden rounded-full bg-brand-soft"
        role="progressbar"
        aria-label="Keselarasan nama"
        aria-valuemin={0}
        aria-valuemax={s.total}
        aria-valuenow={s.sekarang}
        aria-valuetext={`${s.sekarang} dari ${s.total} dokumen cocok`}
      >
        <motion.div
          className="h-full origin-left rounded-full bg-accent"
          initial={false}
          animate={{ scaleX: s.total ? s.sekarang / s.total : 0 }}
          transition={reduce ? { duration: 0 } : { type: "spring", visualDuration: 0.6, bounce: 0.1 }}
        />
      </div>
    </div>
  );
}

function KartuLangkah({
  l,
  no,
  acuan,
  onUbah,
}: {
  l: LangkahProgres;
  no: number;
  acuan: string;
  onUbah: (status: StatusLangkah, tanggal: string) => void;
}) {
  const [edit, setEdit] = useState(false);
  const selesai = l.status === "selesai";
  const posisi = URUTAN_STATUS.indexOf(l.status);
  const judul = judulLangkah(l);

  return (
    <motion.li layout="position" className="border-b border-line py-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-3 font-semibold">
          {selesai ? (
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-ok text-bg" aria-hidden="true">
              <IkonCentang className="size-3.5" />
            </span>
          ) : (
            <Nomor>{no}</Nomor>
          )}
          <span>
            <span className="sr-only">Langkah {no}: </span>
            {judul}
          </span>
        </h2>
        <Chip tone={NADA_STATUS[l.status]}>{LABEL_STATUS[l.status]}</Chip>
      </div>

      <div className="pl-10">
        {selesai ? (
          <div className="mt-3 space-y-1.5">
            {Object.entries(l.namaBaru).map(([id, nama]) => {
              const cocok = cocokAcuan(nama ?? "", acuan);
              return (
                <p key={id} className="flex flex-wrap items-center gap-x-2 text-[15px]">
                  <span className="text-muted">Nama baru:</span>
                  <span className={`font-mono ${cocok ? "text-ok" : ""}`}>{nama}</span>
                  {cocok ? (
                    <IkonCentang className="size-3.5 text-ok" label="cocok dengan acuan" />
                  ) : (
                    <span className="text-[13px] text-warn">masih beda dari acuan</span>
                  )}
                </p>
              );
            })}
          </div>
        ) : (
          <Jalur posisi={posisi} />
        )}

        {l.riwayat.length > 0 && (
          <ul className="mt-3 space-y-1 text-[13px] text-muted" aria-label={`Riwayat ${judul}`}>
            {l.riwayat.map((r, k) => (
              <li key={k}>
                {tanggalPendek(r.tanggal)} · {RIWAYAT_STATUS[r.status]}
              </li>
            ))}
          </ul>
        )}

        <AnimatePresence initial={false} mode="popLayout">
          {edit ? (
            <PilihStatus
              key="edit"
              kini={l.status}
              onBatal={() => setEdit(false)}
              onSimpan={(status, tanggal) => {
                setEdit(false);
                onUbah(status, tanggal);
              }}
            />
          ) : (
            <motion.div key="tombol" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Button variant="secondary" size="sm" className="mt-4" onClick={() => setEdit(true)}>
                {selesai ? "Ubah status" : "Perbarui status"}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.li>
  );
}

/** Lima segmen status (Figma 06): segmen sampai status sekarang terisi. */
function Jalur({ posisi }: { posisi: number }) {
  const reduce = useReducedMotion();
  return (
    <div className="mt-3" aria-hidden="true">
      <div className="grid grid-cols-5 gap-1">
        {URUTAN_STATUS.map((s, k) => (
          <span key={s} className="h-1.5 overflow-hidden rounded-full bg-brand-soft">
            <motion.span
              className="block h-full origin-left bg-accent"
              initial={false}
              animate={{ scaleX: k <= posisi && posisi > 0 ? 1 : 0 }}
              transition={reduce ? { duration: 0 } : { duration: 0.35, delay: k * 0.05, ease: [0.22, 1, 0.36, 1] }}
            />
          </span>
        ))}
      </div>
      <div className="mt-1.5 flex justify-between gap-1 text-[11px] sm:text-[12px]">
        {URUTAN_STATUS.map((s, k) => (
          <span key={s} className={k === posisi ? "font-medium text-text" : "text-muted"}>
            {LABEL_STATUS[s]}
          </span>
        ))}
      </div>
    </div>
  );
}

function PilihStatus({
  kini,
  onBatal,
  onSimpan,
}: {
  kini: StatusLangkah;
  onBatal: () => void;
  onSimpan: (status: StatusLangkah, tanggal: string) => void;
}) {
  const hariIni = tanggalLokal(new Date());
  const [status, setStatus] = useState<StatusLangkah>(kini);
  const [tanggal, setTanggal] = useState(hariIni);
  const idTanggal = useId();
  const reduce = useReducedMotion();

  return (
    <motion.fieldset
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="mt-4 rounded-[12px] border border-line bg-panel p-4"
    >
      <legend className="sr-only">Perbarui status</legend>
      <div role="radiogroup" aria-label="Status" className="flex flex-wrap gap-2">
        {URUTAN_STATUS.map((s) => {
          const on = s === status;
          return (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setStatus(s)}
              className={`relative h-11 rounded-full border px-3.5 text-[14px] font-medium transition-colors ${
                on ? "border-brand-strong text-bg" : "border-line bg-panel hover:border-steel"
              }`}
            >
              {on && <motion.span layoutId="pil-status" className="absolute inset-0 rounded-full bg-brand-strong" aria-hidden="true" />}
              <span className="relative">{LABEL_STATUS[s]}</span>
            </button>
          );
        })}
      </div>
      <label htmlFor={idTanggal} className="mt-4 block text-[14px] text-muted">
        Tanggal
      </label>
      <input
        id={idTanggal}
        type="date"
        value={tanggal}
        max={hariIni}
        onChange={(e) => setTanggal(e.target.value || hariIni)}
        className="mt-1 h-11 rounded-[10px] border border-field bg-panel px-3 text-[16px]"
      />
      <div className="mt-4 flex flex-wrap gap-2">
        <Button size="sm" variant="brand" disabled={status === kini} onClick={() => onSimpan(status, tanggal)}>
          {status === "selesai" ? "Lanjut tandai selesai" : "Simpan"}
        </Button>
        <Button size="sm" variant="secondary" onClick={onBatal}>
          Batal
        </Button>
      </div>
    </motion.fieldset>
  );
}

function Ajakan({ progres, onLapor }: { progres: Progres; onLapor: (id: string) => void }) {
  const i = selesaiTerakhir(progres);
  const k = i >= 0 ? kantorJenis(progres.kota as KotaId, progres.langkah[i]!.office) : null;
  if (!k) return null;
  return (
    <section aria-labelledby="h-ajakan" className="border-b border-line pb-5">
      <h2 id="h-ajakan" className="font-semibold">
        Bagaimana pengalamanmu di {k.nama}?
      </h2>
      <p className="mt-2 text-[14px] text-muted">Lapor anonim dalam 30 detik. Membantu warga lain.</p>
      <Button variant="brand" size="sm" className="mt-4" onClick={() => onLapor(k.id)}>
        Beri laporan
      </Button>
    </section>
  );
}

function HapusData({ onHapus }: { onHapus: () => void }) {
  const [yakin, setYakin] = useState(false);
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      {yakin ? (
        <motion.div
          key="yakin"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="rounded-[12px] border border-bad/40 bg-warn-soft p-4"
          role="alertdialog"
          aria-labelledby="h-hapus"
        >
          <p id="h-hapus" className="text-[15px] font-medium">
            Hapus nama, progres, dan centang berkas dari perangkat ini?
          </p>
          <p className="mt-1 text-[14px] text-muted">Data yang sudah dihapus tidak bisa dikembalikan.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="danger" size="sm" onClick={onHapus} autoFocus>
              Ya, hapus semua
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setYakin(false)}>
              Batal
            </Button>
          </div>
        </motion.div>
      ) : (
        <motion.button
          key="tombol"
          type="button"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setYakin(true)}
          className="h-12 w-full rounded-full bg-warn-soft text-[15px] font-medium text-bad transition-colors hover:bg-bad hover:text-bg"
        >
          Hapus semua data saya
        </motion.button>
      )}
    </AnimatePresence>
  );
}

/* ---------- Kecil ---------- */

function Nomor({ children }: { children: ReactNode }) {
  return (
    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-strong text-[14px] font-medium text-bg" aria-hidden="true">
      {children}
    </span>
  );
}

function IkonCentang({ className = "", label }: { className?: string; label?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IkonInfo() {
  return (
    <svg viewBox="0 0 20 20" className="mt-0.5 size-5 shrink-0" aria-hidden="true">
      <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M10 9v5M10 6.2v.1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
