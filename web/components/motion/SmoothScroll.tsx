"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { pasangPenggulir } from "./scroll-target";

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;

/*
 * Lenis menggerakkan gulir, dijalankan oleh ticker GSAP agar ScrollTrigger membaca posisi yang sama
 * pada frame yang sama. Hanya dipasang di Beranda (app/page.tsx), dan tidak dipasang bila pengguna meminta gerak dikurangi.
 */
export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    const instance = new Lenis({ lerp: 0.11, wheelMultiplier: 1, anchors: { offset: -80 } });
    lenis = instance;
    pasangPenggulir((target) => {
      const el = typeof target === "string" ? document.querySelector(target) : target instanceof HTMLElement ? target : null;
      const hasScrollMargin = el ? parseFloat(getComputedStyle(el).scrollMarginTop) > 0 : false;
      instance.scrollTo(target, { offset: hasScrollMargin ? 0 : -72, duration: 1.1 });
    });
    instance.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const stopIfReduced = () => {
      if (!mq.matches) return;
      pasangPenggulir(null);
      instance.destroy();
    };
    mq.addEventListener("change", stopIfReduced);

    return () => {
      mq.removeEventListener("change", stopIfReduced);
      gsap.ticker.remove(tick);
      pasangPenggulir(null);
      instance.destroy();
      lenis = null;
    };
  }, []);

  // Setelah pindah halaman: samakan posisi Lenis dengan posisi yang dipasang router, lalu ukur ulang pemicu.
  useEffect(() => {
    lenis?.scrollTo(window.scrollY, { immediate: true, force: true });
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return null;
}
