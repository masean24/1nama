// Render poster README: sisipkan simbol Open Peeps dari web/public/img/peeps.svg, buka di Edge (Playwright), simpan PNG 2x.
// Pemakaian (dari akar repo): node design/readme/render.mjs
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, unlinkSync } from "node:fs";
import path from "node:path";

const akar = process.cwd();
const require = createRequire(path.join(akar, "web/package.json"));
const { chromium } = require("@playwright/test");

const peeps = readFileSync(path.join(akar, "web/public/img/peeps.svg"), "utf8").replace("<svg ", '<svg style="position:absolute;width:0;height:0" aria-hidden="true" ');
const html = readFileSync(path.join(akar, "design/readme/poster.html"), "utf8").replace("<!--PEEPS-->", peeps);
const sementara = path.join(akar, "design/readme/_poster-render.html");
writeFileSync(sementara, html);

const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 1600, height: 800 }, deviceScaleFactor: 2 });
await page.goto("file:///" + sementara.replace(/\\/g, "/"), { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
const font = await page.evaluate(() => [document.fonts.check('600 64px "Onest"'), document.fonts.check('500 20px "JetBrains Mono"')]);
// Ukur: judul dua baris, tidak ada teks meluber dari panel atau poster.
const ukur = await page.evaluate(() => {
  const h1 = document.querySelector("h1");
  const lh = parseFloat(getComputedStyle(h1).lineHeight);
  const luber = [...document.querySelectorAll(".poster *")].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== "hidden" && e.clientWidth > 0).map((e) => e.className || e.tagName);
  const kiri = document.querySelector(".kiri").getBoundingClientRect();
  const aksi = document.querySelector(".aksi").getBoundingClientRect();
  const kerumunanAtas = document.querySelector(".kerumunan").getBoundingClientRect().top;
  const kanan = [...document.querySelectorAll("[data-ui]")].map((e) => Math.round(e.getBoundingClientRect().bottom));
  const lebarH1 = Math.max(...[...h1.getClientRects()].map((r) => r.right));
  return { barisJudul: Math.round(h1.getBoundingClientRect().height / lh), lebarH1: Math.round(lebarH1), batasKiri: Math.round(kiri.right - 64), aksiBawah: Math.round(aksi.bottom), kerumunanAtas: Math.round(kerumunanAtas), panelBawah: kanan, luber };
});
console.log("font Onest/JetBrains:", font, "ukur:", JSON.stringify(ukur));
await page.screenshot({ path: path.join(akar, "design/readme/satu-nama-header.png"), clip: { x: 0, y: 0, width: 1600, height: 800 } });
await browser.close();
unlinkSync(sementara);
console.log("design/readme/satu-nama-header.png");
