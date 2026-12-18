"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { BarisHuruf, labelSelisih } from "@/components/nama/BarisHuruf";
import { Chip } from "@/components/ui/Chip";
import { PinKantorSvg } from "@/features/peta/ikon-kantor";
import { formatJarak } from "@/lib/peta/rute";
import { align, tidy } from "@/lib/rules";
import { Hero } from "./Hero";
import { HENTI_CONTOH, JARAK_CONTOH_M, LABEL_KOTA, LEBAR, PIN_SEMUA, RUTE_CONTOH, SRC_JALAN, TINGGI, kamera } from "./peta-selam";
import { useAsetTunda } from "./useAsetTunda";

const ACUAN = tidy("Nur Hidayah");
const BARIS = [
  { ikon: "/img/meja/dok-akta.svg", label: "Akta dan KK", nama: ACUAN, catatan: "Acuan" },
  { ikon: "/img/meja/dok-ktp.svg", label: "KTP-el", nama: tidy("Nurhidayah"), catatan: "Spasi hilang" },
  { ikon: "/img/meja/dok-ijazah.svg", label: "Ijazah", nama: tidy("Nur Hidayat"), catatan: "Satu huruf beda" },
];

const jarak = JARAK_CONTOH_M ? formatJarak(JARAK_CONTOH_M) : null;

/* Bab cerita setelah hero. Teks yang sama dibaca pembaca layar dan tampil berurutan bila gerak dikurangi. */
const BAB = [
  {
    judul: `${PIN_SEMUA.length} kantor di lima kota. Yang mana untukmu?`,
    isi: "Dukcapil, sekolah, pengadilan, BPJS Kesehatan, dan Mal Pelayanan Publik. Satu Nama memilihkan kantornya dan mengurutkannya.",
  },
  { judul: "Nur Hidayah punya lima dokumen.", isi: "Akta dan KK menjadi acuan. Di KTP-el tertulis Nurhidayah, di ijazah tertulis Nur Hidayat." },
  { judul: "Satu spasi, satu huruf. Cukup dibetulkan.", isi: "Salah tulis seperti ini diurus tanpa sidang. Tidak perlu ke pengadilan." },
  {
    judul: "Dua kantor, sesuai urutan.",
    isi: `Sudin Dukcapil Jakarta Timur untuk KTP-el, lalu Sudin Pendidikan untuk ijazah${jarak ? `, sekitar ${jarak} di jalan` : ""}.`,
  },
];

const BIAYA = ["Pembetulan Akta Kelahiran", "Pembetulan Kartu Keluarga", "Cetak ulang KTP-el"];

const clamp01 = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x);
const seg = (p: number, start: number, dur: number) => clamp01((p - start) / dur);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const power1InOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const power2InOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const backOut2 = (t: number) => {
  const s = 2;
  const u = t - 1;
  return 1 + (s + 1) * u * u * u + s * u * u;
};

