/*
 * Satu Nama — mesin aturan diagnosis (rule-based, deterministik, berjalan di browser).
 * Port TypeScript dari prototype/js/rules.js. Tidak ada data yang dikirim ke server.
 * Modul ini murni: tanpa React, Next.js, window, document, atau fetch.
 *
 * Jalur:
 *   pembetulan — kesalahan redaksional; diurus di Dukcapil/instansi penerbit tanpa sidang
 *   perubahan  — perubahan nama substantif; perlu penetapan Pengadilan Negeri, lalu dicatat Dukcapil
 *                (UU 23/2006 Pasal 52: dilaporkan paling lambat 30 hari sejak salinan penetapan diterima)
 */

export type DocId = "akta" | "kk" | "ktp" | "ijazah" | "bpjs";
export type OfficeKind = "dukcapil" | "sekolah" | "pn" | "bpjs" | "mpp";
export type Kind = "cocok" | "spasi" | "ejaan" | "singkatan" | "huruf" | "kata" | "beda-jauh";
export type Path = "pembetulan" | "perubahan" | "selaras";
export type Needs = "konfirmasi-pemilik" | "pilih-nama";
export type CellState = "same" | "sub" | "ins" | "gap";

export interface DocDef {
  id: DocId;
  label: string;
  short: string;
  office: OfficeKind;
}

export interface Cell {
  ch: string;
  st: CellState;
  ref: string;
}

export interface Row {
  doc: DocDef;
  name: string;
  isReference?: boolean;
  kind: Kind | null;
  redaksional?: boolean;
  cells: Cell[];
}

export interface Step {
  office: OfficeKind;
  docs: DocId[];
  task: string;
}

export type Names = Partial<Record<DocId, string>>;

export interface DiagnoseOptions {
  choice?: "ikuti-acuan" | "ubah-acuan";
  owner?: "ya";
}

export interface Diagnosis {
  reference: DocId | null;
  referenceName?: string;
  rows: Row[];
  path: Path | null;
  needs: Needs | null;
  steps: Step[];
  summary: { present: number; matching: number; off: number } | null;
  /** R1: Akta dan KK sama-sama diisi tetapi berbeda. */
  guardrail: "acuan-tidak-selaras" | null;
  /** R1: selisih Akta–KK bukan salah tulis (kata / beda-jauh); sarankan Posbakum/LBH. */
  sarankanKonsultasi: boolean;
}

export const DOCS: DocDef[] = [
  { id: "akta", label: "Akta Kelahiran", short: "Akta", office: "dukcapil" },
  { id: "kk", label: "Kartu Keluarga", short: "KK", office: "dukcapil" },
  { id: "ktp", label: "KTP-el", short: "KTP", office: "dukcapil" },
  { id: "ijazah", label: "Ijazah", short: "Ijazah", office: "sekolah" },
  { id: "bpjs", label: "BPJS Kesehatan", short: "BPJS", office: "bpjs" },
];

// Urutan acuan: Akta adalah dasar pencatatan nama; bila kosong, KK; lalu KTP-el.
const REFERENCE_ORDER: DocId[] = ["akta", "kk", "ktp"];

export const KIND_LABEL: Record<Kind, string> = {
  cocok: "Cocok",
  spasi: "Spasi",
  ejaan: "Ejaan lama",
  singkatan: "Disingkat",
  huruf: "Salah huruf",
  kata: "Beda kata",
  "beda-jauh": "Beda jauh",
};

const REDAKSIONAL: Partial<Record<Kind, true>> = { spasi: true, ejaan: true, singkatan: true, huruf: true };

