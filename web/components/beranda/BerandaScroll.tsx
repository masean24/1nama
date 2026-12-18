"use client";

import { useEffect, useRef, type ReactNode } from "react";

const clamp01 = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x);
const EASE_REVEAL = "cubic-bezier(0.22, 1, 0.36, 1)";
const EASE_DOT = "cubic-bezier(0.34, 1.56, 0.64, 1)";

/*
 * Gerak gulir ringan Beranda tanpa GSAP/ScrollTrigger:
 *   data-seg / data-seg-line / data-seg-fill  benang penghubung antarseksi + simpul menyala
 *   data-reveal / data-stagger                judul dan isi masuk bergiliran saat terlihat
 * Keadaan awal tersembunyi hanya dipasang di klien bila gerak tidak dikurangi,
 * jadi tanpa JavaScript halaman tetap lengkap dan ramah aksesibilitas.
 */
export function BerandaScroll({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;

    const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lepas: (() => void) | null = null;

    const pasang = () => {
      lepas?.();
      lepas = null;

      const fills = [...el.querySelectorAll<HTMLElement>("[data-seg-fill]")];
      const lines = [...el.querySelectorAll<HTMLElement>("[data-seg-line]")];

      if (mqReduce.matches) {
        for (const f of fills) f.style.transform = "scale(1)";
        for (const l of lines) l.style.transform = "scaleY(1)";
        return;
      }

      const secs = [...el.querySelectorAll<HTMLElement>("[data-seg]")].map((sec) => ({
        sec,
        line: sec.querySelector<HTMLElement>("[data-seg-line]"),
        fill: sec.querySelector<HTMLElement>("[data-seg-fill]"),
        dotOn: false,
      }));

      for (const { line, fill } of secs) {
        if (line) {
          line.style.transformOrigin = "top center";
          line.style.transform = "scaleY(0)";
        }
        if (fill) {
          fill.style.transition = `transform 0.5s ${EASE_DOT}`;
          fill.style.transform = "scale(0)";
        }
      }

      const revealed = new WeakSet<Element>();
      const prepared: HTMLElement[] = [];

      const siapkan = (nodes: HTMLElement[], y: number) => {
        for (const n of nodes) {
          n.style.opacity = "0";
          n.style.transform = `translate3d(0, ${y}px, 0)`;
          prepared.push(n);
        }
      };

      const buka = (nodes: HTMLElement[], staggerMs: number) => {
        nodes.forEach((n, i) => {
          n.style.transition = `opacity 0.9s ${EASE_REVEAL} ${i * staggerMs}ms, transform 0.9s ${EASE_REVEAL} ${i * staggerMs}ms`;
          n.style.opacity = "1";
          n.style.transform = "translate3d(0, 0, 0)";
        });
      };

      const revealMap = new Map<Element, { nodes: HTMLElement[]; stagger: number }>();
      for (const { sec } of secs) {
        const rev = [...sec.querySelectorAll<HTMLElement>("[data-reveal]")];
        if (rev.length) {
          siapkan(rev, 44);
          revealMap.set(sec, { nodes: rev, stagger: 100 });
        }
        for (const list of sec.querySelectorAll<HTMLElement>("[data-stagger]")) {
          const kids = [...list.children].filter((c): c is HTMLElement => c instanceof HTMLElement);
          if (kids.length) {
            siapkan(kids, 64);
            revealMap.set(list, { nodes: kids, stagger: 120 });
          }
        }
      }

      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting || revealed.has(entry.target)) continue;
            revealed.add(entry.target);
            const item = revealMap.get(entry.target);
            if (item) buka(item.nodes, item.stagger);
            io.unobserve(entry.target);
          }
        },
        { rootMargin: "0px 0px -18% 0px" },
      );
      for (const target of revealMap.keys()) io.observe(target);

      let rafId = 0;
      const ukurBenang = () => {
        rafId = 0;
        const batas = window.innerHeight * 0.75;
        for (const item of secs) {
          const r = item.sec.getBoundingClientRect();
          if (item.line) {
            const t = clamp01((batas - r.top) / Math.max(1, r.height));
            item.line.style.transform = `scaleY(${t.toFixed(4)})`;
          }
          if (item.fill) {
            const on = r.top + 60 <= batas;
            if (on !== item.dotOn) {
              item.dotOn = on;
              item.fill.style.transform = on ? "scale(1)" : "scale(0)";
            }
          }
        }
      };

      const onScroll = () => {
        if (!rafId) rafId = requestAnimationFrame(ukurBenang);
      };

      ukurBenang();
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });

      lepas = () => {
        cancelAnimationFrame(rafId);
        io.disconnect();
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
        for (const n of prepared) {
          n.style.opacity = "";
          n.style.transform = "";
          n.style.transition = "";
        }
        for (const { line, fill } of secs) {
          if (line) {
            line.style.transform = "";
            line.style.transformOrigin = "";
          }
          if (fill) {
            fill.style.transition = "";
            fill.style.transform = "";
          }
        }
      };
    };

    pasang();
    mqReduce.addEventListener("change", pasang);
    return () => {
      mqReduce.removeEventListener("change", pasang);
      lepas?.();
    };
  }, []);

  return <div ref={root}>{children}</div>;
}
