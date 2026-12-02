// Menyusun sprite SVG kerumunan warga (public/img/peeps.svg) dari potongan di public/img/hero/parts.
// Posisi tiap potongan dibaca dari komponen "Peep" di Figma teman (kotak 240x324).
// Warna diganti agar ikut tema: tinta -> currentColor, isi -> var(--peep-fill), aksen -> var(--c-steel).
// Jalankan: node scripts/build-peeps.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const partsDir = join(root, "public/img/hero/parts");

const PEEPS = {
  "01": "body-dress@34.4,128.7,166,159.8 head-bangs@69.7,49.9,108.5,96.7 face-monster@121.5,85.2,42.3,46.5 acc-glasses-3@85.8,90.9,88.2,25.4",
  "02": "body-explaining@40.8,124.6,152.5,157.9 head-no-hair-2@88.5,47.6,80.1,96.6 face-smiling@123.4,88.3,38.9,40.5 fh-goatee-1@128.3,115.6,33.7,31.7",
  "03": "body-hoodie@31.5,127.9,171.8,162.6 head-short-3@81.1,52.4,91.5,92.7 face-smiling@123.4,88.3,38.9,40.5 fh-chin@104.1,106.4,59.6,42.5 acc-glasses-5@91.1,91.3,81.1,24.3",
  "04": "body-button-shirt-1@36.1,128.4,167.3,161.4 head-long@60.6,44.8,126.5,141.4 face-smiling@123.4,88.3,38.9,40.5",
  "05": "body-shirt-and-coat@38.9,126.2,162.6,163.6 head-hat-hip@65.5,41.8,123,105 face-calm@123.6,89,37.8,39.5 fh-goatee-1@128.3,115.6,33.7,31.7 acc-glasses-5@88.7,92.8,83.9,22.8",
  "06": "body-striped-pocket-tee@-19,128.7,247.4,155.1 head-flat-top-long@90.2,37.4,76.8,107.6 face-smiling@123.4,88.3,38.9,40.5",
  "07": "body-tee-1@35.1,128.3,165.5,156.1 head-bantu-knots@80.3,38.7,88.4,106.7 face-smiling@123.4,88.3,38.9,40.5 fh-moustache-5@126.5,113.9,40.6,14.7",
  "08": "body-paper@38.5,128.5,163.2,156.7 head-long-afro@46.9,12.7,154.9,137 face-cute@123.6,89.8,38.3,37.2 fh-goatee-1@128.3,115.6,33.7,31.7 acc-glasses-2@91.5,90.7,82.5,24.9",
  "09": "body-blazer-black-tee@39.1,125,167.2,160.8 head-no-hair-3@74.4,49.9,94.8,94.9 face-happy-grin@122.7,91.1,41.3,43.5 acc-eyepatch@94.9,76.3,66.5,38.6",
  "10": "body-whatever@12.3,130.4,246.1,149.6 head-shaved-2@87.9,34.9,84.4,109.3 face-eyes-closed@121.3,94.5,39.5,34.5 acc-eyepatch@94.9,76.3,66.5,38.6",
  "11": "body-shirt-and-coat@38.9,126.2,162.6,163.6 head-short-4@90.2,41.2,81.2,107.7 face-smiling@123.4,88.3,38.9,40.5 acc-eyepatch@94.9,76.3,66.5,38.6",
  "12": "body-explaining@40.8,124.6,152.5,157.9 head-medium-2@62.5,51.1,115.1,100.7 face-happy-grin@122.7,91.1,41.3,43.5 acc-sunglasses@88.5,92.1,82.8,22.8",
};

function part(name, x, y, w, h) {
  const src = readFileSync(join(partsDir, `${name}.svg`), "utf8");
  const viewBox = /viewBox="([^"]+)"/.exec(src)?.[1];
  const inner = src
    .replace(/^[\s\S]*?<svg[^>]*>/, "")
    .replace(/<\/svg>\s*$/, "")
    .replace(/\sid="[^"]*"/g, "")
    .replace(/fill="#2A3E4B"/gi, 'fill="currentColor"')
    .replace(/stroke="#2A3E4B"/gi, 'stroke="currentColor"')
    .replace(/fill="#F7FBFD"/gi, 'style="fill:var(--peep-fill)"')
    .replace(/fill="#7FA6B8"/gi, 'style="fill:var(--c-steel)"')
    .replace(/\s+/g, " ")
    .trim();
  return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${viewBox}" preserveAspectRatio="none" overflow="visible">${inner}</svg>`;
}

const symbols = Object.entries(PEEPS).map(([id, spec]) => {
  const parts = spec.split(" ").map((p) => {
    const [name, box] = p.split("@");
    const [x, y, w, h] = box.split(",");
    return part(name, x, y, w, h);
  });
  return `<symbol id="peep-${id}" viewBox="0 0 240 324" overflow="visible">${parts.join("")}</symbol>`;
});

const out = `<svg xmlns="http://www.w3.org/2000/svg">${symbols.join("")}</svg>\n`;
writeFileSync(join(root, "public/img/peeps.svg"), out);
console.log(`peeps.svg: ${symbols.length} simbol, ${(out.length / 1024).toFixed(0)} KB`);
