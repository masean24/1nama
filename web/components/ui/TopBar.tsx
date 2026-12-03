"use client";

import { ButtonLink } from "./Button";
import { Logo } from "./Logo";
import { NavUtama } from "./NavUtama";
import { ThemeToggle } from "./ThemeToggle";
import { TombolKembali } from "./TombolKembali";

/*
 * Header untuk semua halaman selain Beranda. Isinya sama di setiap halaman: tombol Kembali, logo,
 * menu utama (sama dengan Beranda), sakelar tema, dan "Periksa nama". Langkah alur Cek Nama tampil
 * di bawah header lewat LangkahAlur, bukan menggantikan menu.
 * Tinggi tetap 64 px (ponsel) dan 72 px (desktop); Peta Transparansi menghitung tinggi layarnya dari angka ini.
 */
export function TopBar() {
  return (
    <header
      className="sticky top-0 z-40 border-b border-line bg-panel/90 backdrop-blur-md"
      style={{ viewTransitionName: "site-header" }}
      data-no-print
    >
      <div className="page-gutter flex h-16 items-center justify-between gap-3 md:h-[72px] md:gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <TombolKembali />
          <Logo />
        </div>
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