export function tidy(name: string | null | undefined): string {
  return String(name ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .toUpperCase();
}

function noSpace(s: string): string {
  return s.replace(/\s/g, "");
}

// Ejaan lama -> ejaan baru (EYD). Urutan penting: gugus dua huruf dulu.
function canonSpelling(s: string, mapJtoY: boolean): string {
  let out = s.replace(/OE/g, "U").replace(/TJ/g, "C").replace(/SJ/g, "SY").replace(/NJ/g, "NY").replace(/CH/g, "KH");
  // "DJ" -> "J" harus sebelum J -> Y agar "DJOKO" tidak menjadi "DYOKO".
  out = out.replace(/DJ/g, "\u0000");
  if (mapJtoY) out = out.replace(/J/g, "Y");
  return out.replace(/\u0000/g, "J");
}

export function levenshtein(a: string, b: string): number {
  const n = b.length;
  let prev: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  let cur: number[] = new Array<number>(n + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    cur[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
      cur[j] = Math.min(prev[j]! + 1, cur[j - 1]! + 1, prev[j - 1]! + cost);
    }
    [prev, cur] = [cur, prev];
  }
  return prev[n]!;
}

/*
 * Penjajaran huruf untuk tampilan: setiap sel milik nama yang diperiksa (target) diberi status
 *   same | sub (huruf diganti) | ins (huruf tambahan) | gap (huruf acuan yang hilang di target)
 * Spasi diperlakukan sebagai karakter biasa sehingga spasi yang hilang tampil sebagai sel bertanda.
 */
export function align(target: string, ref: string): Cell[] {
  const a = target;
  const b = ref;
  const m = a.length;
  const n = b.length;
  const d: number[][] = [];
  for (let i = 0; i <= m; i++) {
    d[i] = new Array<number>(n + 1).fill(0);
    d[i]![0] = i;
  }
  for (let j = 0; j <= n; j++) d[0]![j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
      d[i]![j] = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + cost);
    }
  }
  const cells: Cell[] = [];
  let i = m;
  let j = n;
  while (i > 0 || j > 0) {
    const same = a.charAt(i - 1) === b.charAt(j - 1);
    if (i > 0 && j > 0 && d[i]![j] === d[i - 1]![j - 1]! + (same ? 0 : 1)) {
      cells.push({ ch: a.charAt(i - 1), st: same ? "same" : "sub", ref: b.charAt(j - 1) });
      i--;
      j--;
    } else if (i > 0 && d[i]![j] === d[i - 1]![j]! + 1) {
      cells.push({ ch: a.charAt(i - 1), st: "ins", ref: "" });
      i--;
    } else {
      cells.push({ ch: "", st: "gap", ref: b.charAt(j - 1) });
      j--;
    }
  }
  return cells.reverse();
}

function isAbbreviationOf(shortWord: string, longWord: string): boolean {
  const s = shortWord.replace(/\.$/, "");
  return s.length >= 1 && s.length <= 3 && longWord.length > s.length && longWord.indexOf(s) === 0;
}

function isSubsequence(small: string[], big: string[]): boolean {
  if (small.length >= big.length) return false;
  let p = 0;
  for (let q = 0; q < big.length && p < small.length; q++) if (big[q] === small[p]) p++;
  return p === small.length;
}

export function classify(target: string, ref: string): Kind | null {
  const t = tidy(target);
  const r = tidy(ref);
  if (!t || !r) return null;
  if (t === r) return "cocok";
  if (noSpace(t) === noSpace(r)) return "spasi";
  if (canonSpelling(t, false) === canonSpelling(r, false) || canonSpelling(t, true) === canonSpelling(r, true)) return "ejaan";

  const tw = t.split(" ");
  const rw = r.split(" ");
  if (tw.length === rw.length) {
    let abbrev = false;
    let ok = true;
    for (let k = 0; k < tw.length; k++) {
      const a = tw[k]!;
      const b = rw[k]!;
      if (a === b) continue;
      if (isAbbreviationOf(a, b) || isAbbreviationOf(b, a)) {
        abbrev = true;
        continue;
      }
      ok = false;
      break;
    }
    if (ok && abbrev) return "singkatan";
  }

  const dist = levenshtein(noSpace(t), noSpace(r));
  if (dist <= 2 && Math.abs(tw.length - rw.length) <= 1) return "huruf";

  // Satu daftar kata berisi seluruh kata daftar lain (urutan sama) -> kata ditambah/hilang.
  if (isSubsequence(tw, rw) || isSubsequence(rw, tw)) return "kata";

  const longest = Math.max(noSpace(t).length, noSpace(r).length);
  if (dist / longest <= 0.25) return "huruf";
  return "beda-jauh";
}

export interface FormatCheck {
  id: "kata" | "panjang" | "singkatan" | "tanda";
  label: string;
  ok: boolean;
  value: string;
}

