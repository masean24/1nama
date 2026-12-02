import type { ReactNode } from "react";

/*
 * Judul layar alat. Semua judul memakai nama view-transition "judul-layar", jadi saat pindah
 * langkah judul lama bermorf ke posisi dan ukuran judul baru alih-alih hilang lalu muncul.
 */
export function PageHeading({ children, sub, className = "" }: { children: ReactNode; sub?: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <h1
        style={{ viewTransitionName: "judul-layar" }}
        className="w-fit text-[26px] font-medium leading-[1.2] tracking-[-0.02em] md:text-[34px]"
      >
        {children}
      </h1>
      {sub && <p className="mt-3 max-w-[520px] text-[16px] leading-[1.6] text-muted">{sub}</p>}
    </div>
  );
}
