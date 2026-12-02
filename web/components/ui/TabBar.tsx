"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/*
 * Tab Bar ponsel (Figma Components · Tab Bar; plan/02 §3: /cek/rute, /progres, /peta).
 * Juga tampil di /cek/berkas dan /tentang (frame Figma 09 Mobile), karena TopBar ponsel tidak punya menu.
 * Hanya di bawah 768 px. Peta yang setinggi layar mengurangi tinggi bar sendiri (PetaTransparansi).
 */

const RUTE_TAMPIL = [
  "/cek/rute",
  "/cek/berkas",
  "/peta",
  "/progres",
  "/tentang",
];

const TAB: {
  href: string;
  label: string;
  aktif: (p: string) => boolean;
  ikon: ReactNode;
}[] = [
  {
    href: "/cek",
    label: "Cek Nama",
    aktif: (p) => p.startsWith("/cek"),
    ikon: (
      <>
        <rect x="4" y="3" width="14" height="16" rx="2" />
        <path d="M8 8h6M8 11.5h6M8 15h4" />
      </>
    ),
  },
  {
    href: "/peta",
    label: "Peta",
    aktif: (p) => p.startsWith("/peta"),
    ikon: (
      <>
        <path d="M11 20s-6.5-5.6-6.5-10.5a6.5 6.5 0 1113 0C17.5 14.4 11 20 11 20z" />
        <circle cx="11" cy="9.5" r="2.3" />
      </>
    ),
  },
  {
    href: "/progres",
    label: "Progres",
    aktif: (p) => p.startsWith("/progres"),
    ikon: <path d="M4 19h14M7 16V9M11 16V5M15 16v-5" />,
  },
];

export function TabBar() {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  if (!RUTE_TAMPIL.some((r) => pathname === r || pathname.startsWith(`${r}/`)))
    return null;

  return (
    <>
      {/* Pengganjal setinggi bar agar isi terakhir halaman tidak tertutup. */}
      <div
        aria-hidden="true"
        className="h-[calc(64px+env(safe-area-inset-bottom))] md:hidden"
        data-no-print
      />
      <nav
        aria-label="Menu utama"
        data-tabbar
        data-no-print
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-panel/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
      >
        <ul className="grid grid-cols-3">
          {TAB.map((t) => {
            const on = t.aktif(pathname);
            return (
              <li key={t.href}>
                <Link
                  href={t.href}
                  aria-current={on ? "page" : undefined}
                  className={`relative flex h-16 flex-col items-center justify-center gap-1 text-[12px] transition-colors ${
                    on ? "font-medium text-text" : "text-muted hover:text-text"
                  }`}
                >
                  {on && (
                    <motion.span
                      layoutId="tabbar-aktif"
                      className="absolute top-0 h-[3px] w-10 rounded-b-full bg-accent"
                      transition={
                        reduce
                          ? { duration: 0 }
                          : { type: "spring", visualDuration: 0.3, bounce: 0.2 }
                      }
                      aria-hidden="true"
                    />
                  )}
                  <svg
                    viewBox="0 0 22 22"
                    className="size-[22px]"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={on ? 2 : 1.6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    {t.ikon}
                  </svg>
                  {t.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