/*
 * Aturan format nama (Permendagri No. 73 Tahun 2022): paling sedikit 2 kata,
 * paling banyak 60 huruf termasuk spasi, tidak disingkat, tanpa angka dan tanda baca.
 * Berlaku untuk pencatatan nama baru; dokumen lama tetap sah.
 */
export function validateFormat(name: string): FormatCheck[] {
  const t = String(name ?? "").replace(/\s+/g, " ").trim();
  const words = t ? t.split(" ") : [];
  return [
    { id: "kata", label: "Paling sedikit 2 kata", ok: words.length >= 2, value: `${words.length} kata` },
    { id: "panjang", label: "Paling banyak 60 huruf termasuk spasi", ok: t.length > 0 && t.length <= 60, value: `${t.length}/60` },
    { id: "singkatan", label: "Tidak disingkat", ok: !words.some((w) => /^[A-Za-z]{1,2}\.$/.test(w)), value: "" },
    { id: "tanda", label: "Tanpa angka dan tanda baca", ok: !/[0-9.,!?;:()"/\\]/.test(t), value: "" },
  ];
}

function pickReference(names: Names): DocId | null {
  for (const id of REFERENCE_ORDER) if (tidy(names[id])) return id;
  for (const doc of DOCS) if (tidy(names[doc.id])) return doc.id;
  return null;
}

export function shortOf(id: DocId): string {
  return DOCS.find((d) => d.id === id)?.short ?? id;
}

function rowsHas(rows: Row[], id: DocId): boolean {
  return rows.some((r) => r.doc.id === id && r.name);
}

function buildSteps(rows: Row[], ref: DocId, path: Path | null): Step[] {
  if (path === "selaras" || !path) return [];
  const offIds = rows.filter((r) => r.name && r.kind !== "cocok").map((r) => r.doc.id);
  const steps: Step[] = [];

  if (path === "perubahan") {
    steps.push({ office: "pn", docs: [ref], task: "Permohonan penetapan ganti nama" });
    // Setelah penetapan, Dukcapil mencatat perubahan pada Akta, lalu KK dan KTP-el mengikuti.
    steps.push({
      office: "dukcapil",
      docs: (["akta", "kk", "ktp"] as DocId[]).filter((d) => rowsHas(rows, d)),
      task: "Catat perubahan nama (maks. 30 hari setelah penetapan)",
    });
    if (rowsHas(rows, "ijazah")) steps.push({ office: "sekolah", docs: ["ijazah"], task: "Surat keterangan perubahan nama pada ijazah" });
    if (rowsHas(rows, "bpjs")) steps.push({ office: "bpjs", docs: ["bpjs"], task: "Perbarui data peserta" });
    return steps;
  }

  const order: DocId[] = ["akta", "kk", "ktp"];
  const dukcapilDocs = offIds.filter((id) => order.includes(id)).sort((a, b) => order.indexOf(a) - order.indexOf(b));
  if (dukcapilDocs.length) {
    // KK dibetulkan lebih dulu; KTP-el dicetak ulang dari data KK yang benar.
    steps.push({ office: "dukcapil", docs: dukcapilDocs, task: `Pembetulan ${dukcapilDocs.map(shortOf).join(" + ")}` });
  }
  if (offIds.includes("ijazah")) steps.push({ office: "sekolah", docs: ["ijazah"], task: "Surat Keterangan Kesalahan Penulisan Ijazah" });
  if (offIds.includes("bpjs")) steps.push({ office: "bpjs", docs: ["bpjs"], task: "Sesuaikan nama peserta dengan NIK" });
  return steps;
}

/**
 * diagnose(names, opts)
 *   names: { akta, kk, ktp, ijazah, bpjs } — string boleh kosong (dokumen tidak dimiliki)
 *   opts.choice: "ikuti-acuan" | "ubah-acuan" — jawaban warga bila ada selisih "kata"
 *   opts.owner:  "ya" — warga memastikan dokumen yang namanya jauh berbeda memang miliknya
 */
export function diagnose(names: Names, opts: DiagnoseOptions = {}): Diagnosis {
  const ref = pickReference(names);
  if (!ref) {
    return { reference: null, rows: [], path: null, needs: null, steps: [], summary: null, guardrail: null, sarankanKonsultasi: false };
  }
  const refName = tidy(names[ref]);

  const rows: Row[] = DOCS.map((doc) => {
    const v = tidy(names[doc.id]);
    if (!v) return { doc, name: "", kind: null, cells: [] };
    const kind: Kind | null = doc.id === ref ? "cocok" : classify(v, refName);
    return {
      doc,
      name: v,
      isReference: doc.id === ref,
      kind,
      redaksional: kind ? !!REDAKSIONAL[kind] : false,
      cells: align(v, refName),
    };
  });

  const present = rows.filter((r) => r.name);
  const off = present.filter((r) => r.kind !== "cocok");
  const hasFar = off.some((r) => r.kind === "beda-jauh");
  const hasWord = off.some((r) => r.kind === "kata");

  let needs: Needs | null = null;
  if (hasFar && opts.owner !== "ya") needs = "konfirmasi-pemilik";
  else if (hasWord && !opts.choice) needs = "pilih-nama";

  let path: Path | null = null;
  if (!off.length) path = "selaras";
  else if (hasWord && opts.choice === "ubah-acuan") path = "perubahan";
  else if (!needs) path = "pembetulan";

  // R1 (plan/03 §7, keputusan K-06): Akta dan KK harus selaras dulu sebelum dokumen lain.
  const kkRow = rows.find((r) => r.doc.id === "kk");
  const guardrailOn = ref === "akta" && !!kkRow?.name && kkRow.kind !== "cocok";

  return {
    reference: ref,
    referenceName: refName,
    rows,
    path,
    needs,
    steps: needs ? [] : buildSteps(rows, ref, path),
    summary: { present: present.length, matching: present.length - off.length, off: off.length },
    guardrail: guardrailOn ? "acuan-tidak-selaras" : null,
    sarankanKonsultasi: guardrailOn && (kkRow?.kind === "kata" || kkRow?.kind === "beda-jauh"),
  };
}

/** R3: skor keselarasan "x dari y cocok" (acuan ikut dihitung). */
export function skor(d: Diagnosis): { cocok: number; total: number } {
  return d.summary ? { cocok: d.summary.matching, total: d.summary.present } : { cocok: 0, total: 0 };
}

/**
 * R4: Rute Hemat 1 Lokasi. Bila rute memuat Dukcapil dan BPJS dan kota punya MPP dengan kedua loket,
 * keduanya diganti satu langkah MPP di posisi langkah Dukcapil. Langkah PN tetap pertama.
 */
export function gabungMpp(steps: Step[], loketMpp: OfficeKind[] | null): Step[] {
  if (!loketMpp || !loketMpp.includes("dukcapil") || !loketMpp.includes("bpjs")) return steps;
  const di = steps.findIndex((s) => s.office === "dukcapil");
  const bi = steps.findIndex((s) => s.office === "bpjs");
  if (di === -1 || bi === -1) return steps;
  const d = steps[di]!;
  const b = steps[bi]!;
  const mpp: Step = { office: "mpp", docs: [...d.docs, ...b.docs], task: `${d.task} + ${b.task}` };
  return steps.filter((_, k) => k !== bi).map((s, k) => (k === di ? mpp : s));
}

/** Tambah n hari kerja (Senin–Jumat), sama seperti addWorkdays di prototipe. Libur nasional belum dihitung. */
export function tambahHariKerja(dari: Date, n: number): Date {
  const d = new Date(dari.getFullYear(), dari.getMonth(), dari.getDate());
  let added = 0;
  while (added < n) {
    d.setDate(d.getDate() + 1);
    const w = d.getDay();
    if (w !== 0 && w !== 6) added++;
  }
  return d;
}

/**
 * R5: perkiraan selesai = hari ini + jumlah batas atas waktu proses resmi tiap langkah, dalam hari kerja.
 * null bila ada langkah Pengadilan Negeri (waktunya tidak bisa diperkirakan).
 */
export function perkiraanSelesai(hariIni: Date, steps: Step[], slaMax: Partial<Record<OfficeKind, number | null>>): Date | null {
  if (!steps.length || steps.some((s) => s.office === "pn")) return null;
  let total = 0;
  for (const s of steps) {
    const v = slaMax[s.office];
    if (v == null) return null;
    total += v;
  }
  return tambahHariKerja(hariIni, total);
}
