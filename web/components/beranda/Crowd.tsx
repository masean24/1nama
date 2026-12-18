"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";

/*
 * Kerumunan hero, disalin dari frame Figma Beranda Desktop Light (76:136): tiga lapis figur Open Peeps.
 * Koordinat x dalam bingkai 1280 px; kotak kerumunan mulai di y=620 dan tingginya 240 px.
 * Garis figur memakai currentColor dan isinya var(--peep-fill), jadi ikut tema.
 */
type P = [id: string, x: number, flip?: boolean];
const ROWS: { y: number; w: number; o: number; peeps: P[] }[] = [
  {
    y: 685,
    w: 144,
    o: 0.32,
    peeps: [["09", 864], ["03", 522], ["09", 1113], ["10", 102], ["09", 769], ["12", 416], ["01", -40], ["02", 120, true], ["03", 290], ["04", 460, true], ["05", 630], ["06", 800, true], ["07", 970], ["08", 1140, true]],
  },
  {
    y: 653,
    w: 192,
    o: 0.55,
    peeps: [["05", 163, true], ["11", 617, true], ["09", -126, true], ["02", 729, true], ["06", 279, true], ["09", 30, true], ["10", 250], ["11", 470, true], ["12", 690], ["01", 910, true], ["02", 1120]],
  },
  {
    y: 633,
    w: 240,
    o: 1,
    peeps: [["09", 807], ["04", 163], ["02", 668], ["03", -60], ["04", 160, true], ["05", 430], ["06", 700, true], ["07", 1000], ["08", 1220, true]],
  },
];

const TOP = 620;
const H = 240;

/*
 * Satu "petak" kerumunan selebar bingkai hero (maks. 1440 px). Di layar yang lebih lebar dari itu
 * (monitor > 1440 px), petak cermin disambung di kiri dan kanan secara dinamis agar HTML awal dan
 * layar laptop/ponsel hanya merender 34 figur (bukan 102) dengan tampilan yang persis sama.
 */
export function Crowd() {
  const [lebarEkstra, setLebarEkstra] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1441px)");
    const sinkron = () => setLebarEkstra(mq.matches);
    sinkron();
    mq.addEventListener("change", sinkron);
    return () => mq.removeEventListener("change", sinkron);
  }, []);

  return (
    <div className="pointer-events-none relative w-full overflow-hidden text-text" aria-hidden="true" data-crowd>
      <div
        className="relative left-1/2 mx-auto w-[max(100%,640px)] -translate-x-1/2 sm:left-0 sm:w-full sm:translate-x-0 lg:w-[var(--scene-w,100%)] lg:max-w-[1440px]"
        style={{ aspectRatio: `1280 / ${H}` }}
      >
        <Petak />
        {lebarEkstra && (
          <>
            <div className="absolute inset-y-0 right-full w-full" style={{ transform: "scaleX(-1)" }}>
              <Petak />
            </div>
            <div className="absolute inset-y-0 left-full w-full" style={{ transform: "scaleX(-1)" }}>
              <Petak />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Petak() {
  return (
    <>
      {ROWS.map((row, r) => (
        <motion.div
          key={r}
          className="absolute inset-0"
          style={{ opacity: row.o }}
          initial={{ y: 60 + r * 20 }}
          animate={{ y: 0 }}
          transition={{ type: "spring", visualDuration: 0.9, bounce: 0.2, delay: 0.25 + r * 0.12 }}
          data-crowd-row={r}
        >
          {row.peeps.map(([id, x, flip], i) => (
            <svg
              key={i}
              className="peep-bob absolute overflow-visible"
              viewBox="0 0 240 324"
              style={{
                left: `${(x / 1280) * 100}%`,
                top: `${((row.y - TOP) / H) * 100}%`,
                width: `${(row.w / 1280) * 100}%`,
                ["--d" as string]: `${-((i * 1.37 + r) % 10)}s`,
              }}
            >
              <use href={`/img/peeps.svg#peep-${id}`} transform={flip ? "matrix(-1 0 0 1 240 0)" : undefined} />
            </svg>
          ))}
        </motion.div>
      ))}
    </>
  );
}
