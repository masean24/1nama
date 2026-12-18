"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { BarisHuruf } from "@/components/nama/BarisHuruf";
import { NamaSorot } from "@/components/nama/NamaSorot";
import { IKON_DOK } from "@/components/nama/ikon-dok";
import { Chip } from "@/components/ui/Chip";
import { PinKantorSvg } from "@/features/peta/ikon-kantor";
import { align, classify, diagnose, KIND_LABEL, sesuaiAcuan } from "@/lib/rules";
import { susunSurat } from "@/lib/surat/model";
import { DAFTAR_ADEGAN, type AdeganDemo } from "./KartuDemoAlur";

/*
 * Demo alur Cek Nama bergaya kamera + kursor (terinspirasi teknik scripted DOM demo tanpa file video):
 * Merender panggung desktop 1440×810 yang diskalakan proporsional ke bingkai kartu, lalu digerakkan oleh
 * kamera zoom/pan halus dan kursor SVG. 100% lokal menggunakan contoh fiktif (Nur Hidayah) dan KTP-el dummy;
 * tidak ada permintaan jaringan, tidak ada native <input>, dan otomatis menghormati prefers-reduced-motion.
 */

const DESK_W = 1440;
const DESK_H = 810;
const CAMERA_MS = 1050;

const NAMA_ACUAN = "NUR HIDAYAH";
const NAMA_KTP = "NURHIDAYAH";
const NAMA_IJAZAH = "NUR HIDAYAT";

const DIAG_CONTOH = diagnose({
  akta: NAMA_ACUAN,
  kk: NAMA_ACUAN,
  ktp: NAMA_KTP,
  ijazah: NAMA_IJAZAH,
});

const SURAT_CONTOH = susunSurat(
  DIAG_CONTOH,
  {},
  DIAG_CONTOH.steps[0]!,
  "Sudin Dukcapil Jakarta Timur",
  "Jakarta",
  "18 Desember 2026",
);

const BUTIR_CONTOH = [
  "KTP-el asli",
  "Kartu Keluarga asli",
  "Akta Kelahiran asli (dokumen acuan nama)",
  "Formulir permohonan dari loket (F-1.02)",
] as const;

type Box = { x: number; y: number; w: number; h: number };
type CursorState = { x: number; y: number; kind: "arrow" | "text" | "hand"; ms: number };
type Cam = { x: number; y: number; s: number };

interface DemoState {
  adegan: AdeganDemo;
  akta: string;
  kk: string;
  ktp: string;
  ijazah: string;
  fokus: "akta" | "kk" | "ijazah" | null;
  ocrTahap: "diam" | "pindai" | "ketemu" | "selesai";
  ocrPersen: number;
  setuju: boolean;
  tekan: string;
  langkahRuteAktif: 1 | 2;
  centang: number;
  pudar: boolean;
}

const AWAL: DemoState = {
  adegan: "cek",
  akta: "",
  kk: "",
  ktp: "",
  ijazah: "",
  fokus: null,
  ocrTahap: "diam",
  ocrPersen: 0,
  setuju: false,
  tekan: "",
  langkahRuteAktif: 1,
  centang: 0,
  pudar: false,
};

function keadaanStatis(adegan: AdeganDemo): DemoState {
  return {
    ...AWAL,
    adegan,
    akta: NAMA_ACUAN,
    kk: NAMA_ACUAN,
    ktp: NAMA_KTP,
    ijazah: NAMA_IJAZAH,
    ocrTahap: adegan === "cek" ? "selesai" : "diam",
    ocrPersen: 100,
    setuju: true,
    langkahRuteAktif: 1,
    centang: 3,
  };
}

function stageFor(width: number, height: number) {
  if (!width || !height) return { k: 0, w: DESK_W, h: 0 };
  if (width / height > DESK_W / DESK_H) {
    const k = height / DESK_H;
    return { k, w: width / k, h: DESK_H };
  }
  const k = width / DESK_W;
  return { k, w: DESK_W, h: height / k };
}

