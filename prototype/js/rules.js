/*
 * Satu Nama — mesin aturan diagnosis (rule-based, deterministik, berjalan di browser).
 * Tidak ada data yang dikirim ke server. Semua fungsi murni sehingga mudah diuji (lihat prototype/js/rules.test.mjs).
 *
 * Jenis selisih per dokumen terhadap dokumen acuan:
 *   cocok      — sama persis setelah dirapikan (spasi ganda, huruf besar/kecil)
 *   spasi      — hanya beda spasi ("Nur Hidayah" vs "Nurhidayah")
 *   ejaan      — beda ejaan lama/baru (oe/u, dj/j, tj/c, j/y, sj/sy, nj/ny, ch/kh)
 *   singkatan  — satu kata disingkat ("M. Rizki" vs "Muhammad Rizki")
 *   huruf      — salah ketik 1–2 huruf
 *   kata       — ada kata yang ditambah/hilang ("Dewi Lestari" vs "Dewi Ayu Lestari")
 *   beda-jauh  — nama berbeda jauh; kemungkinan dokumen orang lain atau perubahan nama
 *
 * Jalur:
 *   pembetulan — kesalahan redaksional; diurus di Dukcapil/instansi penerbit tanpa sidang
 *   perubahan  — perubahan nama substantif; perlu penetapan Pengadilan Negeri, lalu dicatat Dukcapil
 *                (UU 23/2006 Pasal 52: dilaporkan paling lambat 30 hari sejak salinan penetapan diterima)
 */
