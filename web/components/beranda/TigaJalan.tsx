import Image from "next/image";
import Link from "next/link";
import { SegLine } from "./SegLine";

const JALAN = [
  { no: "01", judul: "Dukcapil", sub: "KTP-el dan KK dibetulkan tanpa sidang", foto: "/img/jalan/foto-dukcapil.png", w: 1264, h: 848, href: "/tentang#dukcapil" },
  { no: "02", judul: "Sekolah", sub: "Surat keterangan kesalahan penulisan ijazah", foto: "/img/jalan/foto-sekolah.png", w: 1024, h: 1280, href: "/tentang#sekolah" },
  { no: "03", judul: "Lapor", sub: "Pungli dan keterlambatan, tanpa nama", foto: "/img/jalan/foto-lapor.png", w: 1280, h: 1024, href: "/lapor" },
];

/*
 * "Tiga jalan, satu tujuan." Foto dari desain teman, berlabel Ilustrasi (keputusan K-08).
 * Saat digulir, kartu naik bergiliran dan foto di dalamnya bergeser pelan (paralaks).
 * Satu seksi satu layar, sama seperti seksi Beranda lainnya.
 */
export function TigaJalan() {
  return (
    <section
      aria-labelledby="h-jalan"
      className="relative flex min-h-[calc(100svh-4rem)] flex-col justify-center py-10 md:min-h-[calc(100svh-72px)] md:py-12"
      data-seg
    >
      <SegLine />
      <div className="page-gutter page-max w-full">
        <h2 id="h-jalan" className="text-section" data-reveal>
          Tiga jalan,
          <br />
          satu tujuan.
        </h2>
        <ul className="mt-7 grid gap-4 md:mt-8 md:grid-cols-3 md:gap-5" data-stagger>
          {JALAN.map((j) => (
            <li key={j.no}>
              <Link
                href={j.href}
                className="group relative block aspect-[4/3] overflow-hidden rounded-card bg-brand-strong text-on-photo md:aspect-[11/10]"
              >
                <Image
                  src={j.foto}
                  alt=""
                  width={j.w}
                  height={j.h}
                  quality={70}
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="absolute inset-0 size-full scale-[1.12] object-cover transition-transform duration-700 ease-out-soft group-hover:scale-[1.16]"
                  data-parallax
                />
                <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-brand-strong/90 via-brand-strong/10 to-transparent [[data-tema=gelap]_&]:from-bg/90 [[data-tema=gelap]_&]:via-bg/10" />
                <span className="absolute left-5 top-5 rounded-md bg-accent px-2 py-0.5 text-[12px] font-medium text-on-accent">{j.no}</span>
                <span className="absolute right-5 top-5 rounded-full bg-brand-strong/50 px-2 py-0.5 text-[11px] text-on-photo backdrop-blur-sm [[data-tema=gelap]_&]:bg-bg/50">
                  Ilustrasi
                </span>
                <span className="absolute inset-x-5 bottom-5">
                  <span className="block text-[24px] leading-tight tracking-[-0.02em] lg:text-[26px]">{j.judul}</span>
                  <span className="mt-1 block text-[14px] text-on-photo-muted">{j.sub}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
