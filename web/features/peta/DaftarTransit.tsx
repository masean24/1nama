import { Chip } from "@/components/ui/Chip";
import type { TitikTransit } from "@/lib/data/kantor";
import { formatJarak } from "@/lib/peta/rute";
import { MODA_LABEL, MODA_SINGKAT } from "./ikon-kantor";

/** Daftar ringkas halte & stasiun terdekat di sekitar satu kantor (hingga 3 titik). */
export function DaftarTransit({ transit, className = "" }: { transit: TitikTransit[]; className?: string }) {
  if (!transit.length) return null;

  return (
    <div className={className}>
      <p className="text-[13px] font-medium text-muted">Akses angkutan umum terdekat</p>
      <ul className="mt-2 space-y-2">
        {transit.map((t) => (
          <li
            key={`${t.moda}-${t.nama}`}
            className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-line bg-panel-2/70 px-3 py-2 text-[13px]"
          >
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
              <Chip tone={t.moda === "transjakarta" ? "brand" : "court"}>{MODA_SINGKAT[t.moda]}</Chip>
              <span className="font-medium text-text">{t.nama}</span>
              <span className="text-muted">
                · {MODA_LABEL[t.moda]}
                {t.rute.length > 0 ? ` (${t.rute.join(", ")})` : ""}
              </span>
            </div>
            <span className="shrink-0 text-[12px] font-medium text-muted tabular-nums">±{formatJarak(t.jarakM)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