function kurangiGerak() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function DemoAlurCek({
  jeda,
  loncat,
  onAdegan,
}: {
  jeda: boolean;
  loncat: { adegan: AdeganDemo; versi: number } | null;
  onAdegan?: (a: AdeganDemo) => void;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ k: 0, w: DESK_W, h: DESK_H });
  const [state, setState] = useState<DemoState>(() => (kurangiGerak() ? keadaanStatis("diagnosis") : AWAL));
  const [cam, setCam] = useState<Cam>({ x: 0, y: 0, s: 1 });
  const [cursor, setCursor] = useState<CursorState | null>(null);
  const [clicks, setClicks] = useState(0);

  const onAdeganRef = useRef(onAdegan);
  useEffect(() => {
    onAdeganRef.current = onAdegan;
  }, [onAdegan]);

  useEffect(() => {
    onAdeganRef.current?.(state.adegan);
  }, [state.adegan]);

  useLayoutEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const fit = () => setSize(stageFor(el.clientWidth, el.clientHeight));
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  // Mode statis bila gerak dikurangi atau pengguna menekan tombol Jeda / lompat bab.
  const mulaiDari = loncat?.adegan ?? "cek";
  const versiLoncat = loncat?.versi ?? 0;

  useEffect(() => {
    if (!size.k) return;
    if (kurangiGerak() || jeda) {
      const id = requestAnimationFrame(() => {
        setCam({ x: 0, y: 0, s: 1 });
        setCursor(null);
        if (versiLoncat > 0 || kurangiGerak()) {
          setState(keadaanStatis(versiLoncat > 0 ? mulaiDari : "diagnosis"));
        }
      });
      return () => cancelAnimationFrame(id);
    }

    const ctrl = new AbortController();
    const W = size.w;
    const H = size.h;

    const sleep = (ms: number) =>
      new Promise<void>((resolve, reject) => {
        const t = window.setTimeout(resolve, ms);
        ctrl.signal.addEventListener(
          "abort",
          () => {
            window.clearTimeout(t);
            reject(new Error("aborted"));
          },
          { once: true },
        );
      });

    const patch = (p: Partial<DemoState>) => setState((prev) => ({ ...prev, ...p }));

    const box = (kunci: string): Box => {
      const c = cameraRef.current?.getBoundingClientRect();
      const e = cameraRef.current?.querySelector<HTMLElement>(`[data-demo="${kunci}"]`)?.getBoundingClientRect();
      if (!c || !e || !c.width) return { x: W * 0.2, y: H * 0.2, w: W * 0.6, h: H * 0.6 };
      const scale = c.width / W;
      return {
        x: (e.left - c.left) / scale,
        y: (e.top - c.top) / scale,
        w: e.width / scale,
        h: e.height / scale,
      };
    };

    let settled = 0;
    const look = (b: Box | null, s = 1) => {
      settled = Date.now() + CAMERA_MS;
      if (!b) {
        setCam({ x: 0, y: 0, s: 1 });
        return;
      }
      const clamp = (v: number, span: number) => Math.min(0, Math.max(span - span * s, v));
      setCam({
        x: clamp(W / 2 - (b.x + b.w / 2) * s, W),
        y: clamp(H / 2 - (b.y + b.h / 2) * s, H),
        s,
      });
    };

    let at = { x: W * 0.72, y: H * 0.68 };
    const move = async (kunci: string, kind: CursorState["kind"], dx = 0.5, dy = 0.5) => {
      const b = box(kunci);
      const to = { x: b.x + b.w * dx, y: b.y + b.h * dy };
      const ms = Math.round(Math.min(880, Math.max(420, Math.hypot(to.x - at.x, to.y - at.y) * 0.8)));
      setCursor({ ...to, kind, ms });
      at = to;
      await sleep(ms + 110);
    };

    const settle = async () => {
      const sisa = settled - Date.now();
      if (sisa > 0) await sleep(sisa);
    };

    const click = async (nama: string) => {
      await settle();
      setClicks((n) => n + 1);
      patch({ tekan: nama });
      await sleep(150);
      patch({ tekan: "" });
      await sleep(130);
    };

    const typeText = async (key: "akta" | "kk" | "ijazah", text: string) => {
      for (let i = 1; i <= text.length; i++) {
        patch({ [key]: text.slice(0, i) } as Partial<DemoState>);
        await sleep(text[i - 1] === " " ? 130 : 58 + ((i * 29) % 42));
      }
    };

    const urutan: AdeganDemo[] = ["cek", "diagnosis", "rute", "berkas"];
    const indeksAwal = urutan.indexOf(mulaiDari);

    async function mainkanCek() {
      setState({ ...AWAL, adegan: "cek" });
      look(null);
      at = { x: W * 0.72, y: H * 0.68 };
      setCursor({ ...at, kind: "arrow", ms: 0 });
      await sleep(650);

      // 1A: Ketik nama di Akta Kelahiran (Acuan)
      look(box("aktaField"), 1.85);
      await move("aktaField", "text", 0.14);
      await click("akta");
      patch({ fokus: "akta" });
      await typeText("akta", NAMA_ACUAN);
      await sleep(240);
      patch({ fokus: null });

      // 1B: Ketik nama di Kartu Keluarga -> cocok!
      look(box("kkField"), 1.85);
      await move("kkField", "text", 0.14);
      await click("kk");
      patch({ fokus: "kk" });
      await typeText("kk", NAMA_ACUAN);
      await sleep(450);
      patch({ fokus: null });

      // 1C: Adegan Pindai OCR pakai KTP-el Dummy!
      look(box("ktpCard"), 1.65);
      await move("ocrBtn", "hand", 0.5);
      await click("ocr");
      patch({ ocrTahap: "pindai", ocrPersen: 18 });
      await sleep(250);
      look(box("ktpCard"), 1.72);
      setCursor((c) => (c ? { ...c, kind: "arrow" } : c));
      for (const p of [38, 62, 86, 100]) {
        await sleep(360);
        patch({ ocrPersen: p });
      }
      // Kotak deteksi OCR menyorot nama di dummy KTP-el
      patch({ ocrTahap: "ketemu" });
      await sleep(750);
      // Hasil OCR masuk otomatis ke kolom KTP-el -> selisih spasi langsung menyala!
      patch({ ocrTahap: "selesai", ktp: NAMA_KTP });
      await sleep(1400);

      // 1D: Ketik Ijazah -> beda 1 huruf langsung menyala
      look(box("ijazahCard"), 1.72);
      await move("ijazahField", "text", 0.14);
      await click("ijazah");
      patch({ fokus: "ijazah" });
      await typeText("ijazah", NAMA_IJAZAH);
      patch({ fokus: null });
      await sleep(1100);

      // 1E: Centang persetujuan & klik Periksa nama
      look(null);
      await sleep(400);
      await move("setujuBox", "hand", 0.08);
      await click("setuju");
      patch({ setuju: true });
      await sleep(250);
      await move("btnPeriksa", "hand", 0.5);
      await click("periksa");
      setCursor((c) => (c ? { ...c, kind: "arrow" } : c));
      await sleep(350);
    }

    async function mainkanDiagnosis() {
      setState(keadaanStatis("diagnosis"));
      look(null);
      await sleep(750);
      // Sorot komparator huruf (spasi & T vs H)
      look(box("diagKomp"), 1.52);
      await sleep(1900);
      // Geser ke ringkasan 2 dari 4 cocok & 2 kantor Rp 0
      look(box("diagRingkas"), 1.58);
      await sleep(1100);
      await move("btnRute", "hand", 0.5);
      await click("rute");
      setCursor((c) => (c ? { ...c, kind: "arrow" } : c));
      await sleep(350);
    }

    async function mainkanRute() {
      setState({ ...keadaanStatis("rute"), langkahRuteAktif: 1 });
      look(null);
      await sleep(1400);
      // Fokus ke peta + rute Duren Sawit -> Pulogebang
      look(box("rutePeta"), 1.32);
      await sleep(1300);
      // Klik langkah 2 di sidebar mengambang -> pin 2 menyala
      look(null);
      await sleep(350);
      await move("ruteLangkah2", "hand", 0.4);
      await click("langkah2");
      patch({ langkahRuteAktif: 2 });
      await sleep(1400);
      // Klik Siapkan berkas & surat
      await move("btnBerkas", "hand", 0.5);
      await click("berkas");
      setCursor((c) => (c ? { ...c, kind: "arrow" } : c));
      await sleep(350);
    }

    async function mainkanBerkas() {
      setState({ ...keadaanStatis("berkas"), centang: 0 });
      look(null);
      await sleep(700);
      // Centang 3 berkas di checklist
      look(box("berkasList"), 1.55);
      await move("berkasItem0", "hand", 0.14);
      await click("b0");
      patch({ centang: 1 });
      await move("berkasItem1", "hand", 0.14);
      await click("b1");
      patch({ centang: 2 });
      await move("berkasItem2", "hand", 0.14);
      await click("b2");
      patch({ centang: 3 });
      await sleep(500);
      // Zoom ke surat permohonan formal Times New Roman yang siap cetak
      look(box("berkasSurat"), 1.52);
      setCursor((c) => (c ? { ...c, kind: "arrow" } : c));
      await sleep(2300);
      look(null);
      await sleep(1000);
      patch({ pudar: true });
      await sleep(550);
    }

    async function play() {
      let pertama = true;
      while (!ctrl.signal.aborted) {
        const start = pertama ? Math.max(0, indeksAwal) : 0;
        pertama = false;
        for (let i = start; i < urutan.length; i++) {
          const adegan = urutan[i]!;
          if (adegan === "cek") await mainkanCek();
          else if (adegan === "diagnosis") await mainkanDiagnosis();
          else if (adegan === "rute") await mainkanRute();
          else await mainkanBerkas();
        }
      }
    }

    play().catch(() => {
      /* dibatalkan saat unmount atau jeda */
    });
    return () => ctrl.abort();
  }, [size.k, size.w, size.h, jeda, mulaiDari, versiLoncat]);

  const s = state;
  const indeksStep = DAFTAR_ADEGAN.findIndex((a) => a.id === s.adegan);

  const cellsKk = useMemo(() => (s.akta && s.kk ? align(s.kk, s.akta) : []), [s.akta, s.kk]);
  const kindKk = useMemo(() => (s.akta && s.kk ? classify(s.kk, s.akta) : null), [s.akta, s.kk]);
  const cellsKtp = useMemo(() => (s.akta && s.ktp ? align(s.ktp, s.akta) : []), [s.akta, s.ktp]);
  const kindKtp = useMemo(() => (s.akta && s.ktp ? classify(s.ktp, s.akta) : null), [s.akta, s.ktp]);
  const cellsIjazah = useMemo(() => (s.akta && s.ijazah ? align(s.ijazah, s.akta) : []), [s.akta, s.ijazah]);
  const kindIjazah = useMemo(() => (s.akta && s.ijazah ? classify(s.ijazah, s.akta) : null), [s.akta, s.ijazah]);

  const terisi = [s.akta, s.kk, s.ktp, s.ijazah].filter(Boolean).length;
  const bisaPeriksa = terisi >= 2 && s.setuju;

  const stageStyle: CSSProperties = { width: size.w, height: size.h, transform: `scale(${size.k})` };
  const camStyle: CSSProperties = { transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.s})` };

  return (
    <div ref={frameRef} className="sn-demo-frame size-full" aria-hidden="true" inert>
      {size.k > 0 && (
        <div className="sn-demo-stage" style={stageStyle}>
          <div ref={cameraRef} className={`sn-demo-camera${s.pudar ? " is-fading" : ""}`} style={camStyle}>
            {/* Mini TopBar & Stepper Alur Cek Nama */}
            <div className="flex h-[56px] items-center justify-between border-b border-line bg-panel px-10">
              <div className="flex items-center gap-2.5">
                <span className="grid size-7 place-items-center rounded-[8px] bg-brand-strong text-[13px] font-bold text-accent">S</span>
                <span className="text-[16px] font-semibold text-text">Satu Nama</span>
                <span className="ml-2 rounded-full border border-line px-3 py-1 text-[12px] text-muted">‹ Kembali</span>
              </div>
              <div className="flex items-center gap-6 text-[13px] text-muted">
                <span>Beranda</span>
                <span className="font-semibold text-text">[ Cek Nama ]</span>
                <span>Peta Transparansi</span>
                <span>Progres Saya</span>
              </div>
              <span className="rounded-full bg-brand-strong px-4 py-1.5 text-[12.5px] font-medium text-bg">Periksa nama</span>
            </div>

            <div className="mx-auto max-w-[1180px] px-10 pt-4 pb-3">
              <ol className="grid grid-cols-4 gap-3">
                {[
                  "Dokumen",
                  "Diagnosis",
                  "Rute & Peta",
                  "Berkas & Surat",
                ].map((label, i) => {
                  const aktif = i === indeksStep;
                  const selesai = i < indeksStep;
                  return (
                    <li
                      key={label}
                      className={`flex h-12 items-center gap-3 rounded-[12px] border px-4 text-[14px] ${
                        aktif
                          ? "border-transparent bg-brand-strong font-semibold text-bg"
                          : "border-line bg-panel font-medium text-text"
                      }`}
                    >
                      <span
                        className={`grid size-6 shrink-0 place-items-center rounded-full text-[12px] font-semibold ${
                          aktif ? "bg-accent text-on-accent" : selesai ? "bg-ok text-bg" : "bg-panel-2 text-muted"
                        }`}
                      >
                        {selesai ? "✓" : i + 1}
                      </span>
                      <span className="truncate">{label}</span>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* Area Adegan (di bawah header + stepper = 132px) */}
            <div className="relative h-[calc(100%-132px)] overflow-hidden">
              {/* ===== ADEGAN 1: ISI DOKUMEN & PINDAI OCR DUMMY ===== */}
              <div className={`sn-demo-scene px-10 pt-2 pb-5${s.adegan === "cek" ? "" : " is-gone"}`}>
                <div className="mx-auto flex h-full max-w-[1180px] flex-col">
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-[28px] leading-tight font-semibold tracking-[-0.02em]">Ketik nama dari dokumenmu</p>
                      <p className="mt-1 text-[14px] text-muted">Persis seperti tertulis, atau pindai langsung di perangkatmu.</p>
                    </div>
                    <span className="rounded-full border border-line bg-panel px-3.5 py-1.5 text-[12.5px] text-muted">
                      Domisili: <strong className="font-semibold text-text">Jakarta Timur</strong>
                    </span>
                  </div>

                  <div className="mt-4 grid flex-1 grid-cols-2 gap-4">
                    {/* Kartu 1: Akta Kelahiran */}
                    <div className="overflow-hidden rounded-[16px] border border-brand-strong/35 bg-panel">
                      <div className="flex items-center gap-3 bg-brand-strong px-4 py-2.5 text-bg">
                        <span className="grid size-8 place-items-center rounded-[7px] bg-bg">
                          <Image src={IKON_DOK.akta} alt="" width={28} height={24} unoptimized className="h-5 w-6 object-contain" />
                        </span>
                        <span className="flex-1 text-[15px] font-semibold">Akta Kelahiran</span>
                        <span className="rounded-full bg-accent px-2.5 py-0.5 text-[12px] font-semibold text-on-accent">Acuan</span>
                      </div>
                      <div className="space-y-2.5 p-4">
                        <span className="block text-[12px] font-medium text-muted">Nama</span>
                        <div
                          data-demo="aktaField"
                          className={`flex h-11 items-center rounded-[10px] border border-field bg-bg px-3.5 font-mono text-[16px]${
                            s.fokus === "akta" ? " sn-demo-focus" : ""
                          }`}
                        >
                          {s.akta ? (
                            <span>
                              {s.akta}
                              {s.fokus === "akta" && <span className="sn-demo-caret" />}
                            </span>
                          ) : (
                            <span className="font-sans text-[14px] text-muted">
                              {s.fokus === "akta" ? <span className="sn-demo-caret" /> : "Ketik persis seperti tertulis"}
                            </span>
                          )}
                        </div>
                        <p className="text-[12px] text-muted">Menjadi patokan utama untuk membandingkan dokumen lain.</p>
                      </div>
                    </div>

                    {/* Kartu 2: Kartu Keluarga */}
                    <div className="overflow-hidden rounded-[16px] border border-brand-strong/35 bg-panel">
                      <div className="flex items-center gap-3 bg-brand-strong px-4 py-2.5 text-bg">
                        <span className="grid size-8 place-items-center rounded-[7px] bg-bg">
                          <Image src={IKON_DOK.kk} alt="" width={28} height={24} unoptimized className="h-5 w-6 object-contain" />
                        </span>
                        <span className="flex-1 text-[15px] font-semibold">Kartu Keluarga</span>
                        <span className="rounded-full bg-accent px-2.5 py-0.5 text-[12px] font-semibold text-on-accent">Acuan</span>
                      </div>
                      <div className="space-y-2.5 p-4">
                        <span className="block text-[12px] font-medium text-muted">Nama</span>
                        <div
                          data-demo="kkField"
                          className={`flex h-11 items-center rounded-[10px] border border-field bg-bg px-3.5 font-mono text-[16px]${
                            s.fokus === "kk" ? " sn-demo-focus" : ""
                          }`}
                        >
                          {s.kk ? (
                            <span>
                              {s.kk}
                              {s.fokus === "kk" && <span className="sn-demo-caret" />}
                            </span>
                          ) : (
                            <span className="font-sans text-[14px] text-muted">
                              {s.fokus === "kk" ? <span className="sn-demo-caret" /> : "Ketik persis seperti tertulis"}
                            </span>
                          )}
                        </div>
                        {cellsKk.length > 0 && kindKk && (
                          <div className="flex items-center justify-between rounded-[10px] bg-panel-2 px-3 py-2">
                            <BarisHuruf cells={cellsKk} size="md" />
                            <Chip tone={sesuaiAcuan(kindKk) ? "ok" : "warn"}>Sama</Chip>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Kartu 3: KTP-el + Adegan Pindai OCR Dummy */}
                    <div data-demo="ktpCard" className="overflow-hidden rounded-[16px] border border-line bg-panel">
                      <div className="flex items-center gap-3 bg-panel-2 px-4 py-2.5">
                        <span className="grid size-8 place-items-center rounded-[7px] bg-bg">
                          <Image src={IKON_DOK.ktp} alt="" width={28} height={24} unoptimized className="h-5 w-6 object-contain" />
                        </span>
                        <span className="flex-1 text-[15px] font-semibold">KTP-el</span>
                        <span className="text-[12px] text-muted">NIK tidak diminta</span>
                      </div>
                      <div className="space-y-2.5 p-4">
                        <div className="flex items-center justify-between">
                          <span className="text-[12px] font-medium text-muted">Nama</span>
                          <div
                            data-demo="ocrBtn"
                            className={`inline-flex h-8 items-center gap-1.5 rounded-full border border-line bg-panel-2 px-3 text-[12.5px] font-medium text-text${
                              s.tekan === "ocr" ? " sn-demo-press" : ""
                            }`}
                          >
                            <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M7 12h10" />
                            </svg>
                            <span>{s.ocrTahap === "pindai" ? `Membaca ${s.ocrPersen}%` : "Pindai dokumen"}</span>
                          </div>
                        </div>

                        {s.ocrTahap === "pindai" || s.ocrTahap === "ketemu" ? (
                          <div data-demo="ocrPreview" className="relative overflow-hidden rounded-[12px] border border-steel/60 bg-brand-soft/75 p-3">
                            {/* Ilustrasi KTP-el DUMMY sintetis (100% simulasi, tanpa data nyata) */}
                            <div className="flex items-center justify-between border-b border-line/70 pb-1.5 text-[10px] font-semibold tracking-[0.06em] text-text uppercase">
                              <span>PROVINSI DKI JAKARTA · JAKARTA TIMUR</span>
                              <span className="rounded bg-panel/80 px-1.5 py-0.5 text-[9px] font-normal tracking-normal normal-case text-muted">
                                contoh simulasi
                              </span>
                            </div>
                            <div className="mt-2 flex items-center gap-3">
                              <div className="flex-1 space-y-1.5 text-[11px]">
                                <p className="flex items-center gap-2 text-muted">
                                  <span className="w-10">NIK</span>
                                  <span className="inline-block h-2.5 w-28 rounded bg-steel/45" />
                                </p>
                                <div className="flex items-center gap-2">
                                  <span className="w-10 text-muted">Nama</span>
                                  <span
                                    className={`rounded px-1.5 py-0.5 font-mono text-[13px] font-semibold tracking-[0.04em] transition-colors ${
                                      s.ocrTahap === "ketemu" ? "bg-accent text-on-accent ring-2 ring-brand-strong" : "text-text"
                                    }`}
                                  >
                                    NURHIDAYAH
                                  </span>
                                </div>
                                <p className="flex items-center gap-2 text-muted">
                                  <span className="w-10">Alamat</span>
                                  <span className="inline-block h-2 w-24 rounded bg-steel/35" />
                                </p>
                              </div>
                              <div className="grid h-16 w-12 shrink-0 place-items-center rounded-[6px] bg-panel/85 text-muted">
                                <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="1.5">
                                  <circle cx="12" cy="9" r="3.5" />
                                  <path d="M5 20c1.2-3.6 3.8-5.5 7-5.5s5.8 1.9 7 5.5" />
                                </svg>
                              </div>
                            </div>
                            {s.ocrTahap === "pindai" && <div className="sn-demo-laser" />}
                            <p className="mt-2 text-[11px] font-medium text-muted">
                              {s.ocrTahap === "ketemu"
                                ? "✓ Nama terbaca lokal di perangkat: NURHIDAYAH"
                                : "Memindai nama di peramban (foto tidak diunggah)…"}
                            </p>
                          </div>
                        ) : (
                          <>
                            <div className="flex h-11 items-center rounded-[10px] border border-field bg-bg px-3.5 font-mono text-[16px]">
                              {s.ktp || <span className="font-sans text-[14px] text-muted">Ketik atau klik Pindai dokumen</span>}
                            </div>
                            {cellsKtp.length > 0 && kindKtp && (
                              <div className="space-y-1.5 rounded-[10px] bg-panel-2 px-3 py-2">
                                <div className="flex items-center justify-between gap-2">
                                  <BarisHuruf cells={cellsKtp} size="md" />
                                  <Chip tone="warn">{KIND_LABEL[kindKtp]}</Chip>
                                </div>
                                <p className="text-[11.5px] text-warn">Hasil pindai OCR lokal — cocokkan huruf per huruf.</p>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </div>

                    {/* Kartu 4: Ijazah Terakhir */}
                    <div data-demo="ijazahCard" className="overflow-hidden rounded-[16px] border border-line bg-panel">
                      <div className="flex items-center gap-3 bg-panel-2 px-4 py-2.5">
                        <span className="grid size-8 place-items-center rounded-[7px] bg-bg">
                          <Image src={IKON_DOK.ijazah} alt="" width={28} height={24} unoptimized className="h-5 w-6 object-contain" />
                        </span>
                        <span className="flex-1 text-[15px] font-semibold">Ijazah terakhir</span>
                        <Chip tone="neutral">opsional</Chip>
                      </div>
                      <div className="space-y-2.5 p-4">
                        <span className="block text-[12px] font-medium text-muted">Nama</span>
                        <div
                          data-demo="ijazahField"
                          className={`flex h-11 items-center rounded-[10px] border border-field bg-bg px-3.5 font-mono text-[16px]${
                            s.fokus === "ijazah" ? " sn-demo-focus" : ""
                          }`}
                        >
                          {s.ijazah ? (
                            <span>
                              {s.ijazah}
                              {s.fokus === "ijazah" && <span className="sn-demo-caret" />}
                            </span>
                          ) : (
                            <span className="font-sans text-[14px] text-muted">
                              {s.fokus === "ijazah" ? <span className="sn-demo-caret" /> : "Ketik persis seperti tertulis"}
                            </span>
                          )}
                        </div>
                        {cellsIjazah.length > 0 && kindIjazah && (
                          <div className="flex items-center justify-between gap-2 rounded-[10px] bg-panel-2 px-3 py-2">
                            <BarisHuruf cells={cellsIjazah} size="md" />
                            <Chip tone="warn">{KIND_LABEL[kindIjazah]}</Chip>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Bilah Aksi Bawah */}
                  <div className="mt-4 flex items-center gap-6 rounded-[14px] border border-line bg-panel px-5 py-3">
                    <span className="text-[14px] text-muted">{terisi} dokumen terisi</span>
                    <div data-demo="setujuBox" className="ml-auto flex items-center gap-2.5 text-[14px]">
                      <span
                        className={`grid size-5 place-items-center rounded-[5px] border text-[12px] font-bold transition-colors ${
                          s.setuju ? "border-brand-strong bg-brand-strong text-bg" : "border-field bg-bg text-transparent"
                        }`}
                      >
                        ✓
                      </span>
                      <span>Saya setuju nama saya diproses di perangkat ini saja</span>
                    </div>
                    <div
                      data-demo="btnPeriksa"
                      className={`inline-flex h-11 items-center gap-2 rounded-full px-6 text-[14px] font-medium transition-colors ${
                        bisaPeriksa ? "bg-accent text-on-accent" : "bg-accent/50 text-on-accent/70"
                      }${s.tekan === "periksa" ? " sn-demo-press" : ""}`}
                    >
                      Periksa nama →
                    </div>
                  </div>
                </div>
              </div>

              {/* ===== ADEGAN 2: DIAGNOSIS & KOMPARATOR HURUF ===== */}
              <div className={`sn-demo-scene px-10 pt-3 pb-6${s.adegan === "diagnosis" ? "" : " is-gone"}`}>
                <div className="mx-auto grid h-full max-w-[1180px] grid-cols-[1fr_340px] gap-10">
                  <div>
                    <p className="text-[28px] leading-[1.2] font-semibold tracking-[-0.02em]">
                      Ada 2 dokumen yang perlu dibetulkan. Semua bisa diurus <span className="text-ok">tanpa sidang</span>.
                    </p>
                    <div data-demo="diagKomp" className="mt-5 overflow-hidden rounded-[16px] border border-line bg-panel">
                      <div className="flex items-center gap-5 border-b border-line px-5 py-2.5 text-[12.5px] text-muted">
                        <span>
                          <span className="font-mono">␣</span> = spasi
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="rounded bg-accent px-1 font-mono text-on-accent">a</span> huruf beda
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="rounded border border-dashed border-on-accent bg-accent/70 px-1 font-mono text-on-accent">␣</span> kurang
                        </span>
                      </div>
                      <ul>
                        {DIAG_CONTOH.rows
                          .filter((r) => r.name)
                          .map((r) => {
                            const sama = r.isReference || sesuaiAcuan(r.kind);
                            return (
                              <li
                                key={r.doc.id}
                                className={`grid grid-cols-[190px_1fr_auto] items-center gap-4 border-b border-line px-5 py-3.5 last:border-b-0 ${
                                  sama ? "bg-brand-soft/50" : ""
                                }`}
                              >
                                <span className="flex items-center gap-3">
                                  <Image src={IKON_DOK[r.doc.id]} alt="" width={30} height={26} unoptimized className="h-6 w-7 object-contain" />
                                  <span>
                                    <span className="block text-[14px] font-medium">{r.doc.label}</span>
                                    <span className="block text-[12px] text-muted">{r.isReference ? "acuan" : sama ? "sama" : KIND_LABEL[r.kind!].toLowerCase()}</span>
                                  </span>
                                </span>
                                <NamaSorot cells={r.cells} nama={r.name} />
                                <Chip tone={sama ? "ok" : "warn"}>{r.isReference ? "Acuan" : sama ? "Cocok" : "Beda kecil"}</Chip>
                              </li>
                            );
                          })}
                      </ul>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-4">
                      <div className="rounded-[14px] border border-line bg-panel p-4">
                        <div className="flex items-center justify-between">
                          <span className="text-[15px] font-semibold">KTP-el</span>
                          <Chip tone="ok">Pembetulan · Rp 0</Chip>
                        </div>
                        <p className="mt-1.5 text-[13px] text-muted">Kurang spasi setelah huruf ke-3. Dibetulkan langsung di Sudin Dukcapil.</p>
                      </div>
                      <div className="rounded-[14px] border border-line bg-panel p-4">
                        <div className="flex items-center justify-between">
                          <span className="text-[15px] font-semibold">Ijazah terakhir</span>
                          <Chip tone="ok">Surat Keterangan</Chip>
                        </div>
                        <p className="mt-1.5 text-[13px] text-muted">Huruf terakhir tertulis t, seharusnya h. Sekolah menerbitkan surat keterangan.</p>
                      </div>
                    </div>
                  </div>

                  <div data-demo="diagRingkas" className="space-y-5">
                    <div className="rounded-[16px] border border-line bg-panel p-5">
                      <p className="text-[13px] text-muted">Keselarasan nama</p>
                      <p className="mt-1 text-[24px] font-semibold">2 dari 4 cocok</p>
                      <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-brand-soft">
                        <div className="h-full w-1/2 rounded-full bg-accent" />
                      </div>
                      <ul className="mt-4 space-y-1.5 border-t border-line pt-3 text-[13.5px]">
                        <li className="flex items-center gap-2">
                          <span className="text-ok">✓</span> Minimal 2 kata (Permendagri 73/2022)
                        </li>
                        <li className="flex items-center gap-2">
                          <span className="text-ok">✓</span> 11 dari maks. 60 karakter
                        </li>
                        <li className="flex items-center gap-2">
                          <span className="text-ok">✓</span> Tanpa singkatan &amp; angka
                        </li>
                      </ul>
                    </div>

                    <div className="rounded-[16px] border border-line bg-panel-2 p-5">
                      <p className="text-[13px] text-muted">Langkah berikutnya</p>
                      <p className="mt-1.5 text-[18px] font-semibold">2 kantor, ±4–10 hari kerja, Rp 0</p>
                      <div
                        data-demo="btnRute"
                        className={`mt-4 flex h-11 items-center justify-center rounded-full bg-accent text-[14px] font-medium text-on-accent${
                          s.tekan === "rute" ? " sn-demo-press" : ""
                        }`}
                      >
                        Lihat rute &amp; peta
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* ===== ADEGAN 3: RUTE & PETA VISUAL-FIRST ===== */}
              <div className={`sn-demo-scene border-t border-line${s.adegan === "rute" ? "" : " is-gone"}`}>
                <div data-demo="rutePeta" className="relative size-full overflow-hidden bg-panel-2">
                  {/* Peta Jakarta Timur lokal (otomatis ikut tema terang/gelap) */}
                  <Image src="/img/peta-rute-terang.jpg" alt="" fill unoptimized className="sn-demo-peta-terang object-cover" />
                  <Image src="/img/peta-rute-gelap.jpg" alt="" fill unoptimized className="sn-demo-peta-gelap object-cover" />

                  {/* Rute SVG + 2 Pin Kantor di Jakarta Timur (Duren Sawit -> Pulogebang) */}
                  <svg viewBox="0 0 1440 678" className="absolute inset-0 size-full">
                    <path
                      d="M 812 470 L 822 465 L 832 390 L 848 338 L 948 332 L 998 318 L 1018 292"
                      fill="none"
                      stroke="var(--c-panel)"
                      strokeWidth="11"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      key={s.adegan === "rute" ? "aktif" : "diam"}
                      pathLength={1}
                      d="M 812 470 L 822 465 L 832 390 L 848 338 L 948 332 L 998 318 L 1018 292"
                      fill="none"
                      stroke={s.langkahRuteAktif === 2 ? "var(--c-accent)" : "var(--c-brand-strong)"}
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="sn-demo-route-line"
                    />
                    <PinKantorSvg
                      jenis="dukcapil"
                      nomor={1}
                      kelas={`pin-langkah${s.langkahRuteAktif === 1 ? " pin-sorot" : ""}`}
                      x={812}
                      y={470}
                      lebar={46}
                    />
                    <PinKantorSvg
                      jenis="sekolah"
                      nomor={2}
                      kelas={`pin-langkah${s.langkahRuteAktif === 2 ? " pin-sorot" : ""}`}
                      x={1018}
                      y={292}
                      lebar={46}
                    />
                  </svg>

                  {/* Kontrol Mengambang Peta */}
                  <div className="absolute top-4 right-5 left-[424px] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-panel/95 px-3.5 text-[13px] font-medium shadow-card">
                        ◎ Pakai lokasiku
                      </span>
                      <span className="inline-flex h-9 items-center gap-1.5 rounded-full border border-steel bg-panel/95 px-3 text-[13px] font-medium shadow-card">
                        Halte TJ · KRL
                      </span>
                    </div>
                    <div className="inline-flex items-center gap-1 rounded-full border border-line bg-panel/95 p-1 text-[13px] shadow-card">
                      <span className="rounded-full bg-brand-strong px-3 py-1 font-medium text-bg">Antarkantor</span>
                      <span
                        className={`grid size-7 place-items-center rounded-full font-semibold ${
                          s.langkahRuteAktif === 1 ? "bg-accent text-on-accent" : "text-text"
                        }`}
                      >
                        1
                      </span>
                      <span
                        className={`grid size-7 place-items-center rounded-full font-semibold ${
                          s.langkahRuteAktif === 2 ? "bg-accent text-on-accent" : "text-text"
                        }`}
                      >
                        2
                      </span>
                    </div>
                  </div>

                  {/* Sidebar Timeline Mengambang (Visual-First) */}
                  <div className="absolute top-4 bottom-4 left-4 flex w-[388px] flex-col overflow-hidden rounded-[16px] border border-line bg-panel/95 shadow-card backdrop-blur-md">
                    <div className="border-b border-line px-5 py-4">
                      <p className="text-[20px] font-semibold">2 langkah, 2 kantor</p>
                      <p className="mt-0.5 text-[13px] text-muted">Jakarta Timur · 8,5 km antarkantor</p>
                      <p className="mt-2.5 flex items-center gap-2 rounded-[10px] bg-ok-soft px-3 py-2 text-[13px] text-ok">
                        <span className="size-2 rounded-full bg-ok" />
                        Keburu. Selesai ~31 Des 2026
                      </p>
                    </div>
                    <div className="flex-1 space-y-1.5 p-3">
                      <div className={`rounded-[12px] p-3 ${s.langkahRuteAktif === 1 ? "bg-panel-2/85" : ""}`}>
                        <div className="flex items-start gap-2.5">
                          <span
                            className={`grid size-7 shrink-0 place-items-center rounded-full text-[13px] font-semibold ${
                              s.langkahRuteAktif === 1 ? "bg-accent text-on-accent" : "bg-brand-strong text-bg"
                            }`}
                          >
                            1
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-[12px] text-muted">Langkah 1 · Dukcapil</p>
                            <p className="text-[14.5px] font-semibold">Sudin Dukcapil Jakarta Timur</p>
                            {s.langkahRuteAktif === 1 && (
                              <p className="mt-1 text-[12.5px] text-muted">Tarif Rp 0 · 1–3 hari · Halte Polsek Duren Sawit (±20 m)</p>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 pl-6 text-[12px] text-muted">
                        <span className="h-4 border-l-2 border-dashed border-line" />
                        8,5 km · ±20–30 menit
                      </div>

                      <div
                        data-demo="ruteLangkah2"
                        className={`rounded-[12px] p-3 transition-colors ${s.langkahRuteAktif === 2 ? "bg-panel-2/85" : ""}${
                          s.tekan === "langkah2" ? " sn-demo-press" : ""
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <span
                            className={`grid size-7 shrink-0 place-items-center rounded-full text-[13px] font-semibold ${
                              s.langkahRuteAktif === 2 ? "bg-accent text-on-accent" : "bg-brand-strong text-bg"
                            }`}
                          >
                            2
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-[12px] text-muted">Langkah 2 · Sekolah / Sudin Pendidikan</p>
                            <p className="text-[14.5px] font-semibold">Sudin Pendidikan Wilayah I Jakarta Timur</p>
                            {s.langkahRuteAktif === 2 && (
                              <p className="mt-1 text-[12.5px] text-muted">Tarif Rp 0 · 3–7 hari · Halte Walikota Jaktim (±140 m)</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="border-t border-line p-3.5">
                      <div
                        data-demo="btnBerkas"
                        className={`flex h-11 items-center justify-center rounded-full bg-accent text-[14px] font-medium text-on-accent${
                          s.tekan === "berkas" ? " sn-demo-press" : ""
                        }`}
                      >
                        Siapkan berkas &amp; surat
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* ===== ADEGAN 4: BERKAS & SURAT RESMI ===== */}
              <div className={`sn-demo-scene px-10 pt-3 pb-6${s.adegan === "berkas" ? "" : " is-gone"}`}>
                <div className="mx-auto grid h-full max-w-[1180px] grid-cols-[1fr_500px] gap-10">
                  <div>
                    <p className="text-[28px] font-semibold tracking-[-0.02em]">Berkas &amp; surat</p>
                    <p className="mt-1 text-[14px] text-muted">Centang yang sudah siap. Paket PDF &amp; surat dibuat langsung di perangkatmu.</p>

                    <div data-demo="berkasList" className="mt-5 rounded-[16px] border border-line bg-panel p-5">
                      <div className="flex items-center justify-between">
                        <span className="text-[15px] font-semibold">Sudin Dukcapil Jakarta Timur</span>
                        <Chip tone={s.centang >= 3 ? "ok" : "neutral"}>{s.centang} dari 4 siap</Chip>
                      </div>
                      <div className="mt-3 h-2 overflow-hidden rounded-full bg-brand-soft">
                        <div
                          className="h-full rounded-full bg-ok transition-[width] duration-300"
                          style={{ width: `${(s.centang / 4) * 100}%` }}
                        />
                      </div>
                      <ul className="mt-4 space-y-2">
                        {BUTIR_CONTOH.map((label, idx) => {
                          const on = idx < s.centang;
                          return (
                            <li key={label}>
                              <div
                                data-demo={`berkasItem${idx}`}
                                className={`flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[14px] ${on ? "bg-panel-2/60 text-muted line-through" : "text-text"}`}
                              >
                                <span
                                  className={`grid size-5 shrink-0 place-items-center rounded-[5px] border text-[12px] font-bold ${
                                    on ? "border-ok bg-ok text-bg" : "border-field bg-bg text-transparent"
                                  }`}
                                >
                                  ✓
                                </span>
                                <span>{label}</span>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    </div>

                    <div className="mt-4 flex items-center justify-between rounded-[14px] border border-line bg-panel p-4">
                      <div>
                        <p className="text-[14.5px] font-semibold">Semua langkah dalam satu PDF</p>
                        <p className="text-[13px] text-muted">Checklist, alamat kantor, &amp; surat permohonan A4 resmi.</p>
                      </div>
                      <span className="rounded-full border border-line bg-panel-2 px-4 py-2 text-[13.5px] font-medium">Unduh paket PDF</span>
                    </div>
                  </div>

                  {/* Lembar Surat Formal Times New Roman */}
                  <div>
                    <div
                      data-demo="berkasSurat"
                      className="kertas-surat rounded-[6px] bg-paper p-7 text-[14px] leading-[1.6] text-paper-ink shadow-card"
                    >
                      <p>
                        <span className="font-bold">Hal:</span> {SURAT_CONTOH.hal}
                      </p>
                      <div className="mt-4">
                        <p>Kepada Yth.</p>
                        <p>Kepala {SURAT_CONTOH.kepada}</p>
                        <p>di tempat</p>
                      </div>
                      <p className="mt-4">Dengan hormat, saya yang bertanda tangan di bawah ini:</p>
                      <div className="mt-2 space-y-0.5 pl-4">
                        {SURAT_CONTOH.identitas.map((b) => (
                          <p key={b.label} className="grid grid-cols-[6.5em_0.8em_1fr]">
                            <span>{b.label}</span>
                            <span>:</span>
                            <span>{b.nilai}</span>
                          </p>
                        ))}
                      </div>
                      <p className="mt-3 text-justify">{SURAT_CONTOH.isi}</p>
                      <p className="mt-3">Lampiran:</p>
                      <ol className="mt-1 list-decimal pl-6">
                        {SURAT_CONTOH.lampiran.slice(0, 3).map((l) => (
                          <li key={l}>{l}</li>
                        ))}
                      </ol>
                      <div className="mt-6 ml-auto w-[14em]">
                        <p>{SURAT_CONTOH.penanda}</p>
                        <p>Hormat saya,</p>
                        <p className="mt-10 font-bold">( {NAMA_ACUAN} )</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Kursor SVG Mengambang + Riak Klik */}
            {cursor && (
              <div
                className={`sn-demo-cursor is-${cursor.kind}`}
                style={{
                  transform: `translate(${cursor.x}px, ${cursor.y}px)`,
                  transitionDuration: `${cursor.ms}ms`,
                }}
              >
                <span key={clicks} className={clicks ? "sn-demo-click" : undefined} />
                <IkonKursor kind={cursor.kind} />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function IkonKursor({ kind }: { kind: CursorState["kind"] }) {
  if (kind === "text") {
    return (
      <svg width="16" height="26" viewBox="0 0 16 26" aria-hidden="true">
        <path d="M4 2h3l1 1 1-1h3M8 3v20M4 24h3l1-1 1 1h3" fill="none" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M4 2h3l1 1 1-1h3M8 3v20M4 24h3l1-1 1 1h3" fill="none" stroke="#16222a" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === "hand") {
    return (
      <svg width="24" height="28" viewBox="0 0 24 28" aria-hidden="true">
        <path
          d="M9 13V3.8a1.8 1.8 0 0 1 3.6 0V11l.2-1.2a1.8 1.8 0 0 1 3.5.4l-.1 1.6.3-.8a1.8 1.8 0 0 1 3.4 1l-.1 1.2a1.7 1.7 0 0 1 2.8 1.4c0 4-.6 6.6-2.2 9-1.2 1.8-3 2.6-5.6 2.6h-2.6c-2.6 0-4.2-1.2-5.6-3.4L3 17.6a1.8 1.8 0 0 1 2.9-2.2Z"
          fill="#ffffff"
          stroke="#16222a"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg width="22" height="28" viewBox="0 0 22 28" aria-hidden="true">
      <path d="M2 2v21l5.4-5.2 3.6 8 3.6-1.6-3.6-7.8H18Z" fill="#16222a" stroke="#ffffff" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}
