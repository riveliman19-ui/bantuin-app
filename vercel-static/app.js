/* BantuIn — static demo logic. Data demo disimpan di localStorage browser. */
(function () {
  "use strict";

  var CATEGORIES = [
    "Listrik ringan", "Pipa dan air", "Perabot dan rakit", "Pasang dan bongkar",
    "Pindahan ringan", "Elektronik dan gadget", "Kebun dan halaman",
    "Bersih-bersih", "Lain-lain"
  ];

  var FORBIDDEN = [
    "listrik tegangan tinggi", "gardu", "panel pln", "gas", "tabung gas",
    "konstruksi", "bangunan", "rebahkan tembok", "atap", "galengan"
  ];

  var ACCOUNTS = [
    { id: "admin", name: "Admin BantuIn", role: "ADMIN", email: "admin@bantuin.id", area: "Jakarta" },
    { id: "budi", name: "Budi Santoso", role: "HELPER", email: "budi@example.com", area: "Tembalang, Semarang" },
    { id: "sari", name: "Sari Dewi", role: "HELPER", email: "sari@example.com", area: "Pedurungan, Semarang" },
    { id: "andi", name: "Andi Pratama", role: "HELPER", email: "andi@example.com", area: "Banyumanik, Semarang" },
    { id: "rina", name: "Rina Wijaya", role: "REQUESTER", email: "rina@example.com", area: "Tembalang, Semarang" },
    { id: "joko", name: "Joko Susilo", role: "REQUESTER", email: "joko@example.com", area: "Gajahmungkur, Semarang" }
  ];

  var SEED_REQUESTS = [
    { id: "r1", title: "Lampu kamar mati, perlu ganti saklar", description: "Lampu kamar kos saya mati sejak kemarin. Sepertinya saklar rusak. Lampu pengganti sudah saya beli, tinggal pasang.", category: "Listrik ringan", area: "Tembalang, Semarang", scheduledTime: "Sore ini", fee: 25000, status: "OPEN", requester: "Rina Wijaya" },
    { id: "r2", title: "Keran dapur bocor, perlu diganti", description: "Keran air di dapur terus menetes. Sudah coba kencangkan tapi masih bocor. Mungkin perlu ganti seal atau keran baru.", category: "Pipa dan air", area: "Gajahmungkur, Semarang", scheduledTime: "Weekend ini", fee: 40000, status: "OPEN", requester: "Joko Susilo" },
    { id: "r3", title: "Bantu rakit lemari IKEA", description: "Baru beli lemari IKEA belum dirakit. Butuh bantuan orang yang jago baca manual dan rakit perabot. Estimasi 1-2 jam.", category: "Perabot dan rakit", area: "Tembalang, Semarang", scheduledTime: "Sabtu pagi", fee: 50000, status: "OPEN", requester: "Rina Wijaya" },
    { id: "r4", title: "Bantu setting printer WiFi", description: "Printer Epson L3210 tidak terhubung WiFi. Sudah coba restart tapi tidak ketemu. Butuh bantuan orang yang paham gadget.", category: "Elektronik dan gadget", area: "Banyumanik, Semarang", scheduledTime: "Fleksibel", fee: 30000, status: "OPEN", requester: "Joko Susilo" },
    { id: "r5", title: "Bantu pindah 3 kardus ke kos baru", description: "Pindah kos jauh 500 meter. Ada 3 kardus berisi buku dan pakaian. Butuh bantuan angkut, naik tangga 2 lantai.", category: "Pindahan ringan", area: "Tembalang, Semarang", scheduledTime: "Minggu pagi", fee: 35000, status: "OPEN", requester: "Rina Wijaya" },
    { id: "r6", title: "Bersihkan halaman dari rumput liar", description: "Halaman rumah banyak rumput liar tumbuh. Area sekitar 20m2. Punya alat sabit, tinggal potong dan bersihkan.", category: "Kebun dan halaman", area: "Gajahmungkur, Semarang", scheduledTime: "Sabtu sore", fee: 45000, status: "OPEN", requester: "Joko Susilo" },
    { id: "r7", title: "Ganti engsel pintu yang longgar", description: "Engsel pintu kamar mandi longgar, pintu seret saat ditutup. Perlu dikencangkan atau ganti engsel.", category: "Pasang dan bongkar", area: "Tembalang, Semarang", scheduledTime: "Hari ini", fee: 35000, status: "IN_PROGRESS", requester: "Rina Wijaya", helper: "Budi Santoso" },
    { id: "r8", title: "Bantu rakit meja belajar", description: "Meja belajar kayu, baru beli online. Butuh dirakit, ada 2 laci. Estimasi 1 jam.", category: "Perabot dan rakit", area: "Pedurungan, Semarang", scheduledTime: "Kemarin", fee: 40000, status: "WAITING_CONFIRMATION", requester: "Joko Susilo", helper: "Sari Dewi" },
    { id: "r9", title: "Pasang rak dinding di kamar", description: "Ada 2 rak dinding yang belum terpasang. Sudah ada bor dan sekrup, tinggal bantu pasang rapi.", category: "Pasang dan bongkar", area: "Banyumanik, Semarang", scheduledTime: "Minggu siang", fee: 30000, status: "OPEN", requester: "Rina Wijaya" },
    { id: "r10", title: "Bantu cek kipas angin yang berisik", description: "Kipas angin berbunyi keras dan kurang angin. Mungkin perlu dibersihkan atau dibearing. Saya punya alat.", category: "Elektronik dan gadget", area: "Tembalang, Semarang", scheduledTime: "Fleksibel", fee: 20000, status: "OPEN", requester: "Joko Susilo" },
    { id: "r11", title: "Sirami tanaman saat liburan", description: "Butuh bantuan menyiram 6 pot tanaman di teras setiap pagi selama 3 hari while saya keluar kota.", category: "Kebun dan halaman", area: "Gajahmungkur, Semarang", scheduledTime: "24–26 Desember", fee: 25000, status: "OPEN", requester: "Joko Susilo" },
    { id: "r12", title: "Bantal dan sprei sudah dicuci, perlu dijemur", description: "Tugas ringan: bantu jemur dan lipat 2 set sprei. Waktu bisa sore hari.", category: "Bersih-bersih", area: "Tembalang, Semarang", scheduledTime: "Sore ini", fee: 15000, status: "COMPLETED", requester: "Rina Wijaya", helper: "Sari Dewi" }
  ];

  var STATUS = {
    OPEN: { label: "Terbuka", cls: "open" },
    IN_PROGRESS: { label: "Dikerjakan", cls: "progress" },
    WAITING_CONFIRMATION: { label: "Menunggu Konfirmasi", cls: "waiting" },
    COMPLETED: { label: "Selesai", cls: "done" },
    CANCELLED: { label: "Dibatalkan", cls: "cancelled" }
  };

  var KEY_USER = "bantuin_demo_user";
  var KEY_CUSTOM = "bantuin_demo_requests";
  var KEY_OFFERS = "bantuin_demo_offers";

  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var rupiah = function (n) { return "Rp" + Number(n).toLocaleString("id-ID"); };
  var read = function (key, fallback) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch (e) { return fallback; }
  };
  var write = function (key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ }
  };

  var state = {
    user: read(KEY_USER, null),
    custom: read(KEY_CUSTOM, []),
    offers: read(KEY_OFFERS, {}),
    activeCategory: "",
    search: "",
    min: null,
    max: null
  };

  function allRequests() { return state.custom.concat(SEED_REQUESTS); }

  function toast(message) {
    var el = $("toast");
    el.textContent = message;
    el.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.hidden = true; }, 2800);
  }

  /* ---------- Modals ---------- */
  function openModal(id) {
    $("modal-backdrop").hidden = false;
    var m = $(id);
    m.hidden = false;
    m.querySelector("[data-close]").focus();
  }
  function closeModals() {
    $("modal-backdrop").hidden = true;
    ["modal-account", "modal-request", "modal-detail"].forEach(function (id) { $(id).hidden = true; });
  }
  $("modal-backdrop").addEventListener("click", closeModals);
  document.addEventListener("click", function (e) {
    if (e.target.hasAttribute && e.target.hasAttribute("data-close")) closeModals();
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeModals(); });

  /* ---------- Header / account ---------- */
  function renderAccount() {
    var btn = $("btn-account");
    if (state.user) {
      btn.textContent = state.user.name.split(" ")[0] + (state.user.role === "HELPER" ? " · Helper" : state.user.role === "REQUESTER" ? " · Requester" : " · Admin");
      $("btn-logout").hidden = false;
    } else {
      btn.textContent = "Masuk";
      $("btn-logout").hidden = true;
    }
    var list = $("account-list");
    list.innerHTML = ACCOUNTS.map(function (a) {
      var selected = state.user && state.user.id === a.id;
      return '<button type="button" class="account' + (selected ? " selected" : "") + '" data-account="' + a.id + '">' +
        '<span class="avatar">' + esc(a.name.charAt(0)) + '</span>' +
        '<span class="who"><strong>' + esc(a.name) + '</strong><span>' + esc(a.role) + ' · ' + esc(a.area) + '</span></span>' +
        (selected ? '<span style="margin-left:auto;color:#d97706">✓</span>' : "") +
        "</button>";
    }).join("");
  }
  $("btn-account").addEventListener("click", function () { renderAccount(); openModal("modal-account"); });
  $("account-list").addEventListener("click", function (e) {
    var b = e.target.closest("[data-account]");
    if (!b) return;
    var a = ACCOUNTS.filter(function (x) { return x.id === b.dataset.account; })[0];
    state.user = a; write(KEY_USER, a); renderAccount(); closeModals();
    toast("Masuk sebagai " + a.name);
  });
  $("btn-logout").addEventListener("click", function () {
    state.user = null; write(KEY_USER, null); renderAccount(); closeModals(); toast("Sudah keluar dari akun");
  });

  /* ---------- Categories + filters ---------- */
  function renderCategoryControls() {
    var chips = $("category-chips").querySelectorAll(".chip");
    var select = $("filter-category");
    if (!chips.length) {
      $("category-chips").innerHTML = CATEGORIES.map(function (c) {
        return '<button type="button" class="chip" data-cat="' + esc(c) + '">' + esc(c) + "</button>";
      }).join("");
    }
    if (select.options.length === 1) {
      CATEGORIES.forEach(function (c) {
        var o = document.createElement("option"); o.value = c; o.textContent = c; select.appendChild(o);
      });
    }
    var fcat = $("form-category");
    if (fcat && fcat.options.length === 0) {
      CATEGORIES.forEach(function (c) {
        var o = document.createElement("option"); o.value = c; o.textContent = c; fcat.appendChild(o);
      });
    }
  }
  $("category-chips").addEventListener("click", function (e) {
    var b = e.target.closest("[data-cat]");
    if (!b) return;
    var cat = b.dataset.cat;
    state.activeCategory = state.activeCategory === cat ? "" : cat;
    $("filter-category").value = state.activeCategory;
    renderRequests();
    document.getElementById("cari-request").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("filter-search").addEventListener("input", function (e) { state.search = e.target.value.toLowerCase().trim(); renderRequests(); });
  $("filter-category").addEventListener("change", function (e) { state.activeCategory = e.target.value; renderRequests(); });
  $("filter-min").addEventListener("input", function (e) { state.min = e.target.value === "" ? null : Number(e.target.value); renderRequests(); });
  $("filter-max").addEventListener("input", function (e) { state.max = e.target.value === "" ? null : Number(e.target.value); renderRequests(); });
  $("btn-reset-filter").addEventListener("click", function () {
    state.activeCategory = ""; state.search = ""; state.min = null; state.max = null;
    $("filter-search").value = ""; $("filter-category").value = ""; $("filter-min").value = ""; $("filter-max").value = "";
    renderRequests();
  });

  /* ---------- Request list ---------- */
  function filtered() {
    return allRequests().filter(function (r) {
      if (state.activeCategory && r.category !== state.activeCategory) return false;
      if (state.search && (r.title + " " + r.description + " " + r.area).toLowerCase().indexOf(state.search) === -1) return false;
      if (state.min !== null && r.fee < state.min) return false;
      if (state.max !== null && r.fee > state.max) return false;
      return true;
    });
  }
  function renderRequests() {
    var list = filtered();
    $("request-count").textContent = list.length + " request ditemukan";
    $("empty-state").hidden = list.length > 0;
    $("request-grid").innerHTML = list.map(function (r) {
      var s = STATUS[r.status] || STATUS.OPEN;
      return '<article class="card request-card" data-request="' + esc(r.id) + '" tabindex="0" role="button">' +
        '<div class="card-top"><span class="status ' + s.cls + '">' + esc(s.label) + '</span><span class="small muted">' + esc(r.category) + "</span></div>" +
        "<h3>" + esc(r.title) + "</h3>" +
        '<p class="desc">' + esc(r.description) + "</p>" +
        '<div class="meta"><span>📍 ' + esc(r.area) + "</span><span>🕒 " + esc(r.scheduledTime || "Fleksibel") + "</span></div>" +
        '<div class="card-foot"><span class="fee">' + rupiah(r.fee) + ' <small>/ tugas</small></span><span class="link">Detail →</span></div>' +
        "</article>";
    }).join("");
    $("completed-count").textContent = allRequests().filter(function (r) { return r.status === "COMPLETED"; }).length;
  }
  function openDetail(id) {
    var r = allRequests().filter(function (x) { return x.id === id; })[0];
    if (!r) return;
    var s = STATUS[r.status] || STATUS.OPEN;
    var commission = Math.floor(r.fee * 0.1);
    var offers = state.offers[id] || [];
    var canOffer = r.status === "OPEN" && state.user && (state.user.role === "HELPER" || state.user.role === "ADMIN");
    var already = state.user && offers.some(function (o) { return o.helper === state.user.name; });
    var html = '<h3 class="detail-title">' + esc(r.title) + "</h3>" +
      '<span class="status ' + s.cls + '" style="display:inline-block;margin-top:10px">' + esc(s.label) + "</span>" +
      '<p class="detail-desc">' + esc(r.description) + "</p>" +
      '<div class="detail-grid">' +
        '<div class="detail-item"><span>Fee requester</span><strong>' + rupiah(r.fee) + "</strong></div>" +
        '<div class="detail-item"><span>Komisi platform (10%)</span><strong>' + rupiah(commission) + "</strong></div>" +
        '<div class="detail-item"><span>Diterima helper</span><strong>' + rupiah(r.fee - commission) + "</strong></div>" +
        '<div class="detail-item"><span>Status</span><strong>' + esc(s.label) + "</strong></div>" +
        '<div class="detail-item"><span>Area</span><strong>' + esc(r.area) + "</strong></div>" +
        '<div class="detail-item"><span>Waktu</span><strong>' + esc(r.scheduledTime || "Fleksibel") + "</strong></div>" +
      "</div>" +
      '<p class="small muted" style="margin-top:12px">Diajukan oleh <strong>' + esc(r.requester) + "</strong>" + (r.helper ? " · dikerjakan oleh <strong>" + esc(r.helper) + "</strong>" : "") + "</p>";
    if (offers.length) {
      html += '<div class="offers"><h4>Penawaran helper (' + offers.length + ")</h4>" +
        offers.map(function (o) { return '<div class="offer"><strong>' + esc(o.helper) + "</strong> — " + esc(o.message) + "</div>"; }).join("") + "</div>";
    }
    if (canOffer && !already) {
      html += '<div class="offers"><h4>Kirim penawaran</h4>' +
        '<form id="form-offer" class="form"><label class="field"><span>Pesan untuk requester</span><textarea name="message" required rows="2" placeholder="Tulis pesan ke requester, jelaskan rencanamu…"></textarea></label>' +
        '<button class="btn btn-primary" type="submit">Kirim Penawaran</button></form></div>';
    } else if (!state.user && r.status === "OPEN") {
      html += '<div class="detail-actions"><button type="button" class="btn btn-primary" id="detail-login">Masuk untuk kirim penawaran</button></div>';
    } else if (already) {
      html += '<p class="small muted" style="margin-top:16px">Kamu sudah mengirim penawaran untuk request ini.</p>';
    }
    $("detail-title").textContent = "Detail Request";
    $("detail-body").innerHTML = html;
    $("detail-body").dataset.requestId = id;
    var offerForm = $("form-offer");
    if (offerForm) {
      offerForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var msg = offerForm.elements.message.value.trim();
        if (!msg) return;
        var rid = $("detail-body").dataset.requestId;
        var arr = state.offers[rid] || [];
        arr.push({ helper: state.user.name, message: msg, at: Date.now() });
        state.offers[rid] = arr; write(KEY_OFFERS, state.offers);
        offerForm.reset(); openDetail(rid); toast("Penawaran terkirim!");
      });
    }
    if ($("detail-login")) $("detail-login").addEventListener("click", function () { openModal("modal-account"); });
    openModal("modal-detail");
  }
  $("request-grid").addEventListener("click", function (e) {
    var c = e.target.closest("[data-request]");
    if (c) openDetail(c.dataset.request);
  });
  $("request-grid").addEventListener("keydown", function (e) {
    if (e.key !== "Enter" && e.key !== " ") return;
    var c = e.target.closest("[data-request]");
    if (c) { e.preventDefault(); openDetail(c.dataset.request); }
  });

  /* ---------- New request form ---------- */
  function openRequestForm() { $("form-request").reset(); $("risk-warning").hidden = true; openModal("modal-request"); }
  ["btn-new-request-header", "btn-new-request-hero", "btn-new-request-bottom"].forEach(function (id) {
    $(id).addEventListener("click", openRequestForm);
  });
  var feeInput = $("form-request").elements.fee;
  function updatePreview() {
    var fee = Number(feeInput.value) || 0;
    var commission = Math.max(0, Math.floor(fee));
    $("commission-preview").textContent = "Fee " + rupiah(fee) + " → komisi platform 10% = " +
      rupiah(Math.floor(commission * 0.1)) + ", helper menerima " + rupiah(commission - Math.floor(commission * 0.1)) + ".";
    var text = ($("form-request").elements.title.value + " " + $("form-request").elements.description.value).toLowerCase();
    var hit = FORBIDDEN.filter(function (k) { return text.indexOf(k) !== -1; })[0];
    var warn = $("risk-warning");
    if (hit) { warn.hidden = false; warn.textContent = "⚠️ Tugas ini mungkin berisiko tinggi (" + hit + "). Pertimbangkan tukang profesional bersertifikat."; }
    else warn.hidden = true;
  }
  feeInput.addEventListener("input", updatePreview);
  $("form-request").addEventListener("input", updatePreview);
  $("form-request").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.target.elements;
    var fee = Number(f.fee.value);
    if (!Number.isFinite(fee) || fee < 10000) { toast("Fee minimum Rp10.000"); f.fee.focus(); return; }
    if (fee > 100000000) { toast("Fee maksimum Rp100.000.000"); f.fee.focus(); return; }
    var item = {
      id: "local-" + Date.now(),
      title: f.title.value.trim(),
      description: f.description.value.trim(),
      category: f.category.value,
      area: f.area.value.trim(),
      scheduledTime: f.scheduledTime.value.trim() || "Fleksibel",
      fee: fee,
      status: "OPEN",
      requester: state.user ? state.user.name : "Tamu",
      mine: true
    };
    state.custom.unshift(item);
    write(KEY_CUSTOM, state.custom);
    closeModals();
    state.activeCategory = ""; state.search = ""; state.min = null; state.max = null;
    $("filter-search").value = ""; $("filter-category").value = ""; $("filter-min").value = ""; $("filter-max").value = "";
    renderRequests();
    window.scrollTo({ top: document.getElementById("cari-request").offsetTop - 80, behavior: "smooth" });
    toast("Request berhasil dibuat!");
  });

  /* ---------- Init ---------- */
  renderCategoryControls();
  renderAccount();
  renderRequests();
})();
