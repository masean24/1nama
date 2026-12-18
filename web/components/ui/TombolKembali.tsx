"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { halamanInduk } from "./nav";

/**
 * Tombol Kembali di header semua halaman selain Beranda.
 * Bila warga sampai ke halaman ini dari halaman lain di Satu Nama, tombol meniru tombol kembali browser.
 * Bila halaman dibuka langsung (tautan, muat ulang), tombol membuka halaman induknya, misalnya Diagnosis → Dokumen,
 * agar warga tidak terlempar keluar situs.
 */
export function TombolKembali() {
  const pathname = usePathname();
  const router = useRouter();
  // Jejak halaman yang dikunjungi selama header ini hidup; kembali ke halaman sebelumnya dianggap mundur satu.
  const jejak = useRef<string[]>([]);

  useEffect(() => {
    const j = jejak.current;
    if (j.at(-1) === pathname) return;
    if (j.at(-2) === pathname) j.pop();
    else j.push(pathname);
  }, [pathname]);

  function kembali() {
    if (jejak.current.length > 1) router.back();
    else router.push(halamanInduk(pathname), { transitionTypes: ["nav-back"] });
  }

  return (
    <button
      type="button"
      onClick={kembali}
      className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full border border-line bg-panel pr-3 pl-2.5 text-[14px] font-medium text-text transition-colors hover:bg-panel-2 max-2xl:w-11 max-2xl:justify-center max-2xl:p-0"
    >
      <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12.5 4.5 7 10l5.5 5.5" />
      </svg>
      <span className="max-2xl:sr-only">Kembali</span>
    </button>
  );
}
