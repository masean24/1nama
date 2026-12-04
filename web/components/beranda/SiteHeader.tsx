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
      {/* Tata letak sama dengan TopBar (grid tiga kolom, logo di kiri) agar logo dan menu tidak bergeser antarhalaman. */}
      <div className="page-gutter grid h-16 grid-cols-[1fr_auto] items-center gap-3 md:h-[72px] md:grid-cols-[1fr_auto_1fr] md:gap-4">
        <div className="flex min-w-0 items-center">
          <Logo />
        </div>
        <NavUtama />
        <div className="flex items-center justify-self-end gap-2 md:gap-3">
          <ThemeToggle compact />
          <ButtonLink href="/cek" variant="brand" size="sm" className="max-xl:hidden">
            Periksa nama
          </ButtonLink>
        </div>
      </div>
    </header>
  );
}
