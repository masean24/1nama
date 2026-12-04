import { daftarSelisih, type Cell } from "@/lib/rules";

/*
 * Satu baris nama sebagai sel huruf (Char Highlight di Figma).
 *   same -> sel abu    sub -> sel kuning (huruf beda)
 *   gap  -> sel kuning bergaris putus berisi ␣ (huruf/spasi acuan yang hilang)
 *   ins  -> sel kuning bergaris bawah (huruf tambahan)
 * Spasi yang sama di kedua nama tampil sebagai celah kosong. Sel bersifat hiasan; makna dibacakan lewat label baris.
 */
export function BarisHuruf({ cells, size = "lg" }: { cells: Cell[]; size?: "lg" | "md" }) {
  const box =
    size === "lg"
      ? "h-[clamp(30px,2.9vw,38px)] w-[clamp(22px,2.5vw,36px)] text-[clamp(14px,1.35vw,17px)]"
      : "h-9 w-[clamp(18px,2.6vw,30px)] text-[clamp(13px,1.4vw,17px)]";
  return (
    <span className="flex max-w-full flex-nowrap gap-[clamp(3px,0.45vw,6px)] overflow-x-auto font-mono font-medium [scrollbar-width:none]" aria-hidden="true" data-cells>
      {cells.map((c, i) => {
        const shown = c.st === "gap" ? (c.ref === " " ? "␣" : c.ref) : c.ch;
        if (c.st === "same" && c.ch === " ") return <span key={i} className={`${box} shrink-0`} />;
        const tone =
          c.st === "same"
            ? "bg-panel-2 text-text"
            : c.st === "gap"
              ? "border-[1.5px] border-dashed border-on-accent bg-accent text-on-accent"
              : c.st === "ins"
                ? "bg-accent text-on-accent underline decoration-bad decoration-2 underline-offset-4"
                : "bg-accent text-on-accent";
        return (
          <span key={i} className={`${box} grid shrink-0 place-items-center rounded-cell ${tone}`} data-cell={c.st}>
            {shown}
          </span>
        );
      })}
    </span>
  );
}

/** "spasi", "huruf A", atau "tanda '" untuk dibacakan. */
export function sebutKarakter(ch: string): string {
  if (ch === " ") return "spasi";
  return /\p{L}/u.test(ch) ? `huruf ${ch}` : `tanda ${ch}`;
}

function letak(ke: number): string {
  return ke === 0 ? "di awal" : `setelah huruf ke-${ke}`;
}

/** Kalimat pembaca layar untuk satu baris: huruf mana yang beda. Nomor huruf dihitung tanpa spasi. */
export function labelSelisih(cells: Cell[]): string {
  const parts = daftarSelisih(cells).map((s) => {
    if (s.st === "gap") return `kurang ${sebutKarakter(s.ch)} ${letak(s.ke)}`;
    if (s.ch === " ") return s.st === "sub" ? `spasi ${letak(s.ke)}, acuan ${sebutKarakter(s.ref)}` : `tambahan spasi ${letak(s.ke)}`;
    if (s.st === "sub") return `huruf ke-${s.ke} tertulis ${s.ch}, acuan ${s.ref === " " ? "spasi" : s.ref}`;
    return `tambahan ${sebutKarakter(s.ch)} di huruf ke-${s.ke}`;
  });
  return parts.length ? parts.join("; ") : "sama dengan acuan";
}
