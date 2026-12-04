"use client";

import { useId, useState } from "react";
import { LETAK_NAMA } from "@/lib/data/letak-nama";
import type { DocId } from "@/lib/rules";

/**
 * Tombol "Di mana letak nama?" dan panel bagan dokumen (PRD F2.9).
 * Bagan hanya hiasan (aria-hidden); informasinya ada di keterangan teks di bawahnya.
 */
export function LetakNama({ id, label }: { id: DocId; label: string }) {
  const [buka, setBuka] = useState(false);
  const panelId = useId();
  const l = LETAK_NAMA[id];
  const kartu = l.bentuk === "kartu";

  return (
    <div className="mt-2">
      <button
        type="button"
        aria-expanded={buka}
        aria-controls={panelId}
        onClick={() => setBuka((b) => !b)}
        className="inline-flex min-h-11 items-center gap-1.5 text-[14px] font-medium text-accent-text underline decoration-1 underline-offset-4"
      >
        Di mana letak nama di {label}?
        <span aria-hidden className={`inline-block transition-transform motion-reduce:transition-none ${buka ? "rotate-180" : ""}`}>
          ▾
        </span>
      </button>

      <div id={panelId} hidden={!buka} className="mt-2 rounded-[12px] border border-line bg-panel-2 p-4">
        <div aria-hidden className={`mx-auto rounded-[8px] border border-line bg-paper p-3 text-paper-ink shadow-sm ${kartu ? "max-w-[300px]" : "max-w-[260px]"}`}>
          <p className="mb-2.5 text-center text-[10px] font-semibold tracking-[0.08em]">{l.judul}</p>
          <div className={kartu ? "grid grid-cols-[1fr_52px] gap-3" : ""}>
            <ul className="space-y-1.5">
              {l.baris.map((b, i) => (
                <li
                  key={i}
                  className={`flex h-6 items-center gap-2 rounded-[4px] px-1.5 text-[10px] ${
                    b.nama ? "bg-accent font-semibold text-on-accent ring-2 ring-accent ring-offset-1 ring-offset-paper" : ""
                  } ${l.bentuk === "tabel" && i > 0 ? "border border-current/20" : ""}`}
                >
                  {b.label ? <span className="truncate">{b.label}</span> : null}
                  <span className={`h-1.5 flex-1 rounded-full ${b.nama ? "bg-on-accent/60" : "bg-current/15"}`} />
                </li>
              ))}
            </ul>
            {kartu && <div className="rounded-[4px] bg-current/10" />}
          </div>
        </div>
        <p className="mt-3 text-[14px] leading-[1.5]">{l.keterangan}</p>
        <p className="mt-1 text-[12px] text-muted">Bagan disederhanakan. Tata letak bisa beda menurut tahun terbit.</p>
      </div>
    </div>
  );
}
