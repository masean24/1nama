import { ViewTransition, type ReactNode } from "react";

/*
 * Bungkus isi setiap page.tsx (bukan layout) agar perpindahan rute punya arah yang jelas:
 *   nav-forward / nav-back  — maju atau mundur di alur /cek (geser horizontal)
 *   lainnya                 — pindah bagian situs (halaman lama tenggelam, baru naik)
 * Elemen bernama (judul, komparator, langkah aktif) tetap bermorf di atas animasi ini.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition
      enter={{ "nav-forward": "nav-forward", "nav-back": "nav-back", default: "page-in" }}
      exit={{ "nav-forward": "nav-forward", "nav-back": "nav-back", default: "page-out" }}
      default="none"
    >
      {children}
    </ViewTransition>
  );
}
