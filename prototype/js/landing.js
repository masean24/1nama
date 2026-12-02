/*
 * Satu Nama — beranda: entrance bertahap per seksi + "Coba dua nama" (memakai mesin aturan yang sama dengan alat).
 * Tanpa JS, semua konten tetap tampil (kelas .js baru dipasang oleh skrip di <head>).
 */
(function () {
  "use strict";
  var R = window.SatuNamaRules;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Tema terang / gelap ----------
  var root = document.documentElement;
  var toggle = document.querySelector("[data-theme-toggle]");
  var label = document.querySelector("[data-theme-label]");
  var metaTheme = document.querySelector('meta[name="theme-color"]');
  function applyTheme(t, save) {
    root.setAttribute("data-theme", t);
    if (toggle) {
      toggle.setAttribute("aria-pressed", String(t === "light"));
      toggle.setAttribute("aria-label", t === "light" ? "Ganti ke mode gelap" : "Ganti ke mode terang");
    }
    if (label) label.textContent = t === "light" ? "Mode gelap" : "Mode terang";
    if (metaTheme) metaTheme.setAttribute("content", t === "light" ? "#f2f3f1" : "#161c1a");
    if (save) { try { localStorage.setItem("satunama.theme", t); } catch (e) { /* mode privat */ } }
  }
  applyTheme(root.getAttribute("data-theme") === "light" ? "light" : "dark", false);
  if (toggle) toggle.addEventListener("click", function () {
    applyTheme(root.getAttribute("data-theme") === "light" ? "dark" : "light", true);
  });

  // ---------- Entrance: judul, lalu teks, lalu gambar, jeda 75ms ----------
  var items = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
  } else {
    var groups = new Map();
    items.forEach(function (el) {
      var sec = el.closest("section, figure.band") || document.body;
      if (!groups.has(sec)) groups.set(sec, []);
      groups.get(sec).push(el);
    });
    groups.forEach(function (els) { els.forEach(function (el, i) { el.style.transitionDelay = (i * 75) + "ms"; }); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        io.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px 200px 0px", threshold: 0 });
    items.forEach(function (el) { io.observe(el); });
    // Pengaman: apa pun yang belum muncul setelah 2,5 detik di layar tetap ditampilkan.
    setTimeout(function () {
      items.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) el.classList.add("in");
      });
    }, 2500);
  }

  // ---------- Coba dua nama ----------
  var form = document.querySelector("[data-try]");
  if (!form || !R) return;
  var outA = document.querySelector("[data-try-a]");
  var outB = document.querySelector("[data-try-b]");
  var verdict = document.querySelector("[data-try-verdict]");

  var VERDICT = {
    cocok: "Sama persis. Tidak ada yang perlu dibetulkan.",
    spasi: "Hanya beda spasi. Ini pembetulan di Dukcapil, tanpa sidang, Rp 0.",
    ejaan: "Beda ejaan lama dan baru. Ini pembetulan, tanpa sidang.",
    singkatan: "Ada kata yang disingkat. Ini pembetulan, tanpa sidang.",
    huruf: "Beda huruf, biasanya salah ketik. Ini pembetulan, tanpa sidang.",
    kata: "Ada kata yang ditambah atau hilang. Pilih nama yang mau dipakai; mengubah akta perlu Pengadilan Negeri.",
    "beda-jauh": "Nama ini jauh berbeda. Pastikan dulu dokumennya memang milikmu."
  };

  function cells(el, list, label) {
    el.setAttribute("aria-label", label);
    el.innerHTML = "";
    list.forEach(function (c) {
      var s = document.createElement("span");
      s.setAttribute("aria-hidden", "true");
      if (c.ch === " " || (c.st === "gap" && c.ref === " ")) s.className = c.st === "same" ? "sp" : "hl";
      else if (c.st !== "same") s.className = "hl";
      s.textContent = c.ch && c.ch !== " " ? c.ch : " ";
      el.appendChild(s);
    });
  }

  function update() {
    var a = R.tidy(form.a.value), b = R.tidy(form.b.value);
    if (!a || !b) {
      outA.textContent = ""; outB.textContent = "";
      verdict.textContent = "Isi kedua nama untuk membandingkan.";
      renderLetter();
      return;
    }
    var refCells = R.align(a, a);
    cells(outA, refCells, "Acuan: " + a);
    cells(outB, R.align(b, a), "Dibandingkan: " + b);
    verdict.textContent = VERDICT[R.classify(b, a)];
    renderLetter();
  }

  // ---------- Simulasi penyuratan ----------
  var paper = document.querySelector("[data-letter]");
  var kitList = document.querySelector("[data-kit]");
  var kitBar = document.querySelector("[data-kit-bar]");
  var kitNote = document.querySelector("[data-kit-note]");
  var L = function (k) { return paper ? paper.querySelector('[data-l="' + k + '"]') : null; };
  var KITS = {
    dukcapil: { title: "Lampiran untuk Sudin Dukcapil", items: ["KTP-el asli", "Kartu Keluarga asli", "Akta Kelahiran asli", "Dokumen pendukung yang memuat nama benar", "Formulir permohonan dari loket"] },
    pn: { title: "Lampiran untuk Pengadilan Negeri", items: ["Fotokopi KTP-el dan KK", "Fotokopi Akta Kelahiran", "Alasan perubahan nama dan buktinya", "Dua orang saksi"] }
  };
  var checked = { dukcapil: { 0: true, 1: true }, pn: {} };
  var currentKit = "dukcapil";
  var MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  function todayLong() { var d = new Date(); return d.getDate() + " " + MONTHS[d.getMonth()] + " " + d.getFullYear(); }
  // Isi baris surat dari potongan teks; bagian bertanda dibungkus <mark> atau <b>. Tidak memakai innerHTML untuk masukan warga.
  function setParts(el, parts) {
    if (!el) return;
    var before = el.textContent;
    el.textContent = "";
    parts.forEach(function (p) {
      if (typeof p === "string") { el.appendChild(document.createTextNode(p)); return; }
      var n = document.createElement(p.mark ? "mark" : "b"); n.textContent = p.text; el.appendChild(n);
    });
    if (before && before !== el.textContent && paper.classList.contains("in")) {
      el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash");
    }
  }
  function renderKit() {
    if (!kitList) return;
    var kit = KITS[currentKit];
    document.querySelector('[data-l="kit-title"]').textContent = kit.title;
    kitList.textContent = "";
    kit.items.forEach(function (it, i) {
      var li = document.createElement("li"), lab = document.createElement("label"), cb = document.createElement("input"), sp = document.createElement("span");
      cb.type = "checkbox"; cb.checked = !!checked[currentKit][i]; cb.setAttribute("data-i", i);
      sp.textContent = it; lab.appendChild(cb); lab.appendChild(sp); li.appendChild(lab); kitList.appendChild(li);
    });
    renderAttachments();
  }
  function renderAttachments() {
    var kit = KITS[currentKit], list = L("att");
    var on = kit.items.filter(function (_, i) { return checked[currentKit][i]; });
    list.textContent = "";
    if (!on.length) { var none = document.createElement("li"); none.className = "none"; none.textContent = "(centang lampiran yang sudah siap)"; list.appendChild(none); }
    on.forEach(function (it) { var li = document.createElement("li"); li.textContent = it; list.appendChild(li); });
    kitBar.style.width = (on.length / kit.items.length * 100) + "%";
    kitNote.textContent = on.length === kit.items.length ? "Semua berkas siap. Surat bisa dicetak." : on.length + " dari " + kit.items.length + " berkas siap.";
  }
  function renderLetter() {
    if (!paper) return;
    var a = R.tidy(form.a.value), b = R.tidy(form.b.value);
    var kind = a && b ? R.classify(b, a) : null;
    var kit = kind === "kata" ? "pn" : "dukcapil";
    if (kit !== currentKit) { currentKit = kit; renderKit(); }
    setParts(L("date"), ["Jakarta, " + todayLong()]);
    setParts(L("name"), [a || "………………"]);
    setParts(L("sign"), ["( " + (a || "………………") + " )"]);
    if (kit === "pn") {
      setParts(L("hal"), ["Hal: Permohonan penetapan perubahan nama"]);
      setParts(L("to"), ["Ketua Pengadilan Negeri Jakarta Timur"]);
      setParts(L("office"), ["Pengadilan Negeri Jakarta Timur"]);
      setParts(L("body"), ["mengajukan permohonan penetapan perubahan nama dari ", { text: a }, " menjadi ", { text: b, mark: true }, ", dengan alasan: ………………"]);
      return;
    }
    setParts(L("to"), ["Kepala Suku Dinas Kependudukan dan Pencatatan Sipil"]);
    setParts(L("office"), ["Sudin Dukcapil Jakarta Timur"]);
    if (!kind) { setParts(L("hal"), ["Hal: Permohonan pembetulan nama"]); setParts(L("body"), ["Isi kedua nama di atas untuk menyusun surat."]); return; }
    if (kind === "cocok") { setParts(L("hal"), ["Hal: (tidak perlu surat)"]); setParts(L("body"), ["Nama di kedua dokumen sudah sama persis: ", { text: a }, ". Tidak ada yang perlu dibetulkan."]); return; }
    if (kind === "beda-jauh") { setParts(L("hal"), ["Hal: (belum bisa disusun)"]); setParts(L("body"), ["Nama ", { text: b, mark: true }, " jauh berbeda dari ", { text: a }, ". Pastikan dulu dokumen itu milikmu sebelum mengajukan surat."]); return; }
    setParts(L("hal"), ["Hal: Permohonan pembetulan nama"]);
    setParts(L("body"), ["mengajukan pembetulan nama pada dokumen yang tertulis ", { text: b, mark: true }, ", seharusnya ", { text: a }, ", sesuai Akta Kelahiran."]);
  }
  if (paper) {
    Array.prototype.forEach.call(paper.querySelectorAll(".paper-line, .paper-list"), function (el, i) { el.style.setProperty("--n", i); });
    kitList.addEventListener("change", function (e) {
      var i = e.target.getAttribute("data-i"); if (i === null) return;
      if (e.target.checked) checked[currentKit][i] = true; else delete checked[currentKit][i];
      renderAttachments();
    });
    renderKit();
  }

  // ---------- Lapor di ponsel ----------
  var phone = document.querySelector(".phone");
  if (phone) {
    var draft = phone.querySelector("[data-ph-draft]");
    var amtGroup = phone.querySelector('[data-ph="amt"]'), amtLabel = phone.querySelector("[data-ph-amt-label]");
    var val = function (g) { var b = phone.querySelector('[data-ph="' + g + '"] [aria-checked="true"]'); return b ? b.getAttribute("data-v") : ""; };
    var month = function () { var d = new Date(); return MONTHS[d.getMonth()] + " " + d.getFullYear(); };
    var renderDraft = function () {
      var kind = val("kind");
      amtGroup.toggleAttribute("data-ph-amt-hidden", kind !== "pungli");
      amtLabel.toggleAttribute("data-ph-amt-hidden", kind !== "pungli");
      var mid = kind === "pungli" ? "Saya diminta membayar " + val("amt") + " di luar tarif resmi (Rp 0)."
        : kind === "lambat" ? "Prosesnya lebih lama dari janji layanan (1–3 hari kerja)."
        : "Layanan selesai sesuai janji dan tanpa biaya tambahan.";
      draft.textContent = "Pada " + month() + " saya mengurus " + val("svc") + " di Sudin Dukcapil Jakarta Timur. " + mid + (kind === "baik" ? " Terima kasih." : " Mohon ditindaklanjuti.");
    };
    var select = function (btn) {
      var group = btn.parentNode;
      Array.prototype.forEach.call(group.children, function (b) { var on = b === btn; b.setAttribute("aria-checked", String(on)); b.tabIndex = on ? 0 : -1; });
      renderDraft();
    };
    Array.prototype.forEach.call(phone.querySelectorAll(".phone-chips"), function (group) {
      Array.prototype.forEach.call(group.children, function (b) { b.tabIndex = b.getAttribute("aria-checked") === "true" ? 0 : -1; });
      group.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) select(b); });
      group.addEventListener("keydown", function (e) {
        var keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
        if (!(e.key in keys)) return;
        e.preventDefault();
        var items = Array.prototype.slice.call(group.children), i = items.indexOf(document.activeElement);
        var next = items[(i + keys[e.key] + items.length) % items.length]; next.focus(); select(next);
      });
    });
    renderDraft();
  }
  form.addEventListener("input", update);
  form.addEventListener("submit", function (e) { e.preventDefault(); });
  update();
})();
