import Link from "next/link";
import { Logo } from "./Logo";
import { ToTop } from "./ToTop";

const LAYANAN = [
  { href: "/cek", label: "Periksa nama" },
  { href: "/peta", label: "Peta Transparansi" },
  { href: "/progres", label: "Pantau progres" },
  { href: "/lapor", label: "Lapor tanpa nama" },
];

const INFORMASI = [
  { href: "/tentang", label: "Tentang & Sumber" },
  { href: "/tentang#privasi", label: "Dasar hukum & privasi" },
  { href: "/tentang#kredit", label: "Kredit data & peta" },
];

export function Footer({ dicekPada = "30 Nov 2026" }: { dicekPada?: string }) {
  return (
    <footer className="relative border-t border-line bg-panel-2" data-no-print>
      <div className="page-gutter page-max pb-24 pt-10 md:pb-10 md:pt-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr] lg:gap-12">
          <div className="max-w-[380px] sm:col-span-2 lg:col-span-1">
            <Logo anchor={false} />
            <p className="mt-3 text-[14px] leading-[1.6] text-muted">
              Panduan samakan nama dokumen untuk warga DKI Jakarta — nama dan foto dokumen diproses lokal di perangkatmu, tanpa akun.
            </p>
          </div>

          <div>
            <p className="text-[14px] font-semibold">Layanan</p>
            <ul className="mt-2.5 space-y-0.5 text-[14px] text-muted md:space-y-1.5">
              {LAYANAN.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="inline-flex min-h-10 items-center py-1 hover:text-text md:min-h-0 md:py-0">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[14px] font-semibold">Informasi</p>
            <ul className="mt-2.5 space-y-0.5 text-[14px] text-muted md:space-y-1.5">
              {INFORMASI.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="inline-flex min-h-10 items-center py-1 hover:text-text md:min-h-0 md:py-0">
                    {l.label}
                  </Link>
                </li>
              ))}
              <li>
                <a
                  href="https://www.lapor.go.id/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-1 py-1 hover:text-text md:min-h-0 md:py-0"
                >
                  SP4N-LAPOR! <span aria-hidden="true">↗</span>
                  <span className="sr-only"> (tab baru)</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5 text-[12.5px] leading-[1.6] text-muted">
          <p>
            © 2026 Satu Nama · Prototipe Techcomfest 2027 (bukan situs resmi pemerintah) · Data dicek {dicekPada}
          </p>
          <ToTop />
        </div>
      </div>
    </footer>
  );
}