(function (root) {
  "use strict";

  var DOCS = [
    { id: "akta", label: "Akta Kelahiran", short: "Akta", office: "dukcapil" },
    { id: "kk", label: "Kartu Keluarga", short: "KK", office: "dukcapil" },
    { id: "ktp", label: "KTP-el", short: "KTP", office: "dukcapil" },
    { id: "ijazah", label: "Ijazah", short: "Ijazah", office: "sekolah" },
    { id: "bpjs", label: "BPJS Kesehatan", short: "BPJS", office: "bpjs" }
  ];

  // Urutan acuan: Akta adalah dasar pencatatan nama; bila kosong, KK; lalu KTP-el.
  var REFERENCE_ORDER = ["akta", "kk", "ktp"];

  var KIND_LABEL = {
    cocok: "Cocok",
    spasi: "Spasi",
    ejaan: "Ejaan lama",
    singkatan: "Disingkat",
    huruf: "Salah huruf",
    kata: "Beda kata",
    "beda-jauh": "Beda jauh"
  };

  var REDAKSIONAL = { spasi: true, ejaan: true, singkatan: true, huruf: true };

  function tidy(name) {
    return String(name || "")
      .replace(/\s+/g, " ")
      .trim()
      .toUpperCase();
  }

  function noSpace(s) {
    return s.replace(/\s/g, "");
  }

  // Ejaan lama -> ejaan baru (EYD). Urutan penting: gugus dua huruf dulu.
  function canonSpelling(s, mapJtoY) {
    var out = s
      .replace(/OE/g, "U")
      .replace(/TJ/g, "C")
      .replace(/SJ/g, "SY")
      .replace(/NJ/g, "NY")
      .replace(/CH/g, "KH");
    // "DJ" -> "J" harus sebelum J -> Y agar "DJOKO" tidak menjadi "DYOKO".
    out = out.replace(/DJ/g, "\u0000");
    if (mapJtoY) out = out.replace(/J/g, "Y");
    return out.replace(/\u0000/g, "J");
  }

  function levenshtein(a, b) {
    var m = a.length, n = b.length, i, j;
    var prev = new Array(n + 1), cur = new Array(n + 1);
    for (j = 0; j <= n; j++) prev[j] = j;
    for (i = 1; i <= m; i++) {
      cur[0] = i;
      for (j = 1; j <= n; j++) {
        var cost = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      }
      var t = prev; prev = cur; cur = t;
    }
    return prev[n];
  }

  /*
   * Penjajaran huruf untuk tampilan: setiap sel milik nama yang diperiksa (target) diberi status
   *   same | sub (huruf diganti) | ins (huruf tambahan) | gap (huruf acuan yang hilang di target)
   * Spasi diperlakukan sebagai karakter biasa sehingga spasi yang hilang tampil sebagai sel kosong bertanda.
   */
  function align(target, ref) {
    var a = target, b = ref, m = a.length, n = b.length, i, j;
    var d = [];
    for (i = 0; i <= m; i++) { d[i] = new Array(n + 1); d[i][0] = i; }
    for (j = 0; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) {
      for (j = 1; j <= n; j++) {
        var cost = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      }
    }
    var cells = [];
    i = m; j = n;
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1)) {
        cells.push({ ch: a.charAt(i - 1), st: a.charAt(i - 1) === b.charAt(j - 1) ? "same" : "sub", ref: b.charAt(j - 1) });
        i--; j--;
      } else if (i > 0 && d[i][j] === d[i - 1][j] + 1) {
        cells.push({ ch: a.charAt(i - 1), st: "ins", ref: "" });
        i--;
      } else {
        cells.push({ ch: "", st: "gap", ref: b.charAt(j - 1) });
        j--;
      }
    }
    return cells.reverse();
  }

  function isAbbreviationOf(shortWord, longWord) {
    var s = shortWord.replace(/\.$/, "");
    return s.length >= 1 && s.length <= 3 && longWord.length > s.length && longWord.indexOf(s) === 0;
  }

  function classify(target, ref) {
    var t = tidy(target), r = tidy(ref);
    if (!t || !r) return null;
    if (t === r) return "cocok";
    if (noSpace(t) === noSpace(r)) return "spasi";
    if (canonSpelling(t, false) === canonSpelling(r, false) || canonSpelling(t, true) === canonSpelling(r, true)) return "ejaan";

    var tw = t.split(" "), rw = r.split(" ");
    if (tw.length === rw.length) {
      var abbrev = false, ok = true;
      for (var k = 0; k < tw.length; k++) {
        if (tw[k] === rw[k]) continue;
        if (isAbbreviationOf(tw[k], rw[k]) || isAbbreviationOf(rw[k], tw[k])) { abbrev = true; continue; }
        ok = false; break;
      }
      if (ok && abbrev) return "singkatan";
    }

    var dist = levenshtein(noSpace(t), noSpace(r));
    if (dist <= 2 && Math.abs(tw.length - rw.length) <= 1) return "huruf";

    // Satu daftar kata berisi seluruh kata daftar lain (urutan sama) -> kata ditambah/hilang.
    if (isSubsequence(tw, rw) || isSubsequence(rw, tw)) return "kata";

    var longest = Math.max(noSpace(t).length, noSpace(r).length);
    if (dist / longest <= 0.25) return "huruf";
    return "beda-jauh";
  }

  function isSubsequence(small, big) {
    if (small.length >= big.length) return false;
    var p = 0;
    for (var q = 0; q < big.length && p < small.length; q++) if (big[q] === small[p]) p++;
    return p === small.length;
  }

  /*
   * Aturan format nama (Permendagri No. 73 Tahun 2022): mudah dibaca, paling sedikit 2 kata,
   * paling banyak 60 huruf termasuk spasi, tidak disingkat, tanpa angka dan tanda baca.
   * Catatan: berlaku untuk pencatatan nama baru; dokumen lama tetap sah.
   */
  function validateFormat(name) {
    var t = String(name || "").replace(/\s+/g, " ").trim();
    var words = t ? t.split(" ") : [];
    return [
      { id: "kata", label: "Paling sedikit 2 kata", ok: words.length >= 2, value: words.length + " kata" },
      { id: "panjang", label: "Paling banyak 60 huruf termasuk spasi", ok: t.length > 0 && t.length <= 60, value: t.length + "/60" },
      { id: "singkatan", label: "Tidak disingkat", ok: !words.some(function (w) { return /^[A-Za-z]{1,2}\.$/.test(w); }), value: "" },
      { id: "tanda", label: "Tanpa angka dan tanda baca", ok: !/[0-9.,!?;:()"\/\\]/.test(t), value: "" }
    ];
  }

  function pickReference(names) {
    for (var i = 0; i < REFERENCE_ORDER.length; i++) {
      if (tidy(names[REFERENCE_ORDER[i]])) return REFERENCE_ORDER[i];
    }
    for (var k = 0; k < DOCS.length; k++) if (tidy(names[DOCS[k].id])) return DOCS[k].id;
    return null;
  }

  /*
   * diagnose(names, opts)
   *   names: { akta, kk, ktp, ijazah, bpjs } — string boleh kosong (dokumen tidak dimiliki)
   *   opts.choice: "ikuti-acuan" | "ubah-acuan" — jawaban warga bila ada selisih "kata"
 *   opts.owner:  "ya" — warga memastikan dokumen yang namanya jauh berbeda memang miliknya
   * Hasil: { reference, rows[], path, needs, steps[], summary }
   */
  function diagnose(names, opts) {
    opts = opts || {};
    var ref = pickReference(names);
    if (!ref) return { reference: null, rows: [], path: null, needs: null, steps: [], summary: null };
    var refName = tidy(names[ref]);

    var rows = DOCS.map(function (doc) {
      var v = tidy(names[doc.id]);
      if (!v) return { doc: doc, name: "", kind: null, cells: [] };
      var kind = doc.id === ref ? "cocok" : classify(v, refName);
      return {
        doc: doc,
        name: v,
        isReference: doc.id === ref,
        kind: kind,
        redaksional: !!REDAKSIONAL[kind],
        cells: align(v, refName)
      };
    });

    var present = rows.filter(function (r) { return r.name; });
    var off = present.filter(function (r) { return r.kind !== "cocok"; });
    var hasFar = off.some(function (r) { return r.kind === "beda-jauh"; });
    var hasWord = off.some(function (r) { return r.kind === "kata"; });

    var needs = null;
    // opts.owner === "ya": warga memastikan dokumen yang jauh berbeda memang miliknya -> dibetulkan di instansi penerbitnya.
    if (hasFar && opts.owner !== "ya") needs = "konfirmasi-pemilik";
    else if (hasWord && !opts.choice) needs = "pilih-nama";

    var path = null;
    if (!off.length) path = "selaras";
    else if (hasWord && opts.choice === "ubah-acuan") path = "perubahan";
    else if (!needs) path = "pembetulan";

    var steps = needs ? [] : buildSteps(rows, ref, path);
    return {
      reference: ref,
      referenceName: refName,
      rows: rows,
      path: path,
      needs: needs,
      steps: steps,
      summary: {
        present: present.length,
        matching: present.length - off.length,
        off: off.length
      }
    };
  }

  function buildSteps(rows, ref, path) {
    if (path === "selaras" || !path) return [];
    var off = rows.filter(function (r) { return r.name && r.kind !== "cocok"; });
    var offIds = off.map(function (r) { return r.doc.id; });
    var steps = [];

    if (path === "perubahan") {
      steps.push({ office: "pn", docs: [ref], task: "Permohonan penetapan ganti nama" });
      // Setelah penetapan, Dukcapil mencatat perubahan pada Akta, lalu KK dan KTP-el mengikuti.
      steps.push({ office: "dukcapil", docs: ["akta", "kk", "ktp"].filter(function (d) { return rowsHas(rows, d); }), task: "Catat perubahan nama (maks. 30 hari setelah penetapan)" });
      if (rowsHas(rows, "ijazah")) steps.push({ office: "sekolah", docs: ["ijazah"], task: "Surat keterangan perubahan nama pada ijazah" });
      if (rowsHas(rows, "bpjs")) steps.push({ office: "bpjs", docs: ["bpjs"], task: "Perbarui data peserta" });
      return steps;
    }

    var dukcapilDocs = offIds.filter(function (id) { return id === "akta" || id === "kk" || id === "ktp"; });
    if (dukcapilDocs.length) {
      // KK dibetulkan lebih dulu; KTP-el dicetak ulang dari data KK yang benar.
      var order = ["akta", "kk", "ktp"];
      dukcapilDocs.sort(function (a, b) { return order.indexOf(a) - order.indexOf(b); });
      steps.push({ office: "dukcapil", docs: dukcapilDocs, task: "Pembetulan " + dukcapilDocs.map(shortOf).join(" + ") });
    }
    if (offIds.indexOf("ijazah") !== -1) steps.push({ office: "sekolah", docs: ["ijazah"], task: "Surat Keterangan Kesalahan Penulisan Ijazah" });
    if (offIds.indexOf("bpjs") !== -1) steps.push({ office: "bpjs", docs: ["bpjs"], task: "Sesuaikan nama peserta dengan NIK" });
    return steps;
  }

  function rowsHas(rows, id) {
    return rows.some(function (r) { return r.doc.id === id && r.name; });
  }

  function shortOf(id) {
    for (var i = 0; i < DOCS.length; i++) if (DOCS[i].id === id) return DOCS[i].short;
    return id;
  }

  var api = {
    DOCS: DOCS,
    KIND_LABEL: KIND_LABEL,
    tidy: tidy,
    classify: classify,
    align: align,
    levenshtein: levenshtein,
    validateFormat: validateFormat,
    diagnose: diagnose,
    shortOf: shortOf
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.SatuNamaRules = api;
})(typeof window !== "undefined" ? window : globalThis);
