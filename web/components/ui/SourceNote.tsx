/** Wajib di mana pun data kurasi tampil (AGENTS.md aturan #4). */
export function SourceNote({ sumber, dicekPada, className = "" }: { sumber: string; dicekPada: string; className?: string }) {
  const tgl = new Date(`${dicekPada}T00:00:00`).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
  return (
    <p className={`flex items-center gap-2 text-[13px] text-muted ${className}`}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-steel" />
      Sumber: {sumber} · dicek {tgl}
    </p>
  );
}
