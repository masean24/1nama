"use client";

import { useEffect, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { NavUtama } from "@/components/ui/NavUtama";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

/*
 * Header Beranda. Menunya sama persis dengan header halaman lain (NavUtama), hanya tanpa tombol Kembali
 * karena Beranda adalah halaman paling atas. Transparan di atas hero; saat digulir mendapat latar agar teks terbaca.
 */
export function SiteHeader() {
  const [tergulir, setTergulir] = useState(false);

  useEffect(() => {
    const onScroll = () => setTergulir(window.scrollY > 8);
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
      <div className="page-gutter hero-in flex h-16 items-center justify-between gap-3 md:h-[72px] md:gap-4">
        <Logo />
        <NavUtama />
        <div className="flex items-center gap-2 md:gap-3">
          <ThemeToggle compact />
          <ButtonLink href="/cek" variant="brand" size="sm" className="max-xl:hidden">
            Periksa nama
          </ButtonLink>
        </div>
      </div>
    </header>
  );
}
