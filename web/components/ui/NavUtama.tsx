"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV } from "./nav";

const GESER = { type: "spring", stiffness: 520, damping: 42, mass: 0.9 } as const;

/**
 * Menu utama desktop, sama persis di Beranda dan di semua halaman alat.
 * Penanda kurung siku "[ ]" meluncur ke menu aktif. Di 768–1279 px label dipendekkan agar menu tetap muat di tengah header.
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
                  <>
                    {/* Dua kurung bergerak sendiri-sendiri dan hanya bergeser (layout="position"): satu wadah selebar menu
                        akan dianimasikan dengan scaleX sehingga glif kurung ikut melar saat lebar menu berbeda. */}
                    <motion.span layoutId="nav-kurung-kiri" layout="position" transition={GESER} aria-hidden="true" className="absolute inset-y-0 left-0 flex items-center">
                      [
                    </motion.span>
                    <motion.span layoutId="nav-kurung-kanan" layout="position" transition={GESER} aria-hidden="true" className="absolute inset-y-0 right-0 flex items-center">
                      ]
                    </motion.span>
                  </>
                )}
                <span className="relative xl:hidden">{n.pendek}</span>
                <span className="relative hidden xl:inline">{n.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
