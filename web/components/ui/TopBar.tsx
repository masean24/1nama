"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ButtonLink } from "./Button";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

export const FLOW = [
  { href: "/cek", label: "Dokumen" },
  { href: "/cek/diagnosis", label: "Diagnosis" },
  { href: "/cek/rute", label: "Rute & Peta" },
  { href: "/cek/berkas", label: "Berkas & Surat" },
] as const;

const NAV = [
  { href: "/cek", label: "Cek Nama" },
  { href: "/peta", label: "Peta Transparansi" },
  { href: "/progres", label: "Progres Saya" },
  { href: "/tentang", label: "Tentang & Sumber" },
] as const;

export function flowIndex(pathname: string) {
  return FLOW.findIndex((s) => s.href === pathname);
}

/** Arah transisi dari halaman sekarang ke tujuan di alur: maju bila langkahnya lebih besar. */
export function flowDirection(from: string, to: string): "nav-forward" | "nav-back" | undefined {
  const a = flowIndex(from);
  const b = flowIndex(to);
  if (a === -1 || b === -1 || a === b) return undefined;
  return b > a ? "nav-forward" : "nav-back";
}

/*
 * TopBar untuk semua rute selain Beranda.
 * - view "flow" di /cek/diagnosis, /cek/rute, /cek/berkas: stepper; penanda langkah aktif meluncur antar-langkah.
 * - view "nav" di rute lain: menu utama; penanda kurung siku meluncur ke menu aktif.
 * TopBar hidup di layout (alat), jadi tidak dipasang ulang antarhalaman dan penanda bisa beranimasi.
 */
export function TopBar() {
  const pathname = usePathname();
  const step = flowIndex(pathname);
  const flow = step > 0;

  return (
    <header
      className="sticky top-0 z-40 border-b border-line bg-panel/90 backdrop-blur-md"
      style={{ viewTransitionName: "site-header" }}
      data-no-print
    >
      <div className="page-gutter flex h-16 items-center justify-between gap-4 md:h-[72px]">
        <Logo tone="brand" />

        {flow ? (
          <nav aria-label="Langkah" className="hidden md:block">
            <ol className="flex items-center gap-1 text-[15px]">
              {FLOW.map((s, i) => {
                const active = i === step;
                return (
                  <li key={s.href} className="flex items-center gap-1">
                    {i > 0 && (
                      <span aria-hidden="true" className="text-muted">
                        ›
                      </span>
                    )}
                    <Link
                      href={s.href}
                      transitionTypes={i > step ? ["nav-forward"] : ["nav-back"]}
                      aria-current={active ? "step" : undefined}
                      className={`relative rounded-full px-2.5 py-1.5 ${active ? "text-text" : "text-muted hover:text-text"}`}
                    >
                      {active && (
                        <motion.span layoutId="topbar-active" className="absolute inset-0 rounded-full bg-panel-2" aria-hidden="true" />
                      )}
                      <span className="relative">{s.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </nav>
        ) : (
          <nav aria-label="Utama" className="hidden md:block">
            <ul className="flex items-center gap-2 text-[15px]">
              {NAV.map((n) => {
                const active = n.href === "/cek" ? pathname.startsWith("/cek") : pathname === n.href;
                return (
                  <li key={n.href}>
                    <Link
                      href={n.href}
                      aria-current={active ? "page" : undefined}
                      className={`relative inline-flex px-3 py-1.5 ${active ? "text-text" : "text-muted hover:text-text"}`}
                    >
                      {active && (
                        <motion.span layoutId="topbar-active" aria-hidden="true" className="absolute inset-0 flex items-center justify-between">
                          <span>[</span>
                          <span>]</span>
                        </motion.span>
                      )}
                      <span className="relative">{n.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}

        <div className="flex items-center gap-2 md:gap-3">
          {step >= 0 && (
            <span className="rounded-full bg-panel-2 px-2.5 py-1 font-mono text-[13px] md:hidden" aria-label={`Langkah ${step + 1} dari 4`}>
              {step + 1}/4
            </span>
          )}
          <ThemeToggle compact />
          {flow ? (
            <ButtonLink href="/cek" transitionTypes={["nav-back"]} variant="secondary" size="sm" className="hidden md:inline-flex">
              Ubah nama
            </ButtonLink>
          ) : (
            <ButtonLink href="/cek" variant="brand" size="sm" className="hidden md:inline-flex">
              Periksa nama
            </ButtonLink>
          )}
        </div>
      </div>

      {step >= 0 && (
        <div className="h-1 bg-panel-2 md:hidden" aria-hidden="true">
          <motion.div className="h-full origin-left bg-accent" initial={false} animate={{ scaleX: (step + 1) / 4 }} />
        </div>
      )}
    </header>
  );
}
