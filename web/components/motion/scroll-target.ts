/*
 * Gulir ke elemen atau posisi. Tanpa impor gsap/lenis agar rute selain Beranda tidak ikut memuatnya.
 * SmoothScroll (hanya di Beranda) mendaftarkan Lenis lewat pasangPenggulir(); di rute lain dipakai gulir bawaan.
 */
type Target = string | number | HTMLElement;
type Penggulir = (target: Target) => void;

let penggulir: Penggulir | null = null;

export function pasangPenggulir(fn: Penggulir | null) {
  penggulir = fn;
}

export function scrollToTarget(target: Target) {
  if (penggulir) {
    penggulir(target);
    return;
  }
  if (typeof target === "number") window.scrollTo({ top: target });
  else {
    const el = typeof target === "string" ? document.querySelector(target) : target;
    el?.scrollIntoView({ block: "start" });
  }
}
