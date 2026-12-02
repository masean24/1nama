export type Tema = "terang" | "gelap";

export const TEMA_KEY = "satunama:v1:tema";

/*
 * Dipasang di <head> sebelum halaman dilukis agar tema tidak berkedip.
 * Urutan: ?tema= di URL, pilihan tersimpan, lalu preferensi sistem.
 */
export const THEME_SCRIPT = `(function(){try{var d=document.documentElement,t=null;var m=location.search.match(/[?&]tema=(terang|gelap)/);if(m)t=m[1];if(!t)t=localStorage.getItem("${TEMA_KEY}");if(t!=="terang"&&t!=="gelap")t=matchMedia("(prefers-color-scheme: dark)").matches?"gelap":"terang";d.setAttribute("data-tema",t);}catch(e){}})();`;

export function readTema(): Tema {
  if (typeof document === "undefined") return "terang";
  return document.documentElement.getAttribute("data-tema") === "gelap" ? "gelap" : "terang";
}

export function writeTema(t: Tema) {
  document.documentElement.setAttribute("data-tema", t);
  try {
    localStorage.setItem(TEMA_KEY, t);
  } catch {
    /* penyimpanan diblokir: tema tetap berlaku untuk sesi ini */
  }
}
