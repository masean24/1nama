"use client";

import { useState } from "react";
import { kantorJenis, JENIS_LABEL } from "@/lib/data/kantor";
import type { Step } from "@/lib/rules";
import { perluSptjm, susunSptjm, susunSurat, teksSptjm, teksSurat, type BarisIdentitas } from "@/lib/surat/model";
import { useCek } from "@/stores/cek";
import { useDiagnosis } from "./useDiagnosis";

type Jenis = "surat" | "sptjm";

/*
 * Draf surat permohonan dan SPTJM (PRD F5.3–F5.5). Nama hanya dirender di halaman, disalin ke papan klip
 * perangkat, atau dicetak. Tidak ada yang dikirim ke jaringan.
 */
export function DrafBerkas({ step }: { step: Step }) {
  const d = useDiagnosis();
  const pilihan = useCek((s) => s.pilihan);
  const kota = useCek((s) => s.kota);
  const adaSptjm = perluSptjm(step, d, pilihan);
  const [jenis, setJenis] = useState<Jenis>("surat");
  const aktif: Jenis = adaSptjm ? jenis : "surat";
  // Pesan salin hanya berlaku untuk draf yang sedang tampil; berganti langkah atau jenis berarti pesan lama hilang.
  const kunci = `${step.office}:${aktif}`;
  const [pesanSalin, setPesanSalin] = useState<{ kunci: string; teks: string } | null>(null);
  const pesan = pesanSalin?.kunci === kunci ? pesanSalin.teks : "";
  const setPesan = (teks: string) => setPesanSalin({ kunci, teks });

  const tgl = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  const namaKantor = kantorJenis(kota, step.office)?.nama ?? JENIS_LABEL[step.office];
  const surat = susunSurat(d, pilihan, step, namaKantor, "Jakarta", tgl);
  const sptjm = susunSptjm(d, step, "Jakarta", tgl);

  async function salin() {
    const teks = aktif === "surat" ? teksSurat(surat) : teksSptjm(sptjm);
    try {
      await navigator.clipboard.writeText(teks);
      setPesan("Draf disalin. Tempel di aplikasi pengolah kata untuk dilengkapi.");
    } catch {
      setPesan("Tidak bisa menyalin otomatis. Pilih teks draf lalu salin secara manual.");
    }
  }

  // Cetak hanya draf yang tampil: penanda di <html> mengaktifkan gaya cetak khusus (globals.css).
  function cetak() {
    const html = document.documentElement;
    html.dataset.cetak = "draf";
    const lepas = () => {
      delete html.dataset.cetak;
      window.removeEventListener("afterprint", lepas);
    };
    window.addEventListener("afterprint", lepas);
    window.print();
  }

  return (
    <aside className="lg:sticky lg:top-28 lg:self-start" aria-label="Draf dokumen">
      {adaSptjm && (
        <div role="group" aria-label="Jenis draf" className="mb-4 inline-flex rounded-full border border-line bg-panel p-1" data-no-print>
          {(
            [
              ["surat", "Surat permohonan"],
              ["sptjm", "SPTJM"],
            ] as const
          ).map(([v, label]) => (
            <button
              key={v}
              type="button"
              aria-pressed={aktif === v}
              onClick={() => setJenis(v)}
              className={`h-11 rounded-full px-4 text-[14px] font-medium transition-colors ${aktif === v ? "bg-brand-strong text-bg" : "text-muted hover:text-text"}`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      <article
        data-cetak-isi
        className="kertas-surat rounded-[6px] bg-paper p-7 text-[15px] leading-[1.65] text-paper-ink shadow-card sm:p-9 print:p-0 print:shadow-none"
      >
        {aktif === "surat" ? (
          <>
            <p>
              <span className="font-bold">Hal:</span> {surat.hal}
            </p>
            <div className="mt-5">
              <p>Kepada Yth.</p>
              <p>Kepala {surat.kepada}</p>
              <p>di tempat</p>
            </div>
            <p className="mt-5">Dengan hormat, saya yang bertanda tangan di bawah ini:</p>
            <Identitas baris={surat.identitas} />
            <p className="mt-4 text-justify">{surat.isi}</p>
            <p className="mt-4">Lampiran:</p>
            <ol className="mt-1 list-decimal space-y-0.5 pl-6">
              {surat.lampiran.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ol>
            <p className="mt-4 text-justify">Demikian permohonan ini saya sampaikan. Atas perhatiannya saya ucapkan terima kasih.</p>
            <div className="mt-8 ml-auto w-[15.5em] text-left">
              <p>{surat.penanda}</p>
              <p>Hormat saya,</p>
              <p className="mt-14 font-bold">( {surat.identitas[0]?.nilai} )</p>
            </div>
          </>
        ) : (
          <>
            <p className="border-b border-paper-ink/80 pb-2 text-center font-bold tracking-[0.02em] uppercase">{sptjm.judul}</p>
            <p className="mt-5">Yang bertanda tangan di bawah ini:</p>
            <Identitas baris={sptjm.identitas} />
            <p className="mt-4">Dengan ini menyatakan dengan sebenarnya bahwa:</p>
            <ol className="mt-1 list-decimal space-y-1 pl-6 text-justify">
              {sptjm.pernyataan.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ol>
            <p className="mt-4 text-justify">Demikian pernyataan ini saya buat dengan sadar dan tanpa paksaan dari pihak mana pun.</p>
            <div className="mt-8 ml-auto w-[15.5em] text-left">
              <p>{sptjm.penanda}</p>
              <p>Yang membuat pernyataan,</p>
              <p className="my-3 inline-block border border-dashed border-paper-ink/40 px-2.5 py-2 text-[11px] italic">meterai Rp10.000</p>
              <p className="mt-2 font-bold">( {sptjm.identitas[0]?.nilai} )</p>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-8">
              <p>
                Saksi 1
                <GarisTtd />
              </p>
              <p>
                Saksi 2
                <GarisTtd />
              </p>
            </div>
          </>
        )}
      </article>

      <p className="mt-3 text-[13px] leading-[1.5] text-muted" data-no-print>
        {aktif === "surat"
          ? "Lengkapi NIK dan alamat dengan tangan. Cocokkan dengan formulir di kantor tujuan."
          : "SPTJM dipakai bila dokumen pendukung kurang. Bentuk akhirnya mengikuti formulir loket Dukcapil."}
      </p>

      <div className="mt-4 flex flex-wrap gap-3" data-no-print>
        <button
          type="button"
          onClick={salin}
          className="inline-flex h-11 items-center rounded-full border border-line bg-panel px-5 text-[15px] font-medium hover:border-steel"
        >
          Salin draf
        </button>
        <button
          type="button"
          onClick={cetak}
          className="inline-flex h-11 items-center rounded-full border border-line bg-panel px-5 text-[15px] font-medium hover:border-steel"
        >
          Cetak draf
        </button>
      </div>
      <p className="mt-2 min-h-[1.5em] text-[14px] text-muted" aria-live="polite" data-no-print>
        {pesan}
      </p>
    </aside>
  );
}

function Identitas({ baris }: { baris: BarisIdentitas[] }) {
  return (
    <div className="mt-3 space-y-0.5 pl-4">
      {baris.map((b) => (
        <p key={b.label} className="grid grid-cols-[minmax(0,9.5em)_0.8em_1fr]">
          <span>{b.label}</span>
          <span aria-hidden="true">:</span>
          <span>{b.nilai}</span>
        </p>
      ))}
    </div>
  );
}

/** Garis tanda tangan "( ....... )" yang lebarnya mengikuti kolom, jadi kurung tutup tidak pernah turun sendirian ke baris baru. */
function GarisTtd() {
  return (
    <span className="mt-8 flex items-end gap-1" aria-hidden="true">
      <span>(</span>
      <span className="mb-[0.3em] min-w-6 flex-1 border-b border-dotted border-paper-ink/60" />
      <span>)</span>
    </span>
  );
}