type Rgb = [number, number, number];
function parseRgb(str: string): Rgb | null {
  const m = str.match(/rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}
function mixRgb(a: Rgb, b: Rgb, t: number) {
  return `rgb(${Math.round(lerp(a[0], b[0], t))}, ${Math.round(lerp(a[1], b[1], t))}, ${Math.round(lerp(a[2], b[2], t))})`;
}

/*
 * Cerita Beranda: satu panggung menempel (sticky) di trek yang tinggi, berisi 5 bab yang digerakkan
 * satu timeline gulir ringan (tanpa GSAP):
 *   hero → peta jalan Jakarta penuh layar, 21 kantor muncul per kota → dokumen Nur Hidayah → huruf beda menyala
 *   → kamera mendekat ke rute dua kantor di Jakarta Timur → bab biaya: foto, "Rp 0", hitung turun, rincian biaya resmi.
 * Hanya transform, opacity, warna sel, dan viewBox SVG yang dianimasikan. Gerak hanya dipasang bila
 * prefers-reduced-motion tidak aktif (kelas cerita-aktif).
 */
export function Cerita() {
  const root = useRef<HTMLElement>(null);
  const idPeta = useId().replace(/:/g, "");
  const [kam, setKam] = useState(() => kamera(16 / 10, false));
  const [ponsel, setPonsel] = useState(false);
  const asetSiap = useAsetTunda();

  useLayoutEffect(() => {
    const ukur = () => {
      const p = window.matchMedia("(max-width: 767px)").matches;
      setPonsel(p);
      setKam(kamera(document.documentElement.clientWidth / Math.max(window.innerHeight, 1), p));
    };
    ukur();
    window.addEventListener("resize", ukur);
    return () => window.removeEventListener("resize", ukur);
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;

    const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lepas: (() => void) | null = null;

    const pasang = () => {
      lepas?.();
      lepas = null;
      if (mqReduce.matches) return;

      const trek = el.querySelector<HTMLElement>("[data-cerita-trek]");
      const hero = el.querySelector<HTMLElement>("[data-bab-hero]");
      const peta = el.querySelector<HTMLElement>("[data-cerita-peta]");
      const svg = el.querySelector<SVGSVGElement>("[data-cerita-svg]");
      const panel = el.querySelector<HTMLElement>("[data-cerita-panel]");
      const kartu = el.querySelector<HTMLElement>("[data-cerita-kartu]");
      const biaya = el.querySelector<HTMLElement>("[data-cerita-biaya]");
      const foto = el.querySelector<HTMLElement>("[data-cerita-foto]");
      const hitung = el.querySelector<HTMLElement>("[data-cerita-hitung]");
      if (!trek || !hero || !peta || !svg || !panel || !kartu || !biaya || !foto || !hitung) return;

      const judul = [...el.querySelectorAll<HTMLElement>("[data-bab]")];
      const beda = [...el.querySelectorAll<HTMLElement>('[data-cerita-kartu] [data-cell="sub"], [data-cerita-kartu] [data-cell="gap"], [data-cerita-kartu] [data-cell="ins"]')];
      const sameEl = el.querySelector<HTMLElement>('[data-cerita-kartu] [data-cell="same"]');
      const pinPerKota = LABEL_KOTA.map((k, i) => ({
        start: 0.14 + i * 0.026,
        pins: [...el.querySelectorAll<SVGGElement>(`[data-pin-kota="${k.kota}"]`)],
      }));
      const pinSemua = pinPerKota.flatMap((g) => g.pins);
      const label = [...el.querySelectorAll<SVGTextElement>("[data-label-kota]")];
      const garis = el.querySelector<SVGPathElement>("[data-cerita-rute]");
      const pinContoh = [...el.querySelectorAll<SVGGElement>("[data-pin-contoh]")];
      const catatan = [...el.querySelectorAll<HTMLElement>("[data-cerita-catatan]")];
      const jalur = [...el.querySelectorAll<HTMLElement>("[data-cerita-jalur]")];
      const baris = [...el.querySelectorAll<HTMLElement>("[data-cerita-baris]")];
      const cap = el.querySelector<HTMLElement>("[data-cerita-cap]");
      const lewati = el.querySelector<HTMLElement>(".cerita-lewati");

      let biasaBg: Rgb | null = null;
      let biasaFg: Rgb | null = null;
      let nyalaBg: Rgb | null = null;
      let nyalaFg: Rgb | null = null;
      const bacaWarnaSel = () => {
        for (const b of beda) {
          b.style.backgroundColor = "";
          b.style.color = "";
        }
        if (sameEl) {
          const cs = getComputedStyle(sameEl);
          biasaBg = parseRgb(cs.backgroundColor);
          biasaFg = parseRgb(cs.color);
        }
        if (beda[0]) {
          const cs = getComputedStyle(beda[0]);
          nyalaBg = parseRgb(cs.backgroundColor);
          nyalaFg = parseRgb(cs.color);
        }
      };
      // Baca gaya terhitung sebelum menulis kelas/gaya ke DOM agar tidak memicu forced reflow.
      bacaWarnaSel();

      el.classList.add("cerita-aktif");

      const vbA = kam.jakarta.split(" ").map(Number) as [number, number, number, number];
      const vbB = kam.timur.split(" ").map(Number) as [number, number, number, number];
      const rupiah = new Intl.NumberFormat("id-ID");

      for (const pin of [...pinSemua, ...pinContoh]) {
        pin.style.transformBox = "fill-box";
        pin.style.transformOrigin = "50% 100%";
      }
      const totalRute = garis ? garis.getTotalLength() : 0;
      if (garis && totalRute > 0) {
        garis.style.strokeDasharray = `${totalRute} ${totalRute + 8}`;
        garis.style.strokeDashoffset = String(totalRute);
      }

      let heroDijeda = false;
      let lewatiFokus = false;
      let teksRupiahTerakhir = "";
      let vbTerakhir = "";

      const render = (p: number) => {
        const jeda = p > 0.12;
        if (jeda !== heroDijeda) {
          heroDijeda = jeda;
          el.classList.toggle("cerita-jeda-hero", jeda);
        }

        // Hero (0.05 → 0.13)
        const tHero = seg(p, 0.05, 0.08);
        const opHero = 1 - tHero;
        hero.style.opacity = String(opHero);
        hero.style.transform = tHero > 0 ? `translate3d(0, ${(-6 * tHero).toFixed(3)}%, 0)` : "";
        hero.style.pointerEvents = opHero > 0.1 ? "" : "none";

        // Lewati cerita (0.10 → 0.12 masuk, 0.73 → 0.75 keluar)
        if (lewati) {
          const opLewati = lewatiFokus ? 1 : seg(p, 0.1, 0.02) * (1 - seg(p, 0.73, 0.02));
          lewati.style.opacity = String(opLewati);
          lewati.style.pointerEvents = opLewati > 0.1 ? "" : "none";
        }

        // Peta (0.07→0.13: 0→1, 0.28→0.32: 1→0.22, 0.52→0.56: 0.22→1)
        let opPeta = seg(p, 0.07, 0.06);
        if (p > 0.28) opPeta = lerp(1, 0.22, seg(p, 0.28, 0.04));
        if (p > 0.52) opPeta = lerp(0.22, 1, seg(p, 0.52, 0.04));
        peta.style.opacity = String(opPeta);

        // Panel judul (0.11→0.14 masuk, 0.74→0.76 keluar)
        const opPanel = seg(p, 0.11, 0.03) * (1 - seg(p, 0.74, 0.02));
        panel.style.opacity = String(opPanel);

        // Judul 4 bab berganti tanpa saling bertumpuk
        const opJudul = [
          1 - seg(p, 0.29, 0.012),
          seg(p, 0.306, 0.012) * (1 - seg(p, 0.42, 0.012)),
          seg(p, 0.436, 0.012) * (1 - seg(p, 0.56, 0.012)),
          seg(p, 0.576, 0.012),
        ];
        for (let i = 0; i < judul.length; i++) {
          judul[i]!.style.opacity = String(opJudul[i] ?? 0);
        }

        // 21 pin per kota & label kota (hilang bersama di 0.53→0.56)
        const pudarPin = 1 - seg(p, 0.53, 0.03);
        for (let i = 0; i < pinPerKota.length; i++) {
          const { start, pins } = pinPerKota[i]!;
          for (let j = 0; j < pins.length; j++) {
            const tIn = seg(p, start + j * 0.004, 0.02);
            const pin = pins[j]!;
            pin.style.opacity = String(tIn * pudarPin);
            pin.style.transform = `scale(${lerp(0.6, 1, tIn).toFixed(4)})`;
          }
          const lbl = label[i];
          if (lbl) lbl.style.opacity = String(seg(p, start + 0.008, 0.015) * pudarPin);
        }

        // Kartu Nur Hidayah (0.29→0.34 masuk, 0.34→0.41 zoom desktop, 0.51→0.55 keluar)
        const tKartuIn = seg(p, 0.29, 0.05);
        const tKartuZoom = ponsel ? 0 : seg(p, 0.34, 0.07);
        const tKartuOut = seg(p, 0.51, 0.04);
        const opKartu = tKartuIn * (1 - tKartuOut);
        const yKartu = p <= 0.51 ? lerp(12, 0, tKartuIn) : lerp(0, -8, tKartuOut);
        const sMasuk = lerp(0.94, 1, tKartuIn) + (ponsel ? 0 : 0.06 * tKartuZoom);
        const sKartu = p <= 0.51 ? sMasuk : lerp(ponsel ? 1 : 1.06, 0.96, tKartuOut);
        kartu.style.opacity = String(opKartu);
        kartu.style.transform = `translate3d(0, ${yKartu.toFixed(3)}%, 0) scale(${sKartu.toFixed(4)})`;

        // Huruf beda menyala satu per satu (0.41, stagger 0.018, dur 0.02)
        if (biasaBg && biasaFg && nyalaBg && nyalaFg) {
          for (let i = 0; i < beda.length; i++) {
            const tBeda = seg(p, 0.41 + i * 0.018, 0.02);
            const cell = beda[i]!;
            cell.style.backgroundColor = mixRgb(biasaBg, nyalaBg, tBeda);
            cell.style.color = mixRgb(biasaFg, nyalaFg, tBeda);
          }
        }
        for (let i = 0; i < catatan.length; i++) {
          catatan[i]!.style.opacity = String(seg(p, 0.43 + i * 0.01, 0.02));
        }
        const opJalur = seg(p, 0.44, 0.02);
        for (const jEl of jalur) jEl.style.opacity = String(opJalur);

        // Kamera peta zoom ke Jakarta Timur (0.54 → 0.64, power1.inOut)
        const tVb = power1InOut(seg(p, 0.54, 0.1));
        const vbNow =
          tVb <= 0
            ? kam.jakarta
            : tVb >= 1
              ? kam.timur
              : `${lerp(vbA[0], vbB[0], tVb).toFixed(2)} ${lerp(vbA[1], vbB[1], tVb).toFixed(2)} ${lerp(vbA[2], vbB[2], tVb).toFixed(2)} ${lerp(vbA[3], vbB[3], tVb).toFixed(2)}`;
        if (vbNow !== vbTerakhir) {
          vbTerakhir = vbNow;
          svg.setAttribute("viewBox", vbNow);
        }

        // Garis rute tergambar utuh dari Pin 1 ke Pin 2 (0.63 → 0.70) & 2 pin contoh (0.64, stagger 0.03)
        if (garis && totalRute > 0) {
          const tRute = seg(p, 0.63, 0.07);
          if (tRute >= 0.999) {
            garis.style.strokeDasharray = "none";
            garis.style.strokeDashoffset = "0";
          } else {
            garis.style.strokeDasharray = `${totalRute} ${totalRute + 8}`;
            garis.style.strokeDashoffset = String(totalRute * (1 - tRute));
          }
        }
        for (let i = 0; i < pinContoh.length; i++) {
          const tPin = seg(p, 0.64 + i * 0.03, 0.025);
          const pin = pinContoh[i]!;
          pin.style.opacity = String(tPin);
          pin.style.transform = `scale(${lerp(0.6, 1, tPin).toFixed(4)})`;
        }

        // Bab biaya (0.765 → 0.805), foto (0.75 → 0.87), hitung turun (0.81 → 0.91), rincian, cap GRATIS
        const opBiaya = seg(p, 0.765, 0.04);
        biaya.style.opacity = String(opBiaya);
        biaya.style.pointerEvents = opBiaya > 0.1 ? "" : "none";

        const sFoto = lerp(1.08, 1, seg(p, 0.75, 0.12));
        foto.style.transform = `scale(${sFoto.toFixed(4)})`;

        const tHitung = power2InOut(seg(p, 0.81, 0.1));
        const nominal = rupiah.format(Math.round((150000 * (1 - tHitung)) / 1000) * 1000);
        if (nominal !== teksRupiahTerakhir) {
          teksRupiahTerakhir = nominal;
          hitung.textContent = nominal;
        }

        for (let i = 0; i < baris.length; i++) {
          const tB = seg(p, 0.82 + i * 0.02, 0.025);
          const bEl = baris[i]!;
          bEl.style.opacity = String(tB);
          bEl.style.transform = `translate3d(${lerp(-12, 0, tB).toFixed(2)}px, 0, 0)`;
        }

        if (cap) {
          const tCapRaw = seg(p, 0.9, 0.03);
          const tCap = tCapRaw <= 0 ? 0 : tCapRaw >= 1 ? 1 : backOut2(tCapRaw);
          cap.style.opacity = String(tCapRaw);
          cap.style.transform = `scale(${lerp(1.6, 1, tCap).toFixed(4)})`;
          cap.style.rotate = `${lerp(-18, -8, tCap).toFixed(2)}deg`;
        }
      };

      const bacaTarget = () => {
        const span = Math.max(1, trek.offsetHeight - window.innerHeight);
        return clamp01(-trek.getBoundingClientRect().top / span);
      };

      let targetP = bacaTarget();
      let smoothP = targetP;
      let rafId = 0;
      let lastTs = 0;

      render(smoothP);

      const step = (ts: number) => {
        const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 1 / 60;
        lastTs = ts;
        targetP = bacaTarget();
        // Mendekati scrub: 0.5 GSAP (halus mengikuti gulir, lalu berhenti saat diam agar CPU 0%).
        const alpha = 1 - Math.exp(-dt * 8.5);
        smoothP += (targetP - smoothP) * alpha;
        if (Math.abs(targetP - smoothP) < 0.0002) {
          smoothP = targetP;
          render(smoothP);
          rafId = 0;
          lastTs = 0;
          return;
        }
        render(smoothP);
        rafId = requestAnimationFrame(step);
      };

      const onScroll = () => {
        targetP = bacaTarget();
        if (!rafId) {
          lastTs = 0;
          rafId = requestAnimationFrame(step);
        }
      };

      const onLewatiFocus = () => {
        lewatiFokus = true;
        render(smoothP);
      };
      const onLewatiBlur = () => {
        lewatiFokus = false;
        render(smoothP);
      };
      lewati?.addEventListener("focus", onLewatiFocus);
      lewati?.addEventListener("blur", onLewatiBlur);

      const keBiaya = () => {
        const atas = window.scrollY + trek.getBoundingClientRect().top;
        const span = Math.max(1, trek.offsetHeight - window.innerHeight);
        window.scrollTo({ top: atas + span * 0.96, behavior: "instant" });
      };
      biaya.addEventListener("focusin", keBiaya);

      // Bila warga mengganti tema terang/gelap di tengah gulir, perbarui warna sel huruf beda.
      const moTema = new MutationObserver(() => {
        bacaWarnaSel();
        render(smoothP);
      });
      moTema.observe(document.documentElement, { attributes: true, attributeFilter: ["data-tema"] });

      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });

      lepas = () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
        biaya.removeEventListener("focusin", keBiaya);
        lewati?.removeEventListener("focus", onLewatiFocus);
        lewati?.removeEventListener("blur", onLewatiBlur);
        moTema.disconnect();
        el.classList.remove("cerita-aktif", "cerita-jeda-hero");

        for (const node of [hero, peta, panel, kartu, biaya, foto, lewati, cap, ...judul, ...catatan, ...jalur, ...baris]) {
          if (!node) continue;
          node.style.opacity = "";
          node.style.transform = "";
          node.style.rotate = "";
          node.style.pointerEvents = "";
        }
        for (const b of beda) {
          b.style.backgroundColor = "";
          b.style.color = "";
        }
        for (const pin of [...pinSemua, ...pinContoh]) {
          pin.style.opacity = "";
          pin.style.transform = "";
          pin.style.transformBox = "";
          pin.style.transformOrigin = "";
        }
        for (const l of label) l.style.opacity = "";
        if (garis) {
          garis.style.strokeDasharray = "";
          garis.style.strokeDashoffset = "";
        }
        svg.setAttribute("viewBox", kam.timur);
        hitung.textContent = "0";
      };
    };

    pasang();
    mqReduce.addEventListener("change", pasang);
    return () => {
      mqReduce.removeEventListener("change", pasang);
      lepas?.();
    };
  }, [kam, ponsel]);

  const lebarPinSemua = kam.lebarJakarta * (ponsel ? 0.062 : 0.02);
  const lebarPinContoh = kam.lebarTimur * (ponsel ? 0.09 : 0.045);
  const tebalRute = kam.lebarTimur * (ponsel ? 0.012 : 0.004);

  return (
    <section ref={root} id="beranda" aria-labelledby="h-hero" className="cerita relative -mt-16 md:-mt-[72px]">
      <div className="cerita-trek relative" data-cerita-trek>
        {/* Jangkar "Cara kerja" (menu footer dan indeks bagian) di awal bab dokumen. */}
        <span id="cara-kerja" aria-hidden="true" className="cerita-jangkar absolute left-0 w-px" />
        <div className="cerita-panggung">
          <div className="cerita-lapis cerita-lapis-hero">
            <Hero />
          </div>

          {/* Peta jalan Jakarta. Hiasan: isinya dikatakan teks bab dan daftar kantor ada di Peta Transparansi. */}
          <figure className="cerita-lapis cerita-peta bg-bg" data-cerita-peta>
            <svg data-cerita-svg viewBox={kam.timur} preserveAspectRatio="xMidYMid slice" className="block size-full" aria-hidden="true" focusable="false">
              <defs>
                {/* Tepi gambar jalan memudar ke latar, jadi batas kotak data tidak tampak sebagai garis putus. */}
                <radialGradient id={`${idPeta}-pudar`} cx="0.5" cy="0.5" r="0.62">
                  <stop offset="0.7" stopColor="white" />
                  <stop offset="1" stopColor="black" />
                </radialGradient>
                <mask id={`${idPeta}-tepi`} maskUnits="userSpaceOnUse" x="0" y="0" width={LEBAR} height={TINGGI}>
                  <rect x="0" y="0" width={LEBAR} height={TINGGI} fill={`url(#${idPeta}-pudar)`} />
                </mask>
              </defs>
              <image href={asetSiap ? SRC_JALAN : undefined} x="0" y="0" width={LEBAR} height={TINGGI} mask={`url(#${idPeta}-tepi)`} />
              <path d={RUTE_CONTOH} fill="none" className="stroke-accent" strokeWidth={tebalRute} strokeLinecap="round" strokeLinejoin="round" data-cerita-rute />
              <g className="cerita-pin-semua">
                {PIN_SEMUA.map((p) => (
                  <g key={p.id} data-pin-kota={p.kota}>
                    <PinKantorSvg jenis={p.jenis} kelas={p.jenis === "pn" ? "pin-langkah pin-langkah-pn" : "pin-langkah"} x={p.titik[0]} y={p.titik[1]} lebar={lebarPinSemua} />
                  </g>
                ))}
              </g>
              <g className="cerita-label-kota">
                {LABEL_KOTA.map((k) => (
                  <text
                    key={k.kota}
                    x={k.titik[0]}
                    y={k.titik[1] + lebarPinSemua * 0.9}
                    textAnchor="middle"
                    className="fill-text font-semibold"
                    style={{ fontSize: lebarPinSemua * 0.55, paintOrder: "stroke", stroke: "var(--c-bg)", strokeWidth: lebarPinSemua * 0.18 }}
                    data-label-kota
                  >
                    {k.label} · {k.jumlah}
                  </text>
                ))}
              </g>
              {HENTI_CONTOH.map((h) => (
                <g key={h.id} data-pin-contoh>
                  <PinKantorSvg jenis={h.jenis} kelas="pin-langkah pin-sorot" nomor={h.nomor} x={h.titik[0]} y={h.titik[1]} lebar={lebarPinContoh} />
                </g>
              ))}
            </svg>
            <figcaption className="cerita-sumber-peta absolute bottom-3 right-3 rounded-full bg-panel/85 px-3 py-1 text-[11px] text-muted">
              Jalan dan rute: © kontributor OpenStreetMap, OSRM. Ilustrasi.
            </figcaption>
          </figure>

          {/* Panel judul bab. Di layar lebar di kiri dengan selubung, di ponsel di atas. */}
          <div className="cerita-lapis cerita-panel" data-cerita-panel>
            <div className="cerita-panel-isi page-gutter">
              <ol className="cerita-judul" aria-label="Cerita Nur Hidayah">
                {BAB.map((b, i) => (
                  <li key={b.judul} data-bab>
                    <p className="font-mono text-[13px] text-muted">
                      {String(i + 1).padStart(2, "0")} / {String(BAB.length + 1).padStart(2, "0")}
                    </p>
                    <p className="mt-2 text-[clamp(26px,3.2vw,44px)] font-semibold leading-[1.12] tracking-[-0.02em]">{b.judul}</p>
                    <p className="mt-3 max-w-[440px] text-[16px] leading-[1.6] text-muted md:text-[17px]">{b.isi}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Kartu dokumen Nur Hidayah */}
          <div className="cerita-lapis cerita-kartu-wadah">
            <figure className="cerita-kartu w-full max-w-[540px] rounded-card border border-line bg-panel shadow-card" data-cerita-kartu>
              <figcaption className="sr-only">Nama Nur Hidayah di Akta dan KK sebagai acuan, dibandingkan dengan KTP-el dan ijazah.</figcaption>
              <ul className="px-4 py-2 md:px-6 md:py-5">
                {BARIS.map((b, i) => {
                  const cells = align(b.nama, ACUAN);
                  return (
                    <li key={b.label} className="grid gap-1 py-1.5 md:gap-1.5 md:py-2" aria-label={`${b.label}: ${b.nama}. ${i ? `${b.catatan}, ${labelSelisih(cells)}.` : "Acuan."}`}>
                      <span className="flex items-center gap-3 text-[14px] text-muted" aria-hidden="true">
                        <Image src={b.ikon} alt="" width={36} height={32} unoptimized className="h-7 w-auto" />
                        {b.label}
                        {!i && <Chip tone="brand">Acuan</Chip>}
                      </span>
                      <span className="min-w-0" aria-hidden="true">
                        <BarisHuruf cells={cells} size="md" />
                        <span className="mt-1.5 block min-h-5 text-[13px] font-medium text-accent-text" data-cerita-catatan={i ? "" : undefined}>
                          {i ? b.catatan : ""}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ul>
              <p className="flex flex-wrap items-center gap-2 rounded-b-card border-t border-line bg-panel-2 px-4 py-3 text-[14px] md:px-6" data-cerita-jalur>
                <Chip tone="ok">Pembetulan</Chip> Tanpa sidang, Rp 0
              </p>
            </figure>
          </div>

          {/* Bab biaya resmi */}
          <div className="cerita-lapis cerita-biaya" data-cerita-biaya>
            <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
              <div className="absolute inset-0" data-cerita-foto>
                {asetSiap && <Image src="/img/papan-nama-halte-walikota-jakarta-timur.jpg" alt="" fill sizes="100vw" className="object-cover" />}
              </div>
              <div className="cerita-selubung absolute inset-0" />
            </div>
            <div className="cerita-biaya-isi page-gutter page-max relative grid w-full items-center gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16">
              <div>
                <p className="font-mono text-[13px] text-muted">
                  {String(BAB.length + 1).padStart(2, "0")} / {String(BAB.length + 1).padStart(2, "0")}
                </p>
                <p className="mt-2 max-w-[560px] text-[clamp(26px,3.2vw,44px)] font-semibold leading-[1.15] tracking-[-0.02em]">
                  Di loket, biaya resminya <span className="stabilo">tidak ada</span>.
                </p>
                <p className="mt-6 font-mono text-[clamp(56px,8vw,112px)] font-semibold leading-none tracking-[-0.03em]">
                  Rp&nbsp;<span data-cerita-hitung>0</span>
                </p>
                <p className="mt-4 max-w-[480px] text-[16px] leading-[1.6] text-muted">
                  Pengurusan dokumen kependudukan tidak dipungut biaya (UU 24/2013 Pasal 79A). Angka awal hitungan hanyalah contoh permintaan di loket.
                </p>
              </div>

              <div className="relative justify-self-stretch lg:justify-self-end">
                <div className="w-full max-w-[400px] rounded-card bg-paper p-5 text-paper-ink shadow-card md:p-6">
                  <p className="text-[13px] font-semibold uppercase tracking-[0.08em] opacity-70">Rincian biaya resmi · Dukcapil</p>
                  <ul className="mt-4 divide-y divide-dashed divide-paper-ink/25 text-[15px]">
                    {BIAYA.map((b) => (
                      <li key={b} className="flex items-center justify-between gap-4 py-2.5" data-cerita-baris>
                        <span>{b}</span>
                        <span className="font-mono font-semibold">Rp 0</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 flex items-center justify-between border-t-2 border-paper-ink pt-3 text-[17px] font-semibold" data-cerita-baris>
                    <span>Total</span>
                    <span className="font-mono">Rp 0</span>
                  </p>
                  <Link href="/lapor" className="mt-5 inline-flex min-h-11 items-center gap-1.5 text-[15px] font-semibold underline underline-offset-4" data-cerita-baris>
                    Diminta bayar? Laporkan tanpa nama <span aria-hidden="true">→</span>
                  </Link>
                </div>
                <span
                  aria-hidden="true"
                  className="absolute -right-2 -top-5 rotate-[-8deg] rounded-[10px] border-[3px] border-ok px-3 py-1 font-mono text-[22px] font-bold text-ok md:-right-6"
                  data-cerita-cap
                >
                  GRATIS
                </span>
              </div>
            </div>
            <p className="absolute bottom-3 right-3 rounded-full bg-panel/85 px-3 py-1 text-[11px] text-muted">
              Foto: Halte Walikota Jakarta Timur, Irvan Cahyo N, CC BY-SA 4.0
            </p>
          </div>

          <a
            href="#coba"
            className="cerita-lewati absolute bottom-4 left-[max(1rem,calc((100vw-1240px)/2))] z-50 inline-flex min-h-11 items-center rounded-full bg-panel/90 px-4 text-[14px] font-medium text-text underline underline-offset-4 shadow-card"
          >
            Lewati cerita
          </a>
        </div>
      </div>
    </section>
  );
}
