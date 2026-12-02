"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { scrollToTarget } from "@/components/motion/SmoothScroll";
import { ButtonLink } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const LINKS = [
  { href: "#beranda", label: "Beranda", anchor: true },
  { href: "#cara-kerja", label: "Cara kerja", anchor: true },
  { href: "/peta", label: "Peta Transparansi" },
  { href: "/lapor", label: "Lapor" },
  { href: "/tentang", label: "Tentang" },
];

/*
 * Header Beranda. Kurung siku "[ ]" menandai bagian yang sedang dibaca dan meluncur (layoutId)
 * saat pembaca menggulir dari hero ke "Cara kerja". Saat digulir, header mendapat latar agar teks tetap terbaca.
 */
export function SiteHeader() {
  const [aktif, setAktif] = useState("#beranda");
  const [tergulir, setTergulir] = useState(false);

  useEffect(() => {
    const cara = document.getElementById("cara-kerja");
    const onScroll = () => {
      setTergulir(window.scrollY > 8);
      setAktif(cara && cara.getBoundingClientRect().top < window.innerHeight * 0.5 ? "#cara-kerja" : "#beranda");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      style={{ viewTransitionName: "site-header" }}
      className={`sticky top-0 z-40 transition-[background-color,box-shadow] duration-300 ${
        tergulir ? "bg-bg/85 shadow-[0_1px_0_var(--c-line)] backdrop-blur-md" : "bg-transparent"
      }`}
      data-no-print
    >
      <div className="page-gutter hero-in flex h-16 items-center justify-between gap-4 md:h-[76px]">
        <Logo />
        <nav aria-label="Utama" className="hidden lg:block">
          <ul className="flex items-center gap-1 text-[15px]">
            {LINKS.map((l) => {
              const on = l.href === aktif;
              const cls = `relative inline-flex px-4 py-1.5 ${on ? "text-text" : "text-muted hover:text-text"}`;
              const inner = (
                <>
                  {on && (
                    <motion.span layoutId="beranda-aktif" aria-hidden="true" className="absolute inset-0 flex items-center justify-between">
                      <span>[</span>
                      <span>]</span>
                    </motion.span>
                  )}
                  <span className="relative">{l.label}</span>
                </>
              );
              return (
                <li key={l.href}>
                  {l.anchor ? (
                    <a
                      href={l.href}
                      aria-current={on ? "location" : undefined}
                      className={cls}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToTarget(l.href === "#beranda" ? 0 : l.href);
                      }}
                    >
                      {inner}
                    </a>
                  ) : (
                    <Link href={l.href} className={cls}>
                      {inner}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <ButtonLink href="/cek" variant="brand" size="sm" className="hidden sm:inline-flex">
            Periksa nama
          </ButtonLink>
        </div>
      </div>
    </header>
  );
}
