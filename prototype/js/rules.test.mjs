// Uji mesin aturan: node prototype/js/rules.test.mjs
import { createRequire } from "node:module";
import assert from "node:assert/strict";
const require = createRequire(import.meta.url);
const R = require("./rules.js");

const cases = [
  ["Nur Hidayah", "Nur Hidayah", "cocok"],
  ["nur  hidayah", "Nur Hidayah", "cocok"],
  ["Nurhidayah", "Nur Hidayah", "spasi"],
  ["Soemantri", "Sumantri", "ejaan"],
  ["Hidajat", "Hidayat", "ejaan"],
  ["Djoko Susilo", "Joko Susilo", "ejaan"],
  ["M. Rizki", "Muhammad Rizki", "singkatan"],
  ["Nur Hidayat", "Nur Hidayah", "huruf"],
  ["Muhamad Rizki", "Muhammad Rizki", "huruf"],
  ["Dewi Ayu Lestari", "Dewi Lestari", "kata"],
  ["Dewi Lestari", "Dewi Ayu Lestari", "kata"],
  ["Siti Rahmawati", "Nur Hidayah", "beda-jauh"]
];
for (const [t, r, want] of cases) {
  assert.equal(R.classify(t, r), want, `${t} vs ${r}`);
}

// Skenario A juri: KTP hilang spasi, Ijazah salah huruf -> pembetulan, Dukcapil lalu Sekolah.
let d = R.diagnose({ akta: "Nur Hidayah", kk: "Nur Hidayah", ktp: "Nurhidayah", ijazah: "Nur Hidayat", bpjs: "" });
assert.equal(d.reference, "akta");
assert.equal(d.path, "pembetulan");
assert.deepEqual(d.steps.map((s) => s.office), ["dukcapil", "sekolah"]);
assert.deepEqual(d.summary, { present: 4, matching: 2, off: 2 });

// Skenario B juri: beda kata -> warga harus memilih dulu.
d = R.diagnose({ akta: "Dewi Lestari", kk: "Dewi Lestari", ktp: "Dewi Lestari", ijazah: "Dewi Ayu Lestari", bpjs: "Dewi Ayu Lestari" });
assert.equal(d.needs, "pilih-nama");
assert.equal(d.path, null);
d = R.diagnose({ akta: "Dewi Lestari", kk: "Dewi Lestari", ktp: "Dewi Lestari", ijazah: "Dewi Ayu Lestari", bpjs: "Dewi Ayu Lestari" }, { choice: "ubah-acuan" });
assert.equal(d.path, "perubahan");
assert.deepEqual(d.steps.map((s) => s.office), ["pn", "dukcapil", "sekolah", "bpjs"]);
d = R.diagnose({ akta: "Dewi Lestari", kk: "Dewi Lestari", ktp: "Dewi Lestari", ijazah: "Dewi Ayu Lestari", bpjs: "Dewi Ayu Lestari" }, { choice: "ikuti-acuan" });
assert.equal(d.path, "pembetulan");
assert.deepEqual(d.steps.map((s) => s.office), ["sekolah", "bpjs"]);

// Dokumen orang lain -> konfirmasi pemilik, tanpa langkah.
d = R.diagnose({ akta: "Nur Hidayah", kk: "Nur Hidayah", ktp: "Nur Hidayah", ijazah: "", bpjs: "Siti Rahmawati" });
assert.equal(d.needs, "konfirmasi-pemilik");
assert.equal(d.steps.length, 0);
d = R.diagnose({ akta: "Nur Hidayah", kk: "Nur Hidayah", ktp: "Nur Hidayah", ijazah: "", bpjs: "Siti Rahmawati" }, { owner: "ya" });
assert.equal(d.needs, null);
assert.deepEqual(d.steps.map((s) => s.office), ["bpjs"]);

// Semua selaras.
d = R.diagnose({ akta: "Nur Hidayah", kk: "Nur Hidayah", ktp: "Nur Hidayah", ijazah: "Nur Hidayah", bpjs: "Nur Hidayah" });
assert.equal(d.path, "selaras");

// KK dan KTP salah -> satu langkah Dukcapil, KK sebelum KTP.
d = R.diagnose({ akta: "Muhammad Rizki", kk: "Muhamad Rizki", ktp: "Muhamad Rizki", ijazah: "", bpjs: "" });
assert.deepEqual(d.steps[0].docs, ["kk", "ktp"]);

// Penjajaran: spasi yang hilang menjadi sel 'gap'.
const cells = R.align("NURHIDAYAH", "NUR HIDAYAH");
assert.equal(cells.filter((c) => c.st === "gap").length, 1);
assert.equal(cells.find((c) => c.st === "gap").ref, " ");

// Ejaan lama di ijazah -> hanya sekolah.
d = R.diagnose({ akta: "Muhammad Hidayat", kk: "Muhammad Hidayat", ktp: "Muhammad Hidayat", ijazah: "Moehammad Hidajat", bpjs: "Muhammad Hidayat" });
assert.equal(d.rows.find((x) => x.doc.id === "ijazah").kind, "ejaan");
assert.deepEqual(d.steps.map((s) => s.office), ["sekolah"]);

// Format Permendagri 73/2022.
const f = R.validateFormat("Hidayah");
assert.equal(f.find((x) => x.id === "kata").ok, false);
assert.equal(R.validateFormat("M. Rizki").find((x) => x.id === "singkatan").ok, false);
assert.equal(R.validateFormat("A".repeat(61) + " B").find((x) => x.id === "panjang").ok, false);

console.log("rules: semua uji lulus");
