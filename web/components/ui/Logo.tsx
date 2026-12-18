import Link from "next/link";

/*
 * Logo "Satu S" (design/logo/satu-s di cabang claude/logo-design-options-969b00): dua belahan huruf S
 * yang berpadu, kuning untuk data warga dan putih/biru tua untuk dokumen resmi. Di dalam lencana gelap
 * (Opsi 2), kuning #f6d46b tetap berkontras tinggi (10,2:1) pada tema terang maupun tema gelap.
 */
const BELAHAN = "M98 4H30A34 34 0 0 0 30 72H70A10 10 0 0 0 70 52H30A14 14 0 0 1 30 24H78Z";

export function TandaLogo({ className = "", diLencana = false }: { className?: string; diLencana?: boolean }) {
  return (
    <svg viewBox="-10 -10 120 120" className={className} aria-hidden="true" focusable="false">
      <g transform="rotate(-18 50 50)">
        <path d={BELAHAN} className="fill-accent" />
        <path d={BELAHAN} transform="rotate(180 50 50)" className={diLencana ? "fill-on-ink-band" : "fill-brand-strong"} />
      </g>
    </svg>
  );
}

/** Logo di header bernama view-transition (anchor) agar tetap diam saat halaman berganti; nama itu hanya boleh ada sekali per halaman. */
/**
 * ringkasTablet: di 768–1023 px hanya tanda logo yang tampil (nama tetap terbaca lewat aria-label), supaya kolom kiri
 * header halaman alat (logo + tombol Kembali) muat di sisi menu yang ada di tengah.
 */
export function Logo({ anchor = true, ringkasTablet = false }: { anchor?: boolean; ringkasTablet?: boolean }) {
  return (
    <Link
      href="/"
      transitionTypes={["nav-back"]}
      className="group inline-flex items-center gap-2.5 rounded-lg font-medium text-text"
      aria-label="Satu Nama, ke beranda"
    >
      <span
        style={anchor ? { viewTransitionName: "logo" } : undefined}
        className="grid size-8 shrink-0 place-items-center rounded-[9px] bg-ink-band p-1 ring-1 ring-ink-band-edge transition-transform duration-300 ease-out-soft group-hover:-rotate-12 [[data-tema=gelap]_&]:bg-panel [[data-tema=gelap]_&]:ring-line"
      >
        <TandaLogo diLencana className="size-full" />
      </span>
      <span className={`text-[17px] font-semibold tracking-[-0.01em] whitespace-nowrap md:text-[19px] ${ringkasTablet ? "md:max-lg:hidden" : ""}`}>Satu Nama</span>
    </Link>
  );
}
