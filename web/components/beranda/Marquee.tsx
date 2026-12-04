const DOK = ["Akta Kelahiran", "Kartu Keluarga", "KTP-el", "Ijazah", "BPJS Kesehatan"];

/** Pita "Membandingkan …". Berjalan terus, berhenti saat diarahkan atau difokus, diam bila gerak dikurangi. */
export function Marquee() {
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center gap-10 pr-10 md:gap-12 md:pr-12" aria-hidden={hidden || undefined}>
      {DOK.map((d) => (
        <li key={d} className="whitespace-nowrap text-[clamp(19px,2vw,25px)] tracking-[-0.02em]">
          {d}
        </li>
      ))}
    </ul>
  );
  return (
    <section aria-label="Dokumen yang dibandingkan" className="marquee relative z-10 border-y border-line bg-panel">
      <div className="page-gutter flex h-16 items-center gap-6 overflow-hidden md:h-[72px] md:gap-8">
        <p className="shrink-0 text-[14px] text-muted">Membandingkan</p>
        <div className="flex min-w-0 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_6%,black_94%,transparent)]">
          <div className="marquee-track flex w-max">
            {row(false)}
            {row(true)}
          </div>
        </div>
      </div>
    </section>
  );
}
