/*
 * Satu Nama — logika layar alat (vanilla JS, tanpa build).
 * Nama warga hanya hidup di memori + sessionStorage tab ini. Tidak ada permintaan jaringan selain ubin peta dan font.
 */
(function () {
  "use strict";
  var R = window.SatuNamaRules;
  var D = window.SatuNamaData;

  // ---------- Status ----------
  var store = {
    get: function (k, fb, area) { try { var v = (area || sessionStorage).getItem("satunama." + k); return v ? JSON.parse(v) : fb; } catch (e) { return fb; } },
    set: function (k, v, area) { try { (area || sessionStorage).setItem("satunama." + k, JSON.stringify(v)); } catch (e) { /* mode privat */ } }
  };
  var state = {
    names: store.get("names", { akta: "", kk: "", ktp: "", ijazah: "", bpjs: "" }),
    choice: store.get("choice", null),
    owner: store.get("owner", null),
    city: store.get("city", "jakarta-timur", localStorage),
    mpp: false,
    active: 0,
    checked: store.get("checked", {}, localStorage),
    localReports: store.get("reports", [], localStorage),
    deadline: store.get("deadline", { purpose: "", date: "" }),
    reportOffice: null
  };

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  }
  function fmt1(n) { return n.toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
  function city() { return D.CITIES[state.city]; }
  function docLabel(id) { for (var i = 0; i < R.DOCS.length; i++) if (R.DOCS[i].id === id) return R.DOCS[i].label; return id; }
  function today() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function longDate(iso) {
    var m = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    var p = (iso || today()).split("-");
    return Number(p[2]) + " " + m[Number(p[1]) - 1] + " " + p[0];
  }

  function diagnosis() {
    return R.diagnose(state.names, { choice: state.choice, owner: state.owner });
  }
  function presentCount() {
    return R.DOCS.filter(function (d) { return R.tidy(state.names[d.id]); }).length;
  }

  // Langkah rute; opsi MPP menggabungkan Dukcapil + BPJS bila keduanya ada.
  function routeSteps(d) {
    var steps = d.steps.map(function (s) { return { office: s.office, docs: s.docs.slice(), task: s.task }; });
    var hasDuk = steps.some(function (s) { return s.office === "dukcapil"; });
    var hasBpjs = steps.some(function (s) { return s.office === "bpjs"; });
    if (state.mpp && hasDuk && hasBpjs) {
      var merged = { office: "mpp", docs: [], task: "" };
      var tasks = [];
      steps = steps.filter(function (s) {
        if (s.office === "dukcapil" || s.office === "bpjs") { merged.docs = merged.docs.concat(s.docs); tasks.push(s.task); return false; }
        return true;
      });
      merged.task = tasks.join(", lalu ") + " (loket Dukcapil dan BPJS di satu gedung)";
      var idx = steps.findIndex(function (s) { return s.office !== "pn"; });
      steps.splice(idx === -1 ? steps.length : idx, 0, merged);
    }
    return steps;
  }
  function officeOf(step) { return city().offices[step.office]; }

  // Tenggat: perkiraan selesai = hari ini + jumlah batas atas janji layanan, dihitung dalam hari kerja Senin–Jumat.
  function addWorkdays(from, n) {
    var d = new Date(from.getFullYear(), from.getMonth(), from.getDate());
    var added = 0;
    while (added < n) { d.setDate(d.getDate() + 1); var w = d.getDay(); if (w !== 0 && w !== 6) added++; }
    return d;
  }
  function shortDate(d) {
    var m = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    return d.getDate() + " " + m[d.getMonth()] + " " + d.getFullYear();
  }
  function deadlineHtml(steps) {
    if (!state.deadline.date || !steps.length) return "";
    var p = state.deadline.date.split("-");
    var due = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    var now = new Date(); now = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var maxDays = steps.reduce(function (a, s) { return a + officeOf(s).sla[1]; }, 0);
    var finish = addWorkdays(now, maxDays);
    var label = "Tenggat" + (state.deadline.purpose ? " " + esc(state.deadline.purpose) : "") + " <b>" + shortDate(due) + "</b>";
    if (due < now) return label + ' <span class="pill pill-bad">Sudah lewat</span>';
    var ok = finish <= due;
    return label + " · perkiraan selesai paling lambat <b>" + shortDate(finish) + '</b> <span class="pill ' + (ok ? "pill-ok" : "pill-bad") + '">' + (ok ? "Keburu" : "Tidak keburu") + "</span>" +
      '<span class="meta">Hari kerja Senin–Jumat, belum termasuk libur nasional.</span>';
  }
  function slaText(o) { return o.sla[0] === o.sla[1] ? o.sla[0] + " hari kerja" : o.sla[0] + "–" + o.sla[1] + " hari kerja"; }

  // Indeks transparansi dihitung dari baris laporan, tidak diketik terpisah.
  function indexFor(cityKey, officeKey) {
    var rows = (D.REPORTS[cityKey + "/" + officeKey] || []).concat(state.localReports.filter(function (r) { return r.key === cityKey + "/" + officeKey; }));
    var n = rows.length;
    if (!n) return { n: 0 };
    var sum = rows.reduce(function (a, r) { return a + r.days; }, 0);
    var notAsked = rows.filter(function (r) { return !r.asked; }).length;
    return { n: n, avg: Math.round((sum / n) * 10) / 10, freePct: Math.round((notAsked / n) * 100) };
  }

  // ---------- Router ----------
  var VIEWS = ["cek", "diagnosis", "rute", "berkas", "lapor"];
  var TITLES = { cek: "Cek nama", diagnosis: "Diagnosis", rute: "Rute & peta", berkas: "Berkas & progres", lapor: "Lapor" };
  function route() {
    var raw = (location.hash || "#cek").slice(1);
    var parts = raw.split("?");
    var view = VIEWS.indexOf(parts[0]) === -1 ? "cek" : parts[0];
    if (parts[1]) {
      var q = new URLSearchParams(parts[1]);
      if (q.get("kantor")) state.reportOffice = q.get("kantor");
    }
    $$("[data-view]").forEach(function (v) {
      var on = v.getAttribute("data-view") === view;
      v.hidden = !on;
      // Satu h1 per dokumen: judul layar aktif menjadi h1, judul layar lain turun menjadi h2.
      var t = v.querySelector(".title-row h1, .title-row h2.screen-title");
      if (t) retag(t, on ? "h1" : "h2");
    });
    $$("[data-nav]").forEach(function (a) {
      if (a.getAttribute("data-nav") === view) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    $("[data-phone-title]").textContent = TITLES[view];
    document.title = TITLES[view] + " — Satu Nama";
    closeMenu();
    render(view);
    var main = $("#main");
    if (document.activeElement && document.activeElement !== document.body) main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  function retag(el, tag) {
    if (el.tagName.toLowerCase() === tag) return;
    var n = document.createElement(tag);
    Array.prototype.forEach.call(el.attributes, function (a) { n.setAttribute(a.name, a.value); });
    n.classList.add("screen-title");
    while (el.firstChild) n.appendChild(el.firstChild);
    el.parentNode.replaceChild(n, el);
  }

  function render(view) {
    renderCount();
    if (view === "cek") renderCompare();
    if (view === "diagnosis") renderDiagnosis();
    if (view === "rute") renderRoute();
    if (view === "berkas") renderBerkas();
    if (view === "lapor") renderLapor();
  }

  function renderCount() {
    var d = diagnosis();
    var el = $("[data-count-off]");
    var off = d.summary ? d.summary.off : 0;
    el.hidden = !(presentCount() >= 2 && off > 0);
    el.textContent = off;
    el.setAttribute("aria-label", off + " dokumen beda");
  }

  // ---------- 1 · Cek ----------
  function buildFields() {
    var wrap = $("[data-fields]");
    wrap.innerHTML = R.DOCS.map(function (doc) {
      var hint = doc.id === "akta" ? "acuan" : doc.id === "bpjs" ? "kartu peserta" : "";
      return '<div class="doc-field"><label for="f-' + doc.id + '">' + esc(doc.label) + (hint ? ' <span class="hint">' + hint + "</span>" : "") + "</label>" +
        '<input id="f-' + doc.id + '" name="' + doc.id + '" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="80" value="' + esc(state.names[doc.id]) + '"></div>';
    }).join("");
    wrap.addEventListener("input", function (e) {
      if (!e.target.name) return;
      state.names[e.target.name] = e.target.value;
      state.choice = null; state.owner = null;
      saveNames();
      renderCompare(); renderCount();
    });
  }
  function saveNames() { store.set("names", state.names); store.set("choice", state.choice); store.set("owner", state.owner); }

  function lettersHtml(row) {
    return '<span class="letters" role="img" aria-label="' + esc(row.name) + '">' + row.cells.map(function (c) {
      if (c.st === "gap") return '<span class="gap" aria-hidden="true">' + (c.ref === " " ? "␣" : "") + "</span>";
      var cls = c.st === "same" ? (c.ch === " " ? "sp" : "") : c.st;
      return '<span class="' + cls + '" aria-hidden="true">' + (c.ch === " " ? "&nbsp;" : esc(c.ch)) + "</span>";
    }).join("") + "</span>";
  }
  function kindPill(row) {
    if (row.isReference) return '<span class="pill pill-neutral">Acuan</span>';
    var cls = row.kind === "cocok" ? "pill-ok" : row.kind === "beda-jauh" || row.kind === "kata" ? "pill-bad" : "pill-warn";
    return '<span class="pill ' + cls + '">' + R.KIND_LABEL[row.kind] + "</span>";
  }

  function renderCompare() {
    var d = diagnosis();
    var box = $("[data-compare]");
    var btn = $("[data-to-diagnosis]");
    if (!d.reference) {
      // Bingkai tetap utuh saat kosong: lima baris dokumen dengan satu kalimat petunjuk.
      box.innerHTML = R.DOCS.map(function (doc) {
        return '<div class="crow"><span class="crow-doc"><b>' + esc(doc.short) + "</b><span>" + (doc.id === "akta" ? "acuan" : "") + '</span></span><span class="crow-empty">Belum diisi</span><span></span></div>';
      }).join("") + '<p class="crow-empty" style="padding-top:12px">Ketik nama di kiri, atau pilih salah satu contoh di atas.</p>';
      $("[data-tally]").textContent = "Isi minimal dua dokumen untuk membandingkan.";
      btn.setAttribute("aria-disabled", "true");
      return;
    }
    box.innerHTML = d.rows.map(function (row) {
      var doc = '<span class="crow-doc"><b>' + esc(row.doc.short) + "</b><span>" + (row.isReference ? "acuan" : "") + "</span></span>";
      if (!row.name) return '<div class="crow">' + doc + '<span class="crow-empty">Tidak diisi</span><span></span></div>';
      return '<div class="crow">' + doc + lettersHtml(row) + kindPill(row) + "</div>";
    }).join("");
    var s = d.summary;
    if (s.present < 2) {
      $("[data-tally]").textContent = "Isi minimal dua dokumen untuk membandingkan.";
      btn.setAttribute("aria-disabled", "true");
    } else {
      $("[data-tally]").innerHTML = "<b>" + s.matching + " dari " + s.present + "</b> dokumen sama dengan " + esc(docLabel(d.reference)) + ".";
      btn.removeAttribute("aria-disabled");
    }
  }

  // ---------- 2 · Diagnosis ----------
  var EXPLAIN = {
    cocok: "Sama dengan acuan.",
    spasi: "Spasi antarkata hilang atau bertambah. Sistem yang mencocokkan teks persis membaca ini sebagai nama orang lain.",
    ejaan: "Ejaan lama (oe, dj, tj, j) dan ejaan baru dibaca sistem sebagai nama berbeda, walau orangnya sama.",
    singkatan: "Ada kata yang disingkat. Nama pada dokumen kependudukan ditulis lengkap tanpa singkatan.",
    huruf: "Ada huruf yang berbeda dari acuan, biasanya salah ketik saat pencatatan.",
    kata: "Ada kata yang ditambah atau hilang dibanding acuan.",
    "beda-jauh": "Nama ini jauh berbeda dari acuan."
  };
  var OFFICE_SHORT = { dukcapil: "Dukcapil", sekolah: "sekolah asal / Sudin Pendidikan", bpjs: "BPJS Kesehatan", pn: "Pengadilan Negeri", mpp: "MPP" };

  function renderDiagnosis() {
    var d = diagnosis();
    var title = $("[data-diag-title]"), sub = $("[data-diag-sub]"), needs = $("[data-needs]");
    var list = $("[data-doc-list]");
    if (!d.reference || d.summary.present < 2) {
      title.textContent = "Belum ada yang dibandingkan";
      sub.textContent = "Isi nama minimal di dua dokumen dulu.";
      needs.hidden = true;
      list.innerHTML = '<li class="empty">Tidak ada dokumen. <a href="#cek">Isi nama</a> untuk melihat diagnosis.</li>';
      fillNext(d, []); fillFormat("");
      return;
    }

    var off = d.rows.filter(function (r) { return r.name && r.kind !== "cocok"; });
    if (d.path === "selaras") {
      title.textContent = "Semua dokumenmu sudah sama.";
      sub.textContent = "Tidak ada yang perlu dibetulkan. Cek lagi setiap kali kamu menerima dokumen baru.";
    } else if (d.needs === "konfirmasi-pemilik") {
      title.textContent = "Ada nama yang jauh berbeda. Pastikan dulu dokumennya milikmu.";
      sub.textContent = "Nama yang sangat berbeda sering berarti data tertukar dengan orang lain.";
    } else if (d.needs === "pilih-nama") {
      title.textContent = "Ada beda kata, bukan sekadar salah tulis.";
      sub.textContent = "Jalurnya bergantung pada nama mana yang ingin kamu pakai.";
    } else if (d.path === "perubahan") {
      title.textContent = "Perubahan nama: mulai dari Pengadilan Negeri.";
      sub.textContent = "Setelah penetapan terbit, laporkan ke Dukcapil paling lambat 30 hari, lalu dokumen lain menyusul.";
    } else {
      title.textContent = off.length + " dokumen perlu dibetulkan, tanpa sidang.";
      sub.textContent = "Ini kesalahan tulis. Pembetulannya diurus di instansi penerbit, dan layanan Dukcapil Rp 0.";
    }

    // Panel keputusan. Pilihan nama tetap tampil setelah dijawab agar warga bisa mengganti pilihannya.
    var wordRows = off.filter(function (r) { return r.kind === "kata"; });
    if (wordRows.length && d.needs !== "konfirmasi-pemilik") {
      var other = wordRows[0];
      needs.hidden = false;
      needs.className = "panel needs";
      needs.innerHTML = '<h2 class="panel-title">Nama mana yang ingin kamu pakai?</h2><p class="muted">Pilihanmu menentukan kantor tujuan.</p>' +
        option("ikuti-acuan", "Ikuti " + esc(docLabel(d.reference)), esc(d.referenceName), "Dokumen yang berbeda disesuaikan dengan acuan. Tanpa sidang.") +
        option("ubah-acuan", "Ubah nama di " + esc(docLabel(d.reference)), esc(other.name), "Ini perubahan nama. Perlu penetapan Pengadilan Negeri lebih dulu.");
      needs.onclick = null;
      needs.onchange = onChoice;
    } else if (d.needs === "konfirmasi-pemilik") {
      var far = off.filter(function (r) { return r.kind === "beda-jauh"; });
      needs.hidden = false;
      needs.className = "panel needs";
      needs.innerHTML = '<h2 class="panel-title">Apakah ini dokumen milikmu?</h2>' +
        far.map(function (r) { return '<p class="muted" style="margin-top:8px">' + esc(r.doc.label) + ": <b>" + esc(r.name) + "</b></p>"; }).join("") +
        '<div class="row-actions"><button type="button" class="btn-primary" data-owner="ya">Ya, milik saya</button><button type="button" class="btn-secondary" data-owner="bukan">Bukan, keluarkan</button></div>';
      needs.onclick = function (e) {
        var b = e.target.closest("[data-owner]");
        if (!b) return;
        if (b.getAttribute("data-owner") === "bukan") {
          far.forEach(function (r) { state.names[r.doc.id] = ""; var inp = $("#f-" + r.doc.id); if (inp) inp.value = ""; });
          state.owner = null;
        } else {
          state.owner = "ya";
        }
        saveNames(); renderDiagnosis(); renderCount();
      };
    } else {
      needs.hidden = true;
      needs.innerHTML = "";
    }

    // Dokumen yang sudah cocok diringkas dalam satu baris agar perhatian jatuh ke yang perlu dibetulkan.
    var same = d.rows.filter(function (r) { return r.name && !r.isReference && r.kind === "cocok"; });
    list.innerHTML = d.rows.filter(function (r) { return r.name && (r.isReference || r.kind !== "cocok"); }).map(function (r) {
      var goto = "";
      if (!r.isReference && r.kind !== "cocok" && d.steps.length) {
        var st = d.steps.filter(function (s) { return s.docs.indexOf(r.doc.id) !== -1; })[0];
        if (st) goto = '<span class="goto">Diurus di ' + esc(OFFICE_SHORT[st.office]) + "</span>";
      }
      var nameHtml = !r.isReference && r.kind !== "cocok" ? lettersHtml(r) : '<span class="name">' + esc(r.name) + "</span>";
      return '<li class="doc-item"><h3>' + esc(r.doc.label) + "</h3>" + kindPill(r) + '<div class="doc-name">' + nameHtml + "</div>" +
        "<p>" + (r.isReference ? "Dipakai sebagai acuan nama." : EXPLAIN[r.kind]) + "</p>" + goto + "</li>";
    }).join("") + (same.length
      ? '<li class="doc-item"><h3>Sudah sama dengan acuan</h3><span class="pill pill-ok">' + same.length + ' cocok</span><p>' + same.map(function (r) { return esc(r.doc.label); }).join(", ") + ". Tidak perlu diurus.</p></li>"
      : "");

    fillNext(d, routeSteps(d));
    var chosen = state.choice === "ubah-acuan" ? (off.filter(function (r) { return r.kind === "kata"; })[0] || {}).name : d.referenceName;
    fillFormat(chosen || d.referenceName);
  }

  function option(value, head, name, desc) {
    return '<label class="option"><span class="head"><input type="radio" name="choice" value="' + value + '"' + (state.choice === value ? " checked" : "") + "> " + head + '</span><p><span class="name" style="font-family:var(--font-letters)">' + name + "</span></p><p>" + desc + "</p></label>";
  }
  function onChoice(e) {
    if (e.target.name !== "choice") return;
    state.choice = e.target.value; saveNames(); renderDiagnosis(); renderCount();
  }

  function fillNext(d, steps) {
    var fig = $("[data-next-figure]"), note = $("[data-next-note]"), btn = $("[data-to-route]");
    if (!steps.length) {
      fig.textContent = d.path === "selaras" ? "Tidak ada" : "—";
      note.textContent = d.path === "selaras" ? "Kamu tidak perlu ke kantor mana pun." : d.needs ? "Jawab pertanyaan di sebelah kiri dulu." : "";
      btn.setAttribute("aria-disabled", "true");
      return;
    }
    btn.removeAttribute("aria-disabled");
    var hasPn = steps.some(function (s) { return s.office === "pn"; });
    var lo = 0, hi = 0;
    steps.forEach(function (s) { var o = officeOf(s); lo += o.sla[0]; hi += o.sla[1]; });
    fig.textContent = steps.length + " kantor · " + (hasPn ? "Rp 0 + panjar perkara" : "Rp 0");
    note.textContent = "Perkiraan " + lo + "–" + hi + " hari kerja bila semua berkas lengkap (janji layanan resmi, data simulasi).";
  }

  var ICON_OK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8.5 3 3 7-7"/></svg>';
  var ICON_NO = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8"/></svg>';
  function fillFormat(name) {
    var ul = $("[data-format]");
    if (!name) { ul.innerHTML = '<li class="empty" style="display:block">Belum ada nama acuan.</li>'; return; }
    ul.innerHTML = '<li style="display:block;margin-bottom:4px"><span style="font-family:var(--font-letters)">' + esc(name) + "</span></li>" +
      R.validateFormat(name).map(function (c) {
        return '<li class="' + (c.ok ? "ok" : "no") + '">' + (c.ok ? ICON_OK : ICON_NO) + "<span>" + esc(c.label) + '<span class="sr-only">' + (c.ok ? " — terpenuhi" : " — belum terpenuhi") + '</span></span><span class="v">' + esc(c.value) + "</span></li>";
      }).join("");
  }

  // ---------- 3 · Rute & peta ----------
  var map = null, layer = null;
  function ensureMap() {
    if (map || !window.L) return map;
    map = L.map($("[data-map]"), { scrollWheelZoom: false, zoomControl: true, attributionControl: true });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);
    layer = L.layerGroup().addTo(map);
    return map;
  }

  function renderRoute() {
    var d = diagnosis();
    var steps = routeSteps(d);
    var title = $("[data-route-title]"), sub = $("[data-route-sub]");
    var hasDuk = d.steps.some(function (s) { return s.office === "dukcapil"; });
    var hasBpjs = d.steps.some(function (s) { return s.office === "bpjs"; });
    $("[data-mpp-wrap]").hidden = !(hasDuk && hasBpjs);
    $("[data-mpp]").checked = state.mpp;

    if (!steps.length) {
      title.textContent = d.path === "selaras" ? "Tidak perlu ke kantor mana pun" : "Rute belum bisa disusun";
      sub.textContent = d.path === "selaras" ? "Semua dokumenmu sudah sama." : "Selesaikan diagnosis dulu.";
      $("[data-steps]").innerHTML = '<li class="empty">Belum ada langkah. <a href="#' + (d.reference ? "diagnosis" : "cek") + '">' + (d.reference ? "Buka diagnosis" : "Isi nama") + "</a>.</li>";
      $("[data-office]").innerHTML = "";
      $("[data-office]").hidden = true;
      drawMap([]);
      return;
    }
    if (state.active >= steps.length) state.active = 0;
    title.textContent = steps.length + " kantor, urut seperti ini";
    sub.textContent = "Mulai dari nomor 1 di " + city().label + ". Tiap langkah memakai dokumen hasil langkah sebelumnya.";
    var dl = $("[data-deadline]"), dlHtml = deadlineHtml(steps);
    dl.hidden = !dlHtml; dl.innerHTML = dlHtml;

    $("[data-steps]").innerHTML = steps.map(function (s, i) {
      var o = officeOf(s), t = D.OFFICE_TYPES[s.office];
      var status = i === 0 ? '<span class="pill pill-ok">Bisa dimulai</span>' : '<span class="pill pill-neutral">Setelah langkah ' + i + "</span>";
      return '<li><button type="button" class="step" data-step="' + i + '" aria-pressed="' + (i === state.active) + '">' +
        '<span class="n">' + (i + 1) + '</span><span><span style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start"><span class="t">' + esc(o.name) + "</span>" + status + "</span>" +
        '<span class="d">' + esc(s.task) + '</span><span class="m">' + slaText(o) + " · " + esc(t.fee) + "</span></span></button></li>";
    }).join("");
    renderOffice(steps);
    drawMap(steps);
  }

  function renderOffice(steps) {
    var box = $("[data-office]");
    var s = steps[state.active];
    if (!s) { box.hidden = true; return; }
    box.hidden = false;
    var o = officeOf(s), t = D.OFFICE_TYPES[s.office];
    var idx = indexFor(state.city, s.office);
    var gmaps = "https://www.google.com/maps/search/?api=1&query=" + o.at[0] + "%2C" + o.at[1];
    var warn = t.free
      ? '<p class="warn-line"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.5 18 17H2z"/><path d="M10 8v4M10 14.5v.5"/></svg><span>Layanan ini gratis. Jika diminta bayar, jangan bayar dan laporkan.</span></p>'
      : '<p class="notice">' + esc(t.feeNote) + "</p>";
    box.innerHTML =
      '<span class="pill pill-neutral">' + (state.active + 1) + " · " + esc(t.label) + "</span>" +
      "<h2>" + esc(o.name) + '</h2><p class="addr">' + esc(o.address) + "</p>" +
      '<dl class="kv"><div><dt>Tarif resmi</dt><dd>' + esc(t.fee) + '</dd></div><div><dt>Waktu proses resmi</dt><dd>' + slaText(o) +
      '</dd></div><div><dt>Jam layanan</dt><dd class="small">' + esc(o.hours) + '</dd></div><div><dt>Layanan daring</dt><dd class="small">' + esc(o.online) + "</dd></div></dl>" +
      warn + indexHtml(idx, o) +
      '<div class="row-actions"><a class="btn-secondary" href="' + gmaps + '" target="_blank" rel="noopener">Buka di Google Maps</a><a class="btn-secondary" href="#lapor?kantor=' + s.office + '">Lapor pengalaman</a></div>' +
      '<p class="fineprint">Lokasi, jam, dan waktu proses: data simulasi prototipe, belum diverifikasi.</p>';
  }

  function indexHtml(idx, o) {
    if (!idx.n) return '<div class="index"><p class="muted">Belum ada laporan warga untuk kantor ini.</p></div>';
    var scale = Math.max(idx.avg, o.sla[1]) * 1.25;
    return '<div class="index"><div class="index-head"><span>Indeks versi warga</span><span class="meta">dari ' + idx.n + " laporan</span></div>" +
      '<div class="index-foot"><span>Rata-rata warga <b style="color:var(--text)">' + fmt1(idx.avg) + " hari</b></span><span>janji resmi " + slaText(o) + "</span></div>" +
      '<div class="track" aria-hidden="true"><span class="fill" style="width:' + (idx.avg / scale * 100).toFixed(1) + '%"></span><span class="tick" style="left:' + (o.sla[1] / scale * 100).toFixed(1) + '%"></span></div>' +
      '<p style="font-size:14px"><b>' + idx.freePct + "%</b> warga tidak diminta bayar di luar tarif</p></div>";
  }

  function drawMap(steps) {
    var el = $("[data-map]");
    if (!window.L) {
      el.innerHTML = '<div class="map-fallback">Peta tidak termuat (offline). Urutan kantor tetap tersedia di daftar.</div>';
      return;
    }
    ensureMap();
    layer.clearLayers();
    setTimeout(function () { map.invalidateSize(); }, 0);
    if (!steps.length) { map.setView(city().center, 12); return; }
    var pts = steps.map(function (s) { return officeOf(s).at; });
    L.polyline(pts, { color: getComputedStyle(document.documentElement).getPropertyValue("--route").trim() || "#1d5fbf", weight: 3, dashArray: "6 6" }).addTo(layer);
    steps.forEach(function (s, i) {
      var cls = "pin" + (i === state.active ? " is-active" : "") + (s.office === "mpp" ? " is-mpp" : "");
      var m = L.marker(officeOf(s).at, {
        icon: L.divIcon({ className: "", html: '<span class="' + cls + '">' + (i + 1) + "</span>", iconSize: [30, 30], iconAnchor: [15, 15] }),
        title: (i + 1) + ". " + officeOf(s).name, keyboard: true
      }).addTo(layer);
      m.on("click", function () { selectStep(i); });
    });
    if (pts.length === 1) map.setView(pts[0], 14);
    else map.fitBounds(L.latLngBounds(pts), { padding: [48, 48], maxZoom: 14 });
  }

  function selectStep(i) {
    state.active = i;
    renderRoute();
  }

  // ---------- 4 · Berkas ----------
  function stepChecklist(s) {
    if (s.office === "mpp") return D.CHECKLIST.dukcapil.concat(D.CHECKLIST.bpjs.filter(function (x) { return D.CHECKLIST.dukcapil.indexOf(x) === -1; }));
    return D.CHECKLIST[s.office] || [];
  }
  function renderBerkas() {
    var d = diagnosis();
    var steps = routeSteps(d);
    var wrap = $("[data-checklists]");
    if (!steps.length) {
      wrap.innerHTML = '<section class="panel"><h2 class="panel-title">Checklist</h2><p class="empty">Belum ada langkah. <a href="#cek">Mulai dari cek nama</a>.</p></section>';
      $("[data-berkas-sub]").textContent = "Checklist muncul setelah diagnosis menemukan langkah.";
      fillProgress(0, 0, steps);
      fillLetter(d, steps);
      return;
    }
    $("[data-berkas-sub]").textContent = "Centang berkas yang sudah kamu siapkan. Centangan tersimpan di perangkat ini saja.";
    var total = 0, done = 0;
    wrap.innerHTML = steps.map(function (s, i) {
      var items = stepChecklist(s);
      return '<section class="panel"><div class="panel-head"><h2 class="panel-title">' + (i + 1) + " · " + esc(officeOf(s).name) + '</h2><span class="meta">' + esc(s.task) + '</span></div><ul class="checklist">' +
        items.map(function (it, k) {
          var key = state.city + "/" + s.office + "/" + k;
          var on = !!state.checked[key];
          total++; if (on) done++;
          return '<li><label><input type="checkbox" data-check="' + esc(key) + '"' + (on ? " checked" : "") + "><span>" + esc(it) + "</span></label></li>";
        }).join("") + "</ul></section>";
    }).join("");
    fillProgress(done, total, steps);
    fillLetter(d, steps);
  }
  function fillProgress(done, total, steps) {
    $("[data-progress-figure]").textContent = done + " dari " + total + " berkas siap";
    var bar = $("[data-progress-bar]");
    bar.setAttribute("aria-valuemax", String(total)); bar.setAttribute("aria-valuenow", String(done));
    bar.firstElementChild.style.width = total ? (done / total * 100) + "%" : "0";
    var note = $("[data-progress-note]");
    if (!steps.length) { note.textContent = ""; return; }
    var first = stepChecklist(steps[0]);
    var left = first.filter(function (_, k) { return !state.checked[state.city + "/" + steps[0].office + "/" + k]; }).length;
    note.textContent = left ? "Lengkapi " + left + " berkas lagi sebelum ke langkah 1." : "Langkah 1 siap dikunjungi.";
  }

  var OFFICE_HEAD = {
    dukcapil: "Kepala Suku Dinas Kependudukan dan Pencatatan Sipil",
    sekolah: "Kepala Sekolah / Kepala Suku Dinas Pendidikan",
    bpjs: "Kepala Kantor Cabang BPJS Kesehatan",
    pn: "Ketua Pengadilan Negeri",
    mpp: "Kepala Suku Dinas Kependudukan dan Pencatatan Sipil"
  };
  function fillLetter(d, steps) {
    var sel = $("[data-letter-office]");
    var ta = $("[data-letter]");
    if (!steps.length) { sel.innerHTML = ""; ta.value = ""; return; }
    var cur = sel.value;
    sel.innerHTML = steps.map(function (s, i) { return '<option value="' + i + '">' + (i + 1) + " · " + esc(D.OFFICE_TYPES[s.office].label) + "</option>"; }).join("");
    if (cur && Number(cur) < steps.length) sel.value = cur;
    var s = steps[Number(sel.value) || 0];
    var o = officeOf(s);
    var refRaw = String(state.names[d.reference] || "").replace(/\s+/g, " ").trim();
    var wrong = d.rows.filter(function (r) { return r.name && s.docs.indexOf(r.doc.id) !== -1 && r.kind !== "cocok"; });
    var isChange = d.path === "perubahan";
    var target = isChange ? String((d.rows.filter(function (r) { return r.kind === "kata"; })[0] || {}).name || "") : refRaw.toUpperCase();
    var hal = s.office === "pn" ? "Permohonan penetapan perubahan nama" : (isChange ? "Pencatatan perubahan nama" : "Permohonan pembetulan nama");
    var lines = [
      "Hal: " + hal,
      "",
      "Kepada Yth.",
      OFFICE_HEAD[s.office] + (s.office === "pn" ? " " + o.name.replace("Pengadilan Negeri ", "") : ""),
      o.name,
      "di tempat",
      "",
      "Dengan hormat,",
      "Saya yang bertanda tangan di bawah ini:",
      "Nama      : " + (isChange ? refRaw.toUpperCase() : target),
      "NIK       : ____________________",
      "Alamat    : ____________________",
      "",
      s.office === "pn"
        ? "mengajukan permohonan penetapan perubahan nama dari \"" + refRaw.toUpperCase() + "\" menjadi \"" + target + "\", dengan alasan: ____________________."
        : "mengajukan " + hal.toLowerCase().replace("permohonan ", "") + " pada dokumen berikut:"
    ];
    if (s.office !== "pn") {
      if (wrong.length) {
        wrong.forEach(function (r) { lines.push("- " + r.doc.label + ": tertulis \"" + r.name + "\", seharusnya \"" + target + "\""); });
      } else {
        s.docs.forEach(function (id) { lines.push("- " + docLabel(id) + ": disesuaikan menjadi \"" + target + "\""); });
      }
      lines.push("", isChange ? "sesuai penetapan Pengadilan Negeri nomor ________ tanggal ________." : "sesuai nama pada " + docLabel(d.reference) + " yang saya lampirkan.");
    }
    lines.push("", "Sebagai kelengkapan, saya lampirkan:");
    stepChecklist(s).forEach(function (it) { lines.push("- " + it); });
    lines.push("", "Demikian permohonan ini saya sampaikan. Atas perhatian Bapak/Ibu, saya ucapkan terima kasih.", "", "Jakarta, " + longDate(), "Hormat saya,", "", "", "( " + (isChange ? refRaw.toUpperCase() : target) + " )");
    ta.value = lines.join("\n");
  }

  // ---------- 5 · Lapor ----------
  function renderLapor() {
    var sel = $("[data-report-office]");
    var offices = city().offices;
    var keys = Object.keys(offices);
    var want = state.reportOffice && offices[state.reportOffice] ? state.reportOffice : (sel.value && offices[sel.value] ? sel.value : keys[0]);
    sel.innerHTML = keys.map(function (k) { return '<option value="' + k + '">' + esc(offices[k].name) + "</option>"; }).join("");
    sel.value = want;
    state.reportOffice = null;
    var form = $("[data-report-form]");
    if (!form.month.value) form.month.value = today().slice(0, 7);
    form.month.max = today().slice(0, 7);
    renderReportSide();
  }
  function monthText(ym) {
    var m = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    var p = (ym || today().slice(0, 7)).split("-");
    return m[Number(p[1]) - 1] + " " + p[0];
  }
  function checkedValue(form, name) { return (form.querySelector("input[name=" + name + "]:checked") || {}).value; }
  function renderReportSide() {
    var form = $("[data-report-form]");
    var key = form.office.value;
    var o = city().offices[key];
    $("[data-report-index]").innerHTML = '<p style="font-weight:700">' + esc(o.name) + "</p>" + indexHtml(indexFor(state.city, key), o);
    var cat = (form.querySelector("input[name=cat]:checked") || {}).value;
    $("[data-amount-wrap]").hidden = cat !== "pungli";
    $("[data-sp4n]").value = sp4nDraft(form, o, cat);
  }
  /*
   * Kronologi dibuat otomatis dari pilihan terstruktur (tanpa cerita bebas, tanpa nama petugas).
   * Warga boleh menambah detail di draf sebelum menyalinnya ke SP4N-LAPOR!; draf tidak disimpan.
   */
  function sp4nDraft(form, o, cat) {
    var judul = cat === "pungli" ? "Permintaan biaya di luar tarif resmi" : cat === "lambat" ? "Proses layanan melebihi waktu yang dijanjikan" : cat === "baik" ? "Apresiasi layanan" : "Pengaduan layanan";
    var service = checkedValue(form, "service");
    var amount = checkedValue(form, "amount");
    var fee = (D.OFFICE_TYPES[form.office.value] || {}).fee;
    var lines = [
      "Judul: " + judul + " di " + o.name,
      "",
      "Pada " + monthText(form.month.value) + " saya mengurus " + (service ? service.charAt(0).toLowerCase() + service.slice(1) : "layanan administrasi kependudukan") + " di " + o.name + " (" + o.address + ").",
      cat === "pungli" ? "Saya diminta membayar " + (amount || "sejumlah uang") + " di luar tarif resmi (" + fee + ")." : null,
      cat === "lambat" ? "Proses berjalan lebih lama dari waktu layanan yang dijanjikan." : null,
      cat === "baik" ? "Layanan selesai sesuai janji dan tanpa biaya tambahan." : null,
      form.days.value !== "" ? "Lama proses yang saya alami: " + form.days.value + " hari kerja (janji layanan: " + slaText(o) + ")." : null,
      "",
      cat === "baik" ? "Terima kasih atas pelayanannya." : "Mohon ditindaklanjuti sesuai standar pelayanan.",
      "Lokasi kejadian: " + o.name + ", " + city().label + "."
    ];
    return lines.filter(function (l) { return l !== null; }).join("\n");
  }
  function onReportSubmit(e) {
    e.preventDefault();
    var form = e.target, err = $("[data-report-error]");
    var cat = checkedValue(form, "cat");
    var key = state.city + "/" + form.office.value;
    var problems = [];
    if (!cat) problems.push("pilih jenis pengalaman");
    if (!checkedValue(form, "service")) problems.push("pilih layanan yang diurus");
    if (cat === "pungli" && !checkedValue(form, "amount")) problems.push("pilih kisaran jumlah yang diminta");
    if (!form.month.value) problems.push("isi bulan kunjungan");
    if (form.days.value === "" || Number(form.days.value) < 0) problems.push("isi lama proses");
    if (state.localReports.some(function (r) { return r.key === key && r.sent === today(); })) problems.push("kamu sudah melapor untuk kantor ini hari ini, coba lagi besok");
    if (problems.length) {
      err.hidden = false;
      err.textContent = "Belum bisa dikirim: " + problems.join(", ") + ".";
      return;
    }
    err.hidden = true;
    state.localReports.push({ key: key, days: Number(form.days.value), asked: cat === "pungli", cat: cat, month: form.month.value, sent: today() });
    store.set("reports", state.localReports, localStorage);
    renderReportSide();
    $("[data-sp4n-stamp]").textContent = "Laporan tercatat (simulasi). Indeks diperbarui.";
  }

  // ---------- Salin ----------
  function copy(text, stampSel) {
    var done = function () { $(stampSel).textContent = "Tersalin"; setTimeout(function () { $(stampSel).textContent = ""; }, 2400); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback);
    else fallback();
    function fallback() {
      var ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); done(); } catch (e2) { $(stampSel).textContent = "Salin manual dari kotak di atas"; }
      document.body.removeChild(ta);
    }
  }

  // Skenario demo: nama + (opsional) tenggat relatif terhadap hari ini, agar tetap masuk akal kapan pun demo dijalankan.
  function loadScenario(sc) {
    state.names = Object.assign({}, sc.names); state.choice = null; state.owner = null; state.active = 0;
    if (sc.deadlineInDays) {
      var d = new Date(); d.setDate(d.getDate() + sc.deadlineInDays);
      state.deadline = { purpose: sc.purpose || "", date: d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0") };
    } else {
      state.deadline = { purpose: "", date: "" };
    }
    store.set("deadline", state.deadline);
    saveNames();
  }

  // ---------- Tema terang / gelap (kunci sama dengan beranda) ----------
  function applyTheme(t, save) {
    document.documentElement.setAttribute("data-theme", t);
    var btn = $("[data-theme-toggle]"), lab = $("[data-theme-label]"), meta = $('meta[name="theme-color"]');
    if (btn) { btn.setAttribute("aria-pressed", String(t === "dark")); btn.setAttribute("aria-label", t === "dark" ? "Ganti ke mode terang" : "Ganti ke mode gelap"); }
    if (lab) lab.textContent = t === "dark" ? "Mode terang" : "Mode gelap";
    if (meta) meta.setAttribute("content", t === "dark" ? "#121715" : "#f2f3f1");
    if (save) { try { localStorage.setItem("satunama.theme", t); } catch (e) { /* mode privat */ } }
  }

  // ---------- Menu ponsel ----------
  function closeMenu() {
    $("#sidebar").classList.remove("is-open");
    $("[data-menu]").setAttribute("aria-expanded", "false");
  }

  // ---------- Wiring ----------
  function init() {
    // Tautan demo juri: app.html?contoh=a#diagnosis mengisi skenario A (lihat docs/06-skenario-demo-juri.md).
    var demo = new URLSearchParams(location.search).get("contoh");
    if (demo && D.SCENARIOS[demo]) loadScenario(D.SCENARIOS[demo]);
    applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light", false);
    $("[data-theme-toggle]").addEventListener("click", function () {
      applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark", true);
    });
    $("[data-city]").value = state.city;
    buildFields();
    $$("[data-scenario]").forEach(function (b) {
      b.addEventListener("click", function () {
        loadScenario(D.SCENARIOS[b.getAttribute("data-scenario")]);
        R.DOCS.forEach(function (doc) { $("#f-" + doc.id).value = state.names[doc.id]; });
        dlf.querySelector("[name=purpose]").value = state.deadline.purpose;
        dlf.querySelector("[name=deadline]").value = state.deadline.date;
        renderCompare(); renderCount();
      });
    });
    var dlf = $("[data-deadline-fields]");
    dlf.querySelector("[name=purpose]").value = state.deadline.purpose;
    dlf.querySelector("[name=deadline]").value = state.deadline.date;
    dlf.querySelector("[name=deadline]").min = today();
    dlf.addEventListener("input", function () {
      state.deadline = { purpose: dlf.querySelector("[name=purpose]").value, date: dlf.querySelector("[name=deadline]").value };
      store.set("deadline", state.deadline);
    });
    $("[data-to-diagnosis]").addEventListener("click", function (e) { if (this.getAttribute("aria-disabled") === "true") e.preventDefault(); });
    $("[data-to-route]").addEventListener("click", function (e) { if (this.getAttribute("aria-disabled") === "true") e.preventDefault(); });
    $("[data-city]").addEventListener("change", function (e) {
      state.city = e.target.value; store.set("city", state.city, localStorage);
      if (map) map.setView(city().center, 12);
      route();
    });
    $("[data-mpp]").addEventListener("change", function (e) { state.mpp = e.target.checked; state.active = 0; renderRoute(); });
    $("[data-steps]").addEventListener("click", function (e) { var b = e.target.closest("[data-step]"); if (b) selectStep(Number(b.getAttribute("data-step"))); });
    $("[data-checklists]").addEventListener("change", function (e) {
      var k = e.target.getAttribute("data-check"); if (!k) return;
      if (e.target.checked) state.checked[k] = true; else delete state.checked[k];
      store.set("checked", state.checked, localStorage);
      renderBerkas();
    });
    $("[data-letter-office]").addEventListener("change", function () { var d = diagnosis(); fillLetter(d, routeSteps(d)); });
    $("[data-copy-letter]").addEventListener("click", function () { copy($("[data-letter]").value, "[data-letter-stamp]"); });
    $("[data-print]").addEventListener("click", function () { window.print(); });
    var rf = $("[data-report-form]");
    rf.addEventListener("input", renderReportSide);
    rf.addEventListener("change", renderReportSide);
    rf.addEventListener("submit", onReportSubmit);
    $("[data-copy-sp4n]").addEventListener("click", function () { copy($("[data-sp4n]").value, "[data-sp4n-stamp]"); });
    $("[data-menu]").addEventListener("click", function () {
      var open = $("#sidebar").classList.toggle("is-open");
      this.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });
    window.addEventListener("hashchange", route);
    route();
  }
  init();
})();
