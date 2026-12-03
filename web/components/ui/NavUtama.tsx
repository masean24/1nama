"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV } from "./nav";

/**
 * Menu utama desktop, sama persis di Beranda dan di semua halaman alat.
 * Penanda kurung siku "[ ]" meluncur ke menu aktif. Di 768–1023 px label dipendekkan agar muat.
 */
export function NavUtama() {
  const pathname = usePathname();
  return (
    <nav aria-label="Utama" className="hidden md:block">
      <ul className="flex items-center text-[15px] lg:gap-1">
        {NAV.map((n) => {
          const on = n.aktif(pathname);
          return (
            <li key={n.href}>
              <Link
                href={n.href}
                aria-current={on ? "page" : undefined}
                className={`relative inline-flex px-2.5 py-1.5 whitespace-nowrap lg:px-3 ${on ? "font-medium text-text" : "text-muted hover:text-text"}`}
              >
                {on && (
                  <motion.span layoutId="nav-utama-aktif" aria-hidden="true" className="absolute inset-0 flex items-center justify-between">
                    <span>[</span>
                    <span>]</span>
                  </motion.span>
                )}
                <span className="relative lg:hidden">{n.pendek}</span>
                <span className="relative hidden lg:inline">{n.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
