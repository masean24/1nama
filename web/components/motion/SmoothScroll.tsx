"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;

/** Gulir ke elemen atau posisi dengan Lenis bila aktif, atau gulir bawaan bila gerak dikurangi. */
export function scrollToTarget(target: string | number | HTMLElement) {
  if (lenis) {
    lenis.scrollTo(target, { offset: -80, duration: 1.1 });
    return;
  }
  if (typeof target === "number") window.scrollTo({ top: target });
  else {
    const el = typeof target === "string" ? document.querySelector(target) : target;
    el?.scrollIntoView({ block: "start" });
  }
}

/*
 * Lenis menggerakkan gulir, dijalankan oleh ticker GSAP agar ScrollTrigger membaca posisi yang sama
 * pada frame yang sama. Tidak dipasang bila pengguna meminta gerak dikurangi.
 */
export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    const instance = new Lenis({ lerp: 0.11, wheelMultiplier: 1, anchors: { offset: -80 } });
    lenis = instance;
    instance.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const stopIfReduced = () => {
      if (mq.matches) instance.destroy();
    };
    mq.addEventListener("change", stopIfReduced);

    return () => {
      mq.removeEventListener("change", stopIfReduced);
      gsap.ticker.remove(tick);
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
