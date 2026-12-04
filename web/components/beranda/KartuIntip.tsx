"use client";

import { useEffect, useId, useRef, type PointerEvent } from "react";

/*
 * Ilustrasi "Lima dokumen": Kartu Keluarga bertuliskan NUR HIDAYAH. Arahkan kursor (atau tekan dan tahan
 * di layar sentuh) untuk mengintip KTP-el di baliknya, yang tertulis NURHIDAYAH. Nama di kedua kartu
 * berada di posisi yang sama, jadi lensa tepat di atas nama langsung memperlihatkan bedanya.
 *
 * Lensa bergaya cair: kepala lensa menyusul kursor dengan sedikit tertinggal, dan jejak titik di belakangnya
 * menyusut lalu hilang. Semua bulatan digambar di <mask> SVG lewat filter "gooey" (blur + ambang alfa),
 * jadi bulatan yang berdekatan menyatu seperti cairan. Mask SVG hanya bisa dipakai elemen SVG, karena itu
 * kedua kartu (HTML) dibungkus <foreignObject> berukuran 600 x 400 dan diskalakan oleh viewBox.
 * Bulatan diperbarui langsung lewat atribut di requestAnimationFrame (tanpa render React per bingkai),
 * dan loop berhenti sendiri saat lensa dan jejaknya habis. Gerak dikurangi: tanpa jejak dan tanpa susulan.
 *
 * Bukan replika dokumen resmi: tanpa lambang instansi, nomor disamarkan titik. Warna lewat token
 * (paper, paper-ink, steel, accent). Isinya dibacakan lewat teks sr-only; visual kartu hanya hiasan.
 */
const VB_W = 600;
const VB_H = 400;
/** Jari-jari kepala lensa dalam satuan viewBox. */
const R = 78;
/** Banyak bulatan jejak (selain kepala). */
const JEJAK = 36;
/** Umur satu titik jejak, milidetik. */
const UMUR = 520;
/** Jarak minimal antartitik jejak, satuan viewBox. */
const RAPAT = 9;

type Titik = { x: number; y: number; t: number };

