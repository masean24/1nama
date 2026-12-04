import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { SegLine } from "./SegLine";

const RINCIAN = [
  { ikon: "/img/fee/dok-ktp.svg", label: "Perubahan data KTP-el" },
  { ikon: "/img/fee/dok-ktp.svg", label: "Cetak ulang KTP-el" },
  { ikon: "/img/fee/dok-kk.svg", label: "Kartu Keluarga baru" },
  { ikon: "/img/fee/dok-akta.svg", label: "Pembetulan Akta Kelahiran" },
];

/*
 * Pita tarif (Figma 76:136, seksi ketiga). Saat masuk layar:
 * latar kuning melebar dari kartu menjadi penuh, odometer berputar Rp 9 -> Rp 0,
 * struk keluar dari printer baris demi baris, lalu stempel "Tidak dipungut biaya" jatuh.
 * Tanpa JavaScript atau dengan gerak dikurangi, semuanya langsung di keadaan akhir.
 */
export function FeeBand() {
  return (
    <section id="biaya" aria-labelledby="h-biaya" className="relative scroll-mt-16 overflow-x-clip text-on-band md:scroll-mt-[72px]" data-seg data-band>
      <div aria-hidden="true" className="absolute inset-0 bg-band" data-band-bg />
      <SegLine tone="band" />
      <div className="page-gutter page-max relative py-10 md:py-12">
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px] lg:gap-12">
          <div>
            <p className="flex items-start leading-none" aria-hidden="true">
              <span className="mt-[0.1em] text-[clamp(34px,4vw,54px)] tracking-[-0.04em]">Rp</span>
              <span className="ml-3 inline-block h-[1em] overflow-hidden text-[clamp(84px,9.5vw,124px)] tracking-[-0.05em]">
                <span className="flex flex-col" style={{ transform: "translateY(-90%)" }} data-odometer>
                  {[9, 8, 7, 6, 5, 4, 3, 2, 1, 0].map((d) => (
                    <span key={d} className="h-[1em] leading-none">
                      {d}
                    </span>
                  ))}
                </span>
              </span>
            </p>
            <h2 id="h-biaya" className="mt-4 max-w-[440px] text-[clamp(22px,2.5vw,30px)] leading-[1.2] tracking-[-0.02em]" data-reveal>
              <span className="sr-only">Rp 0, </span>biaya pembetulan nama di <span className="underline decoration-2 underline-offset-[6px]">Dukcapil</span>.
            </h2>
            <p className="mt-3 max-w-[440px] text-[15px] leading-[1.6]" data-reveal>
              Pengurusan dan penerbitan dokumen kependudukan tidak dipungut biaya. Sumber: UU 24/2013 Pasal 79A, Dukcapil Kemendagri.
            </p>
            <div className="mt-5 flex max-w-[460px] gap-3.5 rounded-card border border-on-band/70 bg-band-card p-4" data-reveal>
              <Image src="/img/fee/tangan-koin.svg" alt="" width={56} height={56} unoptimized className="size-11 shrink-0" />
              <div>
                <p className="font-medium">Diminta bayar di loket?</p>
                <p className="mt-1 text-[14px] leading-[1.5]">Jangan bayar. Laporkan tanpa nama, ceritakan kantor dan waktunya.</p>
                <ButtonLink href="/lapor" variant="brand" size="sm" className="mt-2.5">
                  Laporkan pungli <span aria-hidden="true">↗</span>
                </ButtonLink>
              </div>
            </div>
          </div>

          {/* Struk contoh. Tabel asli agar terbaca pembaca layar. */}
          <div className="relative mx-auto w-full max-w-[380px] lg:mx-0 lg:max-w-none" data-receipt>
            <div className="relative z-10 h-8 rounded-[10px] bg-paper-ink" aria-hidden="true">
              <span className="absolute inset-x-6 top-1/2 h-1 -translate-y-1/2 rounded-full bg-paper/15" />
              <span className="absolute right-3 top-3 size-1.5 rounded-full bg-ok" />
            </div>
            <div className="-mt-2 overflow-hidden px-3">
              <div className="relative bg-paper px-5 pb-7 pt-5 font-mono text-[12px] text-paper-ink shadow-card" data-paper>
                <div className="flex justify-between text-[11px] tracking-[0.1em] text-paper-ink/70">
                  <span>RINCIAN BIAYA</span>
                  <span>CONTOH</span>
                </div>
                <p className="mt-3 font-sans text-[15px] font-medium">Pembetulan nama di Dukcapil</p>
                <p className="text-[11.5px] text-paper-ink/70">Berlaku di semua Sudin Dukcapil DKI Jakarta</p>
                <table className="mt-3 w-full border-y border-dashed border-paper-ink/30">
                  <caption className="sr-only">Rincian biaya resmi pembetulan nama di Dukcapil</caption>
                  <thead className="sr-only">
                    <tr>
                      <th scope="col">Layanan</th>
                      <th scope="col">Biaya</th>
                    </tr>
                  </thead>
                  <tbody>
                    {RINCIAN.map((r) => (
                      <tr key={r.label} data-paper-row>
                        <td className="py-2 first:pt-3">
                          <span className="flex items-center gap-3">
                            <Image src={r.ikon} alt="" width={24} height={18} unoptimized className="h-4 w-6 object-contain" />
                            {r.label}
                          </span>
                        </td>
                        <td className="py-2 text-right font-medium first:pt-3">Rp 0</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-4 flex items-end justify-between">
                  <span className="font-medium tracking-[0.08em]">TOTAL</span>
                  <span className="font-sans text-[28px] leading-none">Rp 0</span>
                </p>
                <p className="mt-3 text-[11px] leading-[1.5] text-paper-ink/70">
                  Perubahan nama lewat Pengadilan Negeri punya biaya perkara sendiri, di luar rincian ini.
                </p>
                <div
                  aria-hidden="true"
                  className="mt-3.5 h-5 w-[110px]"
                  style={{ background: "repeating-linear-gradient(90deg, currentColor 0 1.5px, transparent 1.5px 4px, currentColor 4px 5px, transparent 5px 8px)" }}
                />
                <span aria-hidden="true" className="absolute inset-x-0 -bottom-1.5 h-3 bg-[radial-gradient(circle_at_6px_0,transparent_5px,var(--c-paper)_5.5px)] bg-[length:12px_12px]" />
              </div>
            </div>
            <p
              className="absolute -bottom-4 -right-2 grid size-[116px] rotate-[-14deg] place-items-center rounded-full border-[3px] border-ok text-center font-mono text-[10.5px] font-medium uppercase leading-tight tracking-[0.12em] text-ok md:-right-5"
              data-stamp
            >
              <span>
                Tidak
                <span className="block font-sans text-[30px] normal-case tracking-[-0.02em]">Rp 0</span>
                dipungut biaya
              </span>
            </p>
          </div>
        </div>

        <p className="mt-7 text-[13px] md:mt-8">Jumlah di struk adalah contoh, bukan tagihan sungguhan.</p>

        <ul className="mt-3.5 grid gap-3.5 md:grid-cols-2" data-stagger>
          <li className="flex items-center gap-4 rounded-card border border-on-band/70 bg-band-card p-4 md:p-5">
            <Image src="/img/fee/ilustrasi-hp.svg" alt="" width={150} height={104} unoptimized className="hidden w-[96px] sm:block" />
            <p>
              <span className="block text-[40px] leading-none tracking-[-0.04em]">0</span>
              <span className="mt-2 block text-[15px] leading-[1.5]">foto dokumen dikirim ke server. Semua diproses di perangkatmu.</span>
            </p>
          </li>
          <li className="flex items-center gap-4 rounded-card border border-on-band/70 bg-band-card p-4 md:p-5">
            <span className="relative hidden h-[74px] w-[110px] shrink-0 sm:block" aria-hidden="true">
              {[1, 2, 3, 4, 5].map((n, i) => (
                <Image
                  key={n}
                  src={`/img/fee/lima-${n}.svg`}
                  alt=""
                  width={66}
                  height={52}
                  unoptimized
                  className="absolute h-auto w-[48px]"
                  style={{ left: `${i * 13}px`, top: `${(i % 2) * 14 + 6}px`, rotate: `${(i - 2) * 5}deg` }}
                />
              ))}
            </span>
            <p>
              <span className="block text-[40px] leading-none tracking-[-0.04em]">5</span>
              <span className="mt-2 block text-[15px] leading-[1.5]">dokumen dibandingkan huruf per huruf dengan Akta dan KK.</span>
            </p>
          </li>
        </ul>
      </div>
    </section>
  );
}
