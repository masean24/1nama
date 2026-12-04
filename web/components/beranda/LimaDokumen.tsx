import Image from "next/image";
import { BarisHuruf, labelSelisih } from "@/components/nama/BarisHuruf";
import { align, tidy } from "@/lib/rules";
import { LinkContoh } from "./LinkContoh";
import { SegLine } from "./SegLine";

const ACUAN = tidy("Nur Hidayah");
const BARIS = [
  { ikon: "/img/meja/dok-akta.svg", label: "Akta dan KK (acuan)", nama: ACUAN, catatan: null },
  { ikon: "/img/meja/dok-ktp.svg", label: "KTP-el", nama: tidy("Nurhidayah"), catatan: "Spasi hilang" },
  { ikon: "/img/meja/dok-ijazah.svg", label: "Ijazah SMA", nama: tidy("Nur Hidayat"), catatan: "Satu huruf beda" },
];

/*
 * "Lima dokumen. Satu nama yang sama." + Meja Huruf (Figma 76:136, seksi kedua).
 * Kartu komparator bernama view-transition "komparator": saat pembaca membuka contoh diagnosis,
 * kartu ini bermorf menjadi komparator di /cek/diagnosis.
 */
export function LimaDokumen() {
  return (
    <section id="cara-kerja" aria-labelledby="h-lima" className="relative py-24 md:py-32" data-seg>
      <SegLine />
      <div className="page-gutter page-max">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_auto]">
          <div>
            <h2 id="h-lima" className="text-section" data-reveal>
              Lima dokumen.
              <br />
              Satu nama yang sama.
            </h2>
            <p className="mt-6 max-w-[470px] text-[17px] leading-[1.65] text-muted md:text-[19px]" data-reveal>
              Huruf yang tidak sama dengan Akta dan KK langsung menyala, lengkap dengan kantor tujuannya.
            </p>
          </div>
          <div className="relative w-full max-w-[470px] justify-self-end" data-float>
            <Image
              src="/img/lima/tumpukan-terang.png"
              alt=""
              width={492}
              height={270}
              className="h-auto w-full [[data-tema=gelap]_&]:hidden"
              sizes="(min-width: 1024px) 470px, 90vw"
            />
            <Image
              src="/img/lima/tumpukan-gelap.png"
              alt=""
              width={492}
              height={270}
              className="hidden h-auto w-full [[data-tema=gelap]_&]:block"
              sizes="(min-width: 1024px) 470px, 90vw"
            />
          </div>
        </div>

        <figure
          className="mt-16 overflow-hidden rounded-card border border-line bg-panel"
          style={{ viewTransitionName: "komparator" }}
          aria-labelledby="meja-cap"
          data-meja
        >
          <figcaption id="meja-cap" className="sr-only">
            Contoh Meja Huruf: nama Nur Hidayah di Akta dan KK sebagai acuan, dibandingkan dengan KTP-el dan Ijazah.
          </figcaption>
          <ul className="divide-y divide-transparent px-4 py-6 md:px-8 md:py-10">
            {BARIS.map((b) => {
              const cells = align(b.nama, ACUAN);
              return (
                <li
                  key={b.label}
                  className="grid grid-cols-[1fr] items-center gap-3 py-3 md:grid-cols-[160px_1fr_auto] md:gap-4 lg:grid-cols-[200px_1fr_140px] lg:gap-6 md:py-4"
                  aria-label={`${b.label}: ${b.nama}. ${b.catatan ? `${b.catatan}, ${labelSelisih(cells)}.` : "Acuan."}`}
                  data-meja-row
                >
                  <span className="flex items-center gap-3 text-[14px] text-muted md:text-[15px]" aria-hidden="true">
                    <span className="relative">
                      <Image src={b.ikon} alt="" width={36} height={32} unoptimized className="h-8 w-auto" />
                      {b.catatan && <span className="absolute -right-1 -top-1 size-2.5 rounded-full bg-bad" />}
                    </span>
                    {b.label}
                  </span>
                  <span className="min-w-0">
                    <BarisHuruf cells={cells} />
                  </span>
                  <span className="text-[14px] font-medium text-accent-text md:text-right" aria-hidden="true">
                    {b.catatan}
                  </span>
                </li>
              );
            })}
          </ul>
          <div className="flex flex-wrap items-center justify-between gap-3 bg-panel-2 px-4 py-4 text-[15px] md:px-8">
            <p className="flex items-center gap-3">
              <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 text-ok" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="m3.5 8.4 2.8 2.8 6.2-6.4" />
              </svg>
              2 dokumen perlu dibetulkan, tanpa sidang, gratis.
            </p>
            <LinkContoh contoh="a" className="font-medium text-accent-text underline-offset-4 hover:underline">
              Lihat diagnosis lengkap <span aria-hidden="true">→</span>
            </LinkContoh>
          </div>
        </figure>
      </div>
    </section>
  );
}