export function KartuIntip() {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const ids = { goo: `goo${uid}`, tepi: `tepi${uid}`, mask: `mask${uid}`, bola: `bola${uid}` };
  const wadah = useRef<HTMLDivElement>(null);
  const bola = useRef<SVGGElement>(null);
  const s = useRef({
    aktif: false,
    tx: VB_W / 2,
    ty: VB_H / 2,
    hx: VB_W / 2,
    hy: VB_H / 2,
    hr: 0,
    jejak: [] as Titik[],
    raf: 0,
    kurang: false,
  });

  useEffect(() => {
    const st = s.current;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const set = () => {
      st.kurang = mq.matches;
    };
    set();
    mq.addEventListener("change", set);
    return () => {
      mq.removeEventListener("change", set);
      cancelAnimationFrame(st.raf);
    };
  }, []);

  function gambar(now: number) {
    const st = s.current;
    const g = bola.current;
    if (!g) return;
    const k = st.kurang ? 1 : 0.2;
    st.hx += (st.tx - st.hx) * k;
    st.hy += (st.ty - st.hy) * k;
    const target = st.aktif ? R : 0;
    st.hr = st.kurang ? target : st.hr + (target - st.hr) * 0.16;
    st.jejak = st.kurang ? [] : st.jejak.filter((p) => now - p.t < UMUR);

    const c = g.children;
    c[0].setAttribute("cx", st.hx.toFixed(1));
    c[0].setAttribute("cy", st.hy.toFixed(1));
    c[0].setAttribute("r", st.hr.toFixed(1));
    for (let i = 1; i < c.length; i++) {
      const p = st.jejak[st.jejak.length - i];
      if (!p) {
        c[i].setAttribute("r", "0");
        continue;
      }
      const sisa = 1 - (now - p.t) / UMUR;
      c[i].setAttribute("cx", p.x.toFixed(1));
      c[i].setAttribute("cy", p.y.toFixed(1));
      c[i].setAttribute("r", (R * 0.62 * sisa * sisa).toFixed(1));
    }

    const diam = !st.aktif && st.hr < 0.5 && st.jejak.length === 0;
    if (diam) {
      st.hr = 0;
      c[0].setAttribute("r", "0");
      st.raf = 0;
    } else {
      st.raf = requestAnimationFrame(gambar);
    }
  }

  function jalan() {
    const st = s.current;
    if (!st.raf) st.raf = requestAnimationFrame(gambar);
  }

  function geser(e: PointerEvent<HTMLDivElement>) {
    const el = wadah.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const st = s.current;
    st.tx = ((e.clientX - r.left) / r.width) * VB_W;
    st.ty = ((e.clientY - r.top) / r.height) * VB_H;
    if (!st.aktif) {
      st.hx = st.tx;
      st.hy = st.ty;
    }
    const akhir = st.jejak.at(-1);
    if (st.aktif && !st.kurang && (!akhir || Math.hypot(st.tx - akhir.x, st.ty - akhir.y) > RAPAT)) {
      st.jejak.push({ x: st.tx, y: st.ty, t: performance.now() });
      if (st.jejak.length > JEJAK) st.jejak.shift();
    }
    jalan();
  }

  function nyala(e: PointerEvent<HTMLDivElement>) {
    geser(e);
    s.current.aktif = true;
    jalan();
  }

  function padam() {
    s.current.aktif = false;
    jalan();
  }

  return (
    <figure className="@container w-full">
      <div
        ref={wadah}
        className="relative aspect-[3/2] w-full cursor-none overflow-hidden rounded-[2.6cqw] shadow-card select-none [-webkit-touch-callout:none] [touch-action:pan-y]"
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") nyala(e);
        }}
        onPointerLeave={padam}
        onPointerDown={nyala}
        onPointerMove={geser}
        onPointerUp={(e) => {
          if (e.pointerType !== "mouse") padam();
        }}
        onPointerCancel={padam}
        aria-hidden="true"
      >
        <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="absolute inset-0 size-full" focusable="false">
          <defs>
            {/* Bulatan berdekatan menyatu: kabur, lalu alfa dipertajam kembali. */}
            <filter id={ids.goo} x="0" y="0" width={VB_W} height={VB_H} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
              <feGaussianBlur in="SourceGraphic" stdDeviation="11" result="kabur" />
              <feColorMatrix in="kabur" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" />
            </filter>
            {/* Tepi lensa: bentuk cair yang sama, dilebarkan 2 satuan, dikurangi bentuk aslinya. */}
            <filter id={ids.tepi} x="0" y="0" width={VB_W} height={VB_H} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
              <feGaussianBlur in="SourceGraphic" stdDeviation="11" result="kabur" />
              <feColorMatrix in="kabur" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" result="cair" />
              <feMorphology in="cair" operator="dilate" radius="2.5" result="lebar" />
              <feComposite in="lebar" in2="cair" operator="out" result="cincin" />
              <feFlood style={{ floodColor: "var(--c-accent)" }} result="warna" />
              <feComposite in="warna" in2="cincin" operator="in" />
            </filter>
            <g id={ids.bola} ref={bola} fill="white">
              {Array.from({ length: JEJAK + 1 }, (_, i) => (
                <circle key={i} cx={VB_W / 2} cy={VB_H / 2} r="0" />
              ))}
            </g>
            <mask id={ids.mask} maskUnits="userSpaceOnUse" x="0" y="0" width={VB_W} height={VB_H}>
              <use href={`#${ids.bola}`} filter={`url(#${ids.goo})`} />
            </mask>
          </defs>
          <foreignObject x="0" y="0" width={VB_W} height={VB_H}>
            <div className="@container relative h-[400px] w-[600px]">
              <KartuKeluarga />
            </div>
          </foreignObject>
          <g mask={`url(#${ids.mask})`}>
            <foreignObject x="0" y="0" width={VB_W} height={VB_H}>
              <div className="@container relative h-[400px] w-[600px]">
                <KtpEl />
              </div>
            </foreignObject>
          </g>
          <use href={`#${ids.bola}`} filter={`url(#${ids.tepi})`} />
        </svg>
      </div>
      <figcaption className="mt-3 flex items-center justify-center gap-2 text-[13px] text-muted">
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="size-4 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        >
          <circle cx="7" cy="7" r="4.5" />
          <path d="m10.5 10.5 3.5 3.5" />
        </svg>
        <span className="pointer-coarse:hidden">Arahkan kursor ke KK untuk mengintip KTP-el.</span>
        <span className="hidden pointer-coarse:inline">Tekan dan tahan KK untuk mengintip KTP-el.</span>
        <span className="sr-only">Di Kartu Keluarga tertulis Nur Hidayah, sedangkan di KTP-el tertulis Nurhidayah tanpa spasi.</span>
      </figcaption>
    </figure>
  );
}

