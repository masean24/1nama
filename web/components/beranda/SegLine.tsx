/*
 * Benang penghubung antarseksi di Beranda. Setiap seksi punya satu ruas; ruas-ruas bersambung
 * dari bawah hero sampai ajakan terakhir. BerandaScroll menggambar ruas mengikuti gulir dan
 * menyalakan simpul saat judul seksi masuk. Hanya tampil di layar ≥ 768 px.
 */
export function SegLine({ tone = "steel" }: { tone?: "steel" | "band" }) {
  const color = tone === "band" ? "bg-on-band/40" : "bg-steel/60";
  const dot = tone === "band" ? "border-on-band bg-band" : "border-steel bg-bg";
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-[clamp(8px,2.2vw,28px)] hidden w-px md:block">
      <span className={`seg-line absolute inset-0 ${color}`} data-seg-line />
      <span className={`absolute left-1/2 top-[120px] size-3 -translate-x-1/2 rounded-full border-2 ${dot}`} data-seg-dot>
        <span className="absolute inset-0.5 rounded-full bg-accent" style={{ transform: "scale(0)" }} data-seg-fill />
      </span>
    </span>
  );
}
