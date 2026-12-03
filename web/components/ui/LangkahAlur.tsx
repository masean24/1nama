"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FLOW, flowIndex } from "./nav";

/**
 * Penunjuk langkah alur Cek Nama (Dokumen → Diagnosis → Rute & Peta → Berkas & Surat).
 * Tampil di bawah header hanya di halaman alur, sehingga isi header sendiri tidak pernah berubah.
 */
export function LangkahAlur() {
  const pathname = usePathname();
  const step = flowIndex(pathname);
  if (step < 0) return null;

  return (
    <div className="border-b border-line bg-panel" data-no-print>
      <nav aria-label="Langkah Cek Nama" className="page-gutter page-max">
        {/* Ponsel: ringkas, satu baris dan bilah kemajuan. */}
        <p className="flex items-center justify-between py-2.5 text-[14px] md:hidden">
          <span className="text-muted">
            Langkah {step + 1} dari {FLOW.length}
          </span>
          <span className="font-medium">{FLOW[step]!.label}</span>
        </p>
        <ol className="hidden items-center gap-1 py-2 text-[14px] md:flex">
          {FLOW.map((s, i) => {
            const active = i === step;
            return (
              <li key={s.href} className="flex items-center gap-1">
                {i > 0 && (
                  <span aria-hidden="true" className="px-0.5 text-muted">
                    ›
                  </span>
                )}
                <Link
                  href={s.href}
                  transitionTypes={i > step ? ["nav-forward"] : ["nav-back"]}
                  aria-current={active ? "step" : undefined}
                  className={`relative flex items-center gap-2 rounded-full px-3 py-1.5 ${active ? "font-medium text-text" : "text-muted hover:text-text"}`}
                >
                  {active && <motion.span layoutId="langkah-aktif" className="absolute inset-0 rounded-full bg-panel-2" aria-hidden="true" />}
                  <span
                    aria-hidden="true"
                    className={`relative grid size-5 place-items-center rounded-full text-[11px] font-semibold ${
                      i < step ? "bg-ok text-bg" : active ? "bg-accent text-on-accent" : "bg-brand-soft text-muted"
                    }`}
                  >
                    {i < step ? "✓" : i + 1}
                  </span>
                  <span className="relative">{s.label}</span>
                </Link>
              </li>
            );
          })}
        </ol>
      </nav>
      <div className="h-1 bg-panel-2 md:hidden" aria-hidden="true">
        <motion.div className="h-full origin-left bg-accent" initial={false} animate={{ scaleX: (step + 1) / FLOW.length }} />
      </div>
    </div>
  );
}
