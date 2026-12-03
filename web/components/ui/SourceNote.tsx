/** Wajib di mana pun data kurasi tampil (AGENTS.md aturan #4). Sumber berupa URL tampil sebagai tautan nama situsnya. */
export function SourceNote({ sumber, dicekPada, className = "" }: { sumber: string; dicekPada: string; className?: string }) {
  const tgl = new Date(`${dicekPada}T00:00:00`).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
  const url = /^https?:\/\//.test(sumber) ? new URL(sumber) : null;
  return (
    <p className={`flex flex-wrap items-center gap-x-2 text-[13px] text-muted ${className}`}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-steel" />
      Sumber:{" "}
      {url ? (
        <a href={url.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-text">
          {url.hostname.replace(/^www\./, "")}
          <span className="sr-only"> (membuka tab baru)</span>
        </a>
      ) : (
        sumber
      )}{" "}
      · dicek {tgl}
    </p>
  );
}