/* Baris samar pengganti isian lain; lebar dalam persen kartu. */
function Samar({ w, className = "" }: { w: string; className?: string }) {
  return <span className={`block h-[1.6cqw] rounded-full bg-current opacity-15 ${className}`} style={{ width: w }} />;
}

function KartuKeluarga() {
  return (
    <div className="absolute inset-0 overflow-hidden rounded-[2.6cqw] border border-line bg-paper text-paper-ink">
      <div className="px-[5cqw] pt-[4.5cqw] text-center">
        <p className="text-[4.4cqw] leading-none font-semibold tracking-[0.08em]">KARTU KELUARGA</p>
        <p className="mt-[1.4cqw] font-mono text-[2.5cqw] leading-none opacity-75">No. •••• •••• •••• ••••</p>
      </div>
      <div className="mt-[4cqw] grid grid-cols-[1fr_1fr] gap-x-[5cqw] gap-y-[1.6cqw] px-[5cqw]">
        <Samar w="80%" />
        <Samar w="62%" />
        <Samar w="56%" />
        <Samar w="74%" />
      </div>
      {/* Tabel anggota keluarga */}
      <div className="absolute inset-x-[5cqw] top-[40%] text-[2.3cqw]">
        <div className="grid grid-cols-[6%_52%_1fr] border-y border-paper-ink/30 py-[1cqw] font-medium tracking-[0.04em] opacity-70">
          <span>NO</span>
          <span>NAMA LENGKAP</span>
          <span>JENIS KELAMIN</span>
        </div>
        <div className="grid grid-cols-[6%_52%_1fr] items-center border-b border-paper-ink/15 py-[1.6cqw]">
          <span className="text-[2.6cqw]">1</span>
          <span className="font-mono text-[4.6cqw] leading-none font-semibold">NUR HIDAYAH</span>
          <span className="text-[2.6cqw]">PEREMPUAN</span>
        </div>
        {["60%", "48%"].map((w) => (
          <div key={w} className="grid grid-cols-[6%_52%_1fr] items-center border-b border-paper-ink/15 py-[2cqw]">
            <Samar w="40%" />
            <Samar w={w} />
            <Samar w="55%" />
          </div>
        ))}
      </div>
    </div>
  );
}

function KtpEl() {
  return (
    <div className="absolute inset-0 overflow-hidden rounded-[2.6cqw] border border-line bg-steel text-paper-ink">
      <div className="px-[5cqw] pt-[4.5cqw] text-center">
        <p className="text-[4.4cqw] leading-none font-semibold tracking-[0.08em]">KTP-el</p>
        <p className="mt-[1.4cqw] text-[2.5cqw] leading-none font-medium tracking-[0.06em]">PROVINSI DKI JAKARTA</p>
      </div>
      <p className="absolute left-[5cqw] top-[27%] font-mono text-[2.5cqw]">NIK ••••••••••••••••</p>
      {/* Baris nama sejajar dengan baris nama di KK */}
      <div className="absolute inset-x-[5cqw] top-[40%] text-[2.3cqw]">
        <div className="grid grid-cols-[6%_52%_1fr] border-y border-transparent py-[1cqw] opacity-0">
          <span>&nbsp;</span>
        </div>
        <div className="grid grid-cols-[6%_1fr] items-center py-[1.6cqw]">
          <span />
          <span className="flex items-center gap-[2cqw]">
            <span className="font-mono text-[4.6cqw] leading-none font-semibold">NURHIDAYAH</span>
            <span className="rounded-full bg-accent px-[1.6cqw] py-[0.6cqw] text-[2.3cqw] leading-none font-medium text-on-accent">
              Spasi hilang
            </span>
          </span>
        </div>
        <div className="mt-[1.4cqw] grid w-[62%] gap-[2.2cqw]">
          <Samar w="70%" />
          <Samar w="88%" />
          <Samar w="54%" />
        </div>
      </div>
      {/* Tempat foto */}
      <div className="absolute right-[5cqw] top-[27%] grid aspect-[3/4] w-[22%] place-items-end overflow-hidden rounded-[1.4cqw] bg-paper/45">
        <svg viewBox="0 0 30 40" className="w-full text-paper-ink opacity-35" fill="currentColor">
          <circle cx="15" cy="16" r="7" />
          <path d="M2 40c1-8 6-12 13-12s12 4 13 12Z" />
        </svg>
      </div>
    </div>
  );
}
