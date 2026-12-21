/* ===== Celestial K-Oracle app logic (bundled offline inside the Android WebView) ===== */
(function () {
  "use strict";

  var APP_VERSION = "1.0.0";
  var LANGS = ["en", "de", "fr", "nl", "es", "ko"];
  var LOCALE = { en: "en-GB", de: "de-DE", fr: "fr-FR", nl: "nl-NL", es: "es-ES", ko: "ko-KR" };
  var lang = "en";
  try {
    var savedLang = localStorage.getItem("cko.lang");
    if (savedLang && LANGS.indexOf(savedLang) >= 0) lang = savedLang;
  } catch (e) {}

  function T(key) {
    var d = I18N[lang] || I18N.en;
    if (d[key] !== undefined) return d[key];
    if (I18N.en[key] !== undefined) return I18N.en[key];
    return key;
  }
  function $(id) { return document.getElementById(id); }
  function elm(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html !== undefined) n.innerHTML = html;
    return n;
  }
  function escapeHTML(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function dateKey(d) {
    d = d || new Date();
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function fmtDateTime(ts) {
    try {
      return new Date(ts).toLocaleString(LOCALE[lang] || "en-GB", {
        year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit"
      });
    } catch (e) {
      return new Date(ts).toLocaleString();
    }
  }
  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var v = JSON.parse(raw);
      return v === null || v === undefined ? fallback : v;
    } catch (e) { return fallback; }
  }
  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }

  /* ---------- native bridge helpers ---------- */
  function hasBridge() { return !!(window.CKOAndroid && typeof window.CKOAndroid.showRewarded === "function"); }
  function nativeHaptic() {
    if (hasBridge() && typeof window.CKOAndroid.haptic === "function") {
      try { window.CKOAndroid.haptic(); } catch (e) {}
    }
  }
  function notifyReading(stage) {
    if (window.CKOAndroid && typeof window.CKOAndroid.readingCompleted === "function") {
      try { window.CKOAndroid.readingCompleted(stage); } catch (e) {}
    }
  }

  /* ---------- toast + modal ---------- */
  var toastTimer = null;
  function toast(msg) {
    var t = $("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2800);
  }

  var modal = $("modal");
  function openModal(tag, title, body, buttons) {
    $("modalTag").textContent = tag || "";
    $("modalTitle").textContent = title || "";
    $("modalBody").textContent = body || "";
    var row = $("modalRow");
    row.innerHTML = "";
    var list = buttons || [{ label: T("modal.close"), cls: "btn-ghost", action: closeModal }];
    list.forEach(function (b) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn " + (b.cls || "btn-ghost");
      btn.textContent = b.label;
      btn.addEventListener("click", function () { if (b.action) b.action(); });
      row.appendChild(btn);
    });
    modal.classList.add("open");
    document.body.style.overflow = "hidden";
    var first = row.querySelector("button");
    if (first) first.focus();
  }
  function closeModal() {
    modal.classList.remove("open");
    document.body.style.overflow = "";
  }
  $("modalClose").addEventListener("click", closeModal);
  $("modalX").addEventListener("click", closeModal);
  modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modal.classList.contains("open")) closeModal();
  });

  /* ---------- rewarded unlock state (resets each day) ---------- */
  var UNLOCK_KEY = "cko.unlock";
  function loadUnlock() {
    var u = readJSON(UNLOCK_KEY, null);
    var today = dateKey();
    if (!u || u.date !== today) u = { date: today, extra: false, deep: false };
    return u;
  }
  var unlock = loadUnlock();
  function saveUnlock() { writeJSON(UNLOCK_KEY, unlock); }
  function featureKey(feature) {
    if (feature === "extra_card") return "extra";
    if (feature === "deep_saju") return "deep";
    return feature;
  }

  var rewardPending = null;
  function requestReward(feature, onGranted) {
    if (!hasBridge()) {
      openModal(T("ad.tagDemo"), T("ad.titleDemo"), T("ad.bodyDemo"));
      return;
    }
    if (rewardPending) return;
    rewardPending = { feature: feature, cb: onGranted };
    try {
      window.CKOAndroid.showRewarded(feature);
    } catch (e) {
      rewardPending = null;
      toast(T("ad.unavailable"));
    }
  }
  function handleReward(feature, earned, reason) {
    var p = rewardPending;
    rewardPending = null;
    if (earned) {
      unlock[featureKey(feature)] = true;
      saveUnlock();
      toast(T("ad.thanks"));
      if (p && p.cb) p.cb();
    } else if (reason === "dismissed") {
      toast(T("ad.dismissed"));
    } else {
      toast(T("ad.unavailable"));
    }
  }

  /* ---------- five-element helpers ---------- */
  var GEN = { wood: "fire", fire: "earth", earth: "metal", metal: "water", water: "wood" };
  var GEN_BACK = { wood: "water", fire: "wood", earth: "fire", metal: "earth", water: "metal" };
  var CTRL = { wood: "earth", earth: "water", water: "fire", fire: "metal", metal: "wood" };
  var CTRL_BACK = { wood: "metal", fire: "water", earth: "wood", metal: "fire", water: "earth" };
  var EL_COLOR = { wood: "#8fd9a4", fire: "#ff9c7a", earth: "#e5c68a", metal: "#dfe6f0", water: "#8ab8f0" };
  var EL_STARS = { resource: 5, wealth: 4, peer: 3, output: 3, pressure: 2 };

  function relationOf(dmEl, otherEl) {
    if (otherEl === dmEl) return "peer";
    if (GEN[otherEl] === dmEl) return "resource";
    if (GEN[dmEl] === otherEl) return "output";
    if (CTRL[dmEl] === otherEl) return "wealth";
    return "pressure";
  }
  function starText(relKey) {
    var n = EL_STARS[relKey] || 3, s = "";
    for (var i = 0; i < 5; i++) s += (i < n ? "\u2726" : "\u2606");
    return s;
  }
  function tzOffsetHours() { return -new Date().getTimezoneOffset() / 60; }
  function todayPillars() {
    var d = new Date();
    return SAJU_CALC.pillars({
      y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate(),
      h: 12, min: 0, tz: tzOffsetHours(), unknownTime: false
    });
  }
  function strengthOf(r) {
    var dmEl = SAJU_CALC.ganEl(r.dayMaster);
    var genEl = GEN_BACK[dmEl];
    var support = (r.count[dmEl] || 0) + (r.count[genEl] || 0);
    var total = r.total || 1;
    var strong = support * 2 >= total;
    return {
      dmEl: dmEl, genEl: genEl, outEl: GEN[dmEl], wealthEl: CTRL[dmEl], ctrlEl: CTRL_BACK[dmEl],
      support: support, total: total, strong: strong,
      favorEl: strong ? GEN[dmEl] : genEl,
      secondEl: strong ? CTRL[dmEl] : dmEl
    };
  }

  /* ---------- starfield ---------- */
  (function stars() {
    var box = $("stars");
    if (!box) return;
    var frag = document.createDocumentFragment();
    for (var i = 0; i < 90; i++) {
      var s = document.createElement("i");
      var size = Math.random() < 0.15 ? 3 : Math.random() < 0.5 ? 2 : 1;
      s.style.left = (Math.random() * 100).toFixed(2) + "%";
      s.style.top = (Math.random() * 100).toFixed(2) + "%";
      s.style.width = s.style.height = size + "px";
      s.style.opacity = (0.15 + Math.random() * 0.6).toFixed(2);
      s.style.animationDelay = (Math.random() * 6).toFixed(2) + "s";
      s.style.animationDuration = (4 + Math.random() * 6).toFixed(2) + "s";
      frag.appendChild(s);
    }
    box.appendChild(frag);
  })();

  /* ---------- static i18n ---------- */
  function applyStatic() {
    var nodes = document.querySelectorAll("[data-i18n]");
    for (var i = 0; i < nodes.length; i++) {
      var k = nodes[i].getAttribute("data-i18n");
      var v = T(k);
      if (v) nodes[i].textContent = v;
    }
    document.documentElement.lang = lang;
    document.title = T("doc.title");
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute("content", T("doc.desc"));
    var btns = document.querySelectorAll("#langs button");
    for (var j = 0; j < btns.length; j++) {
      btns[j].setAttribute("aria-pressed", btns[j].getAttribute("data-lang") === lang ? "true" : "false");
    }
    var meta = $("aboutMeta");
    if (meta) meta.textContent = T("about.version").replace("{v}", APP_VERSION);
  }

  /* ---------- tarot data accessors ---------- */
  function cardName(c) { return c.n[lang] || c.n.en; }
  function keywordsFor(i, rev) {
    var src = rev ? TAROT_REV[i].rk : TAROT[i].k;
    return (src[lang] || src.en).split("|");
  }
  function meaningFor(i, rev) {
    var src = rev ? TAROT_REV[i].rm : TAROT[i].m;
    return src[lang] || src.en;
  }
  function backFace() {
    return '<span class="face face-back" aria-hidden="true">' +
      '<svg viewBox="0 0 60 90" fill="none"><circle cx="30" cy="34" r="13" stroke="#d4af6a" stroke-width="1.1" opacity=".9"/>' +
      '<path d="M30 18l2.6 6.6L39 27l-6.4 2.4L30 36l-2.6-6.6L21 27l6.4-2.4z" fill="#d4af6a" opacity=".85"/>' +
      '<path d="M12 62h36M18 68h24" stroke="#d4af6a" stroke-width="1" opacity=".5"/></svg></span>';
  }
  function frontFace(i) {
    var c = TAROT[i];
    return '<span class="face face-front"><span class="num">' + c.num + '</span>' +
      '<span class="glyph">' + c.glyph + '\uFE0E</span>' +
      '<span class="nm">' + escapeHTML(cardName(c)) + '</span></span>';
  }

  /* ================= DAILY CARD ================= */
  var daily = null;
  function dailyFor(dateStr) {
    var seed = "cko-daily-v1|" + dateStr;
    var h = 2166136261;
    for (var i = 0; i < seed.length; i++) {
      h ^= seed.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    h = h >>> 0;
    var card = h % TAROT.length;
    var rev = (Math.floor(h / TAROT.length) % 2) === 1;
    return { date: dateStr, card: card, rev: rev };
  }
  function renderDaily() {
    var today = dateKey();
    var d = dailyFor(today);
    daily = d;
    var front = $("dailyFront");
    if (front) front.innerHTML = '<span class="num">' + TAROT[d.card].num + '</span><span class="glyph">' + TAROT[d.card].glyph + '\uFE0E</span><span class="nm">' + escapeHTML(cardName(TAROT[d.card])) + '</span>';
    var cardBtn = $("dailyCard");
    cardBtn.classList.toggle("reversed", d.rev);
    var revealed = readJSON("cko.dailyRevealed", null);
    var isRevealed = !!(revealed && revealed.date === today);
    var actions = $("dailyActions");
    if (isRevealed) {
      cardBtn.classList.add("flipped");
      actions.classList.add("hidden");
      actions.innerHTML = "";
      showDailyResult();
    } else {
      cardBtn.classList.remove("flipped");
      actions.classList.remove("hidden");
      actions.innerHTML = '<button type="button" class="btn btn-primary" id="dailyDrawBtn"></button>';
      var b = actions.querySelector("button");
      b.textContent = T("daily.draw");
      b.addEventListener("click", function () { revealDaily(true); });
      $("dailyResult").classList.add("hidden");
      $("dailyResult").innerHTML = "";
    }
    cardBtn.setAttribute("aria-label", T("daily.cardLabel"));
  }
  function showDailyResult() {
    var d = daily || dailyFor(dateKey());
    var i = d.card;
    var res = $("dailyResult");
    var chips = keywordsFor(i, d.rev).map(function (k) { return "<span>" + escapeHTML(k) + "</span>"; }).join("");
    res.innerHTML =
      '<div class="dr-top"><span class="eyebrow">' + T("daily.eyebrow") + '</span>' +
      '<span class="pill' + (d.rev ? " rev" : "") + '">' + T(d.rev ? "daily.reversed" : "daily.upright") + '</span></div>' +
      '<h3>' + escapeHTML(cardName(TAROT[i])) + ' · ' + TAROT[i].num + '</h3>' +
      '<div class="chips">' + chips + '</div>' +
      '<p class="meaning">' + escapeHTML(meaningFor(i, d.rev)) + '</p>' +
      (d.rev ? '<p class="revline">' + T("daily.revline") + '</p>' : "") +
      '<div class="daily-actions" style="justify-content:flex-start;margin-top:16px">' +
      '<a class="btn btn-ghost" href="#tarot" style="padding:10px 18px;font-size:.8rem">' + T("daily.more") + '</a></div>';
    res.classList.remove("hidden");
  }
  function revealDaily(fromUser) {
    if (fromUser) nativeHaptic();
    var d = daily || dailyFor(dateKey());
    $("dailyCard").classList.add("flipped");
    $("dailyActions").classList.add("hidden");
    writeJSON("cko.dailyRevealed", { date: d.date, card: d.card, rev: d.rev });
    showDailyResult();
    if (fromUser) {
      var hist = loadHistory().filter(function (e) { return !(e.type === "daily" && e.date === d.date); });
      hist.unshift({ id: uid(), type: "daily", ts: Date.now(), date: d.date, card: d.card, rev: d.rev });
      saveHistory(hist);
    }
  }
  $("dailyCard").addEventListener("click", function () {
    if (!this.classList.contains("flipped")) revealDaily(true);
  });

  /* ================= THREE-CARD TAROT (+ 4th Outcome card) ================= */
  var POS = ["past", "present", "advice", "outcome"];
  var deckOrder = [], picked = [], justPicked = null, currentTarotEntryId = null;

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function slotOf(ci) {
    for (var k = 0; k < picked.length; k++) if (picked[k].i === ci) return k;
    return -1;
  }
  function renderDeck() {
    var deck = $("deck");
    deck.innerHTML = "";
    var pending = [];
    deckOrder.forEach(function (cardIdx, slot) {
      var posIdx = slotOf(cardIdx);
      var animate = posIdx >= 0 && cardIdx === justPicked;
      var rec = posIdx >= 0 ? picked[posIdx] : null;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tcard" +
        (posIdx >= 0 && !animate ? " flipped" : "") +
        (posIdx >= 0 ? " picked" : "") +
        (rec && rec.rev ? " rev" : "") +
        (picked.length >= 3 && posIdx < 0 ? " dim" : "");
      btn.setAttribute("aria-label", (picked.length >= 3 && posIdx < 0) ? "" : "card " + (slot + 1));
      btn.innerHTML = '<span class="tcard-inner">' + backFace() + frontFace(cardIdx) + '</span>';
      if (picked.length < 3 && posIdx < 0) {
        btn.addEventListener("click", function () { draw(cardIdx); });
      }
      if (animate) pending.push(btn);
      deck.appendChild(btn);
    });
    if (pending.length) {
      requestAnimationFrame(function () {
        setTimeout(function () {
          pending.forEach(function (b) { b.classList.add("flipped"); });
        }, 40);
      });
    }
    justPicked = null;
    $("drawCount").textContent = picked.length > 3 ? "3+1" : String(picked.length);
    for (var k = 0; k < 3; k++) {
      var pip = $("pip" + (k + 1));
      if (pip) pip.className = (k < picked.length ? "on" : "");
    }
  }
  function draw(cardIdx) {
    if (picked.length >= 3 || slotOf(cardIdx) >= 0) return;
    nativeHaptic();
    justPicked = cardIdx;
    picked.push({ i: cardIdx, rev: Math.random() < 0.35 });
    renderDeck();
    if (picked.length === 3) {
      renderReading(true);
      renderExtraSlot();
      currentTarotEntryId = uid();
      var hist = loadHistory();
      hist.unshift({
        id: currentTarotEntryId, type: "tarot", ts: Date.now(),
        cards: picked.map(function (p) { return { i: p.i, rev: p.rev }; })
      });
      saveHistory(hist);
      notifyReading("tarot");
    } else {
      renderReading();
      renderExtraSlot();
    }
  }
  function renderReading(scroll) {
    var box = $("reading");
    if (!picked.length) {
      box.classList.add("hidden");
      box.classList.remove("has4");
      box.innerHTML = "";
      return;
    }
    box.classList.remove("hidden");
    box.classList.toggle("has4", picked.length > 3);
    box.innerHTML = "";
    picked.forEach(function (rec, idx) {
      var pos = POS[idx];
      var card = elm("article", "rcard" + (rec.rev ? " rev" : ""));
      var chips = keywordsFor(rec.i, rec.rev).map(function (k) { return "<span>" + escapeHTML(k) + "</span>"; }).join("");
      card.innerHTML =
        '<div class="posrow"><div class="pos">' + T("tarot.pos." + pos) + '</div>' +
        '<span class="pill' + (rec.rev ? " rev" : "") + '">' + T(rec.rev ? "tarot.rev" : "tarot.up") + '</span></div>' +
        '<h3>' + escapeHTML(cardName(TAROT[rec.i])) + '</h3>' +
        '<div class="posline">' + T("tarot.line." + pos) + '</div>' +
        '<div class="chips">' + chips + '</div>' +
        '<p class="meaning">' + escapeHTML(meaningFor(rec.i, rec.rev)) + '</p>';
      box.appendChild(card);
    });
    if (scroll) {
      try { box.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (e) {}
    }
  }
  function renderExtraSlot() {
    var slot = $("extraSlot");
    if (!slot) return;
    if (picked.length < 3) {
      slot.classList.add("hidden");
      slot.innerHTML = "";
      return;
    }
    slot.classList.remove("hidden");
    if (picked.length >= 4) {
      var or = picked[3] ? picked[3].rev : false;
      slot.innerHTML = '<div class="extra-open"><p>' + T("tarot.extra.unlockedNote") + '</p>' +
        '<span class="unlocked-tag">\u2726 ' + T("tarot.pos.outcome") + ' · ' + T(or ? "tarot.rev" : "tarot.up") + '</span></div>';
      return;
    }
    if (unlock.extra) {
      slot.innerHTML = '<div class="extra-open"><div><span class="unlocked-tag">\u2726 ' + T("tarot.extra.unlockedNote") + '</span>' +
        '<p>' + T("tarot.extra.title") + '</p></div>' +
        '<button type="button" class="btn btn-primary" id="extraDrawBtn"></button></div>';
      var b = $("extraDrawBtn");
      b.textContent = T("tarot.extra.ctaUnlocked");
      b.addEventListener("click", function () { drawExtra(); });
    } else {
      slot.innerHTML = '<div class="extra-lock"><div class="ex-txt">' +
        '<span class="eyebrow">' + T("tarot.extra.eyebrow") + '</span>' +
        '<h3>' + T("tarot.extra.title") + '</h3>' +
        '<p>' + T("tarot.extra.desc") + '</p>' +
        '<p style="font-size:.72rem;color:var(--muted-2);margin-top:4px">' + T("tarot.extra.lockedNote") + '</p></div>' +
        '<button type="button" class="btn btn-primary" id="extraUnlockBtn"></button></div>';
      var ub = $("extraUnlockBtn");
      ub.textContent = T("tarot.extra.cta");
      ub.addEventListener("click", function () {
        requestReward("extra_card", function () { renderExtraSlot(); });
      });
    }
  }
  function drawExtra() {
    if (picked.length !== 3) return;
    var ci = -1;
    for (var k = 0; k < deckOrder.length; k++) {
      if (slotOf(deckOrder[k]) < 0) { ci = deckOrder[k]; break; }
    }
    if (ci < 0) return;
    nativeHaptic();
    justPicked = ci;
    picked.push({ i: ci, rev: Math.random() < 0.35 });
    renderDeck();
    renderReading(true);
    renderExtraSlot();
    var hist = loadHistory();
    for (var j = 0; j < hist.length; j++) {
      if (hist[j].id === currentTarotEntryId) {
        hist[j].cards = picked.map(function (p) { return { i: p.i, rev: p.rev }; });
        hist[j].ts = Date.now();
        break;
      }
    }
    saveHistory(hist);
  }
  function newDeck() {
    deckOrder = shuffle(TAROT.map(function (_, i) { return i; }));
    picked = [];
    currentTarotEntryId = null;
    renderDeck();
    renderReading();
    renderExtraSlot();
  }
  $("resetTarot").addEventListener("click", function () {
    newDeck();
    try { $("deck").scrollIntoView({ behavior: "smooth", block: "center" }); } catch (e) {}
  });

  /* ================= K-SAJU ================= */
  var lastSaju = null;
  var form = $("sajuForm");
  var errBox = $("sajuErr");
  var unknownBox = $("unknownTime");
  var timeInput = $("btime");

  unknownBox.addEventListener("change", function () {
    timeInput.disabled = unknownBox.checked;
    if (unknownBox.checked) timeInput.value = "";
  });

  function parseTime(raw) {
    var digits = String(raw).replace(/[^0-9]/g, "");
    if (digits.length === 0) return null;
    var h, m;
    if (digits.length <= 2) { h = parseInt(digits, 10); m = 0; }
    else { h = parseInt(digits.slice(0, digits.length - 2), 10); m = parseInt(digits.slice(-2), 10); }
    if (isNaN(h) || isNaN(m) || h > 23 || m > 59) return null;
    return { h: h, m: m };
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    errBox.textContent = "";
    var dateVal = $("bdate").value;
    if (!dateVal) { errBox.textContent = T("saju.err.date"); return; }
    var unknown = unknownBox.checked;
    var timeVal = timeInput.value.trim();
    if (!unknown && !timeVal) { errBox.textContent = T("saju.err.time"); return; }
    var dp = dateVal.split("-").map(Number);
    var h = 12, mi = 0;
    if (!unknown && timeVal) {
      var parsed = parseTime(timeVal);
      if (!parsed) { errBox.textContent = T("saju.err.timeFormat"); return; }
      h = parsed.h; mi = parsed.m;
    }
    var now = new Date();
    if (dp[0] > now.getFullYear() || (dp[0] === now.getFullYear() && dp[1] > now.getMonth() + 1)) {
      errBox.textContent = T("saju.err.future");
      return;
    }
    var tz = parseFloat($("btz").value);
    var res = SAJU_CALC.pillars({ y: dp[0], m: dp[1], d: dp[2], h: h, min: mi, tz: tz, unknownTime: unknown });
    res.name = $("bname").value.trim();
    lastSaju = res;
    renderSaju(res, true);
    var hist = loadHistory().filter(function (en) {
      return !(en.type === "saju" && en.input && en.input.date === dateVal && en.input.time === (unknown ? "" : timeVal) && en.name === res.name);
    });
    hist.unshift({
      id: uid(), type: "saju", ts: Date.now(), name: res.name,
      input: { date: dateVal, time: unknown ? "" : timeVal, tz: tz, unknown: unknown }
    });
    saveHistory(hist);
    notifyReading("saju");
  });

  function pillarChar(stem, branch) {
    var eg = SAJU_CALC.ganEl(stem), ez = SAJU_CALC.zhiEl(branch);
    return '<div class="pl-chars"><span class="el-' + eg + '">' + SAJU_CALC.ganName(stem) + '</span>' +
      '<span class="el-' + ez + '">' + SAJU_CALC.zhiName(branch) + '</span></div>' +
      '<div class="pl-el">' + T("el." + eg) + ' · ' + T("el." + ez) + '</div>';
  }

  function renderSaju(r, scroll) {
    var box = $("sajuResults");
    box.classList.remove("hidden");
    var names = ["year", "month", "day", "hour"];
    var pillarsHTML = "";
    names.forEach(function (key) {
      var p = r[key];
      pillarsHTML += '<div class="pillar ' + (p ? SAJU_CALC.zhiEl(p.branch) : "") + (p ? "" : " off") + '">' +
        '<div class="pl-bar"></div>' +
        '<div class="pl-lab">' + T("saju.res." + key) + '</div>' +
        (p ? pillarChar(p.stem, p.branch)
          : '<div class="pl-chars">—</div><div class="pl-el">' + T("saju.res.unknown") + '</div>') +
        '</div>';
    });

    var dmStem = r.dayMaster;
    var dmEl = SAJU_CALC.ganEl(dmStem);
    var dmYY = SAJU_CALC.yinYang(dmStem);
    var st = strengthOf(r);

    var barsHTML = "";
    SAJU_CALC.els.forEach(function (e) {
      var pct = r.share[e];
      barsHTML += '<div class="bar-row">' +
        '<span class="bar-lab"><i style="background:' + EL_COLOR[e] + '"></i>' + T("el." + e) + '</span>' +
        '<span class="bar-track"><span class="bar-fill" data-w="' + pct + '" style="background:linear-gradient(90deg,' + EL_COLOR[e] + '88,' + EL_COLOR[e] + ')"></span></span>' +
        '<span class="bar-val">' + (r.total ? r.count[e] : 0) + ' · ' + pct + '%</span>' +
        '</div>';
    });

    var balance = r.balanced
      ? (SAJU.bal[lang] || SAJU.bal.en)
      : (SAJU.dom[r.dominant][lang] || SAJU.dom[r.dominant].en) + (SAJU.low[lang] || SAJU.low.en).replace("{el}", T("el." + r.lowest));

    var stemText = (SAJU.stems[SAJU_CALC.ganName(dmStem)] || {})[lang] || SAJU.stems[SAJU_CALC.ganName(dmStem)].en;

    /* ----- Today's fortune (free, refreshed daily) ----- */
    var tp = todayPillars();
    var todayEl = SAJU_CALC.ganEl(tp.day.stem);
    var relKey = relationOf(dmEl, todayEl);
    var rel = DAILY.rel[relKey][lang] || DAILY.rel[relKey].en;
    var favorText = DAILY.favor[st.favorEl][lang] || DAILY.favor[st.favorEl].en;
    var favorColor = DAILY.color[st.favorEl][lang] || DAILY.color[st.favorEl].en;
    var todayPillarChars = SAJU_CALC.ganName(tp.day.stem) + SAJU_CALC.zhiName(tp.day.branch);

    var todayHTML =
      '<div class="res-block today-block">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">' +
          '<span class="eyebrow">' + T("saju.today.eyebrow") + '</span>' +
          '<span class="muted" style="font-size:.7rem">' + T("saju.today.free") + '</span>' +
        '</div>' +
        '<div class="today-head"><b>' + escapeHTML(rel.t) + '</b>' +
          '<span class="stars" aria-label="' + T("saju.today.stars") + '">' + starText(relKey) + '</span></div>' +
        '<p class="today-advice">' + escapeHTML(rel.a) + '</p>' +
        '<div class="today-chips">' +
          '<span>' + T("saju.today.pillar") + ': <b>' + todayPillarChars + '</b> (' + T("el." + todayEl) + ')</span>' +
          '<span>' + T("saju.today.lucky") + ': <b class="el-' + st.favorEl + '">' + T("el." + st.favorEl) + '</b></span>' +
          '<span>' + T("saju.today.color") + ': <b>' + escapeHTML(favorColor) + '</b></span>' +
        '</div>' +
      '</div>';

    /* ----- Deep K-Saju reading (rewarded unlock, stays open for the day) ----- */
    var deepHTML = "";
    if (unlock.deep) {
      var monthEl = SAJU_CALC.ganEl(tp.month.stem);
      var mRelKey = relationOf(dmEl, monthEl);
      var mRel = DAILY.mrel[mRelKey][lang] || DAILY.mrel[mRelKey].en;
      var strengthText = (DAILY.strength[st.strong ? "strong" : "weak"][lang] || DAILY.strength[st.strong ? "strong" : "weak"].en)
        .replace("{n}", String(st.support)).replace("{total}", String(st.total));
      var monthPillarChars = SAJU_CALC.ganName(tp.month.stem) + SAJU_CALC.zhiName(tp.month.branch);
      var dmDeep = DAILY.deep[dmEl][lang] || DAILY.deep[dmEl].en;
      deepHTML =
        '<div class="res-block deep-block">' +
          '<div class="deep-tag"><span class="eyebrow">' + T("saju.deep.eyebrow") + '</span>' +
            '<span class="unlocked-tag">\u2726 ' + T("saju.deep.unlocked") + '</span></div>' +
          '<h4>' + T("saju.deep.strength") + ' · ' + T(st.strong ? "saju.deep.strong" : "saju.deep.weak") + '</h4>' +
          '<p class="deep-meta">' + T("saju.deep.support").replace("{n}", String(st.support)).replace("{total}", String(st.total)) + '</p>' +
          '<p>' + escapeHTML(strengthText) + '</p>' +
        '</div>' +
        '<div class="res-block deep-block">' +
          '<h4>' + T("saju.deep.favor") + '</h4>' +
          '<div class="deep-tag" style="margin-top:8px">' +
            '<span class="el-chip"><i style="background:' + EL_COLOR[st.favorEl] + '"></i>' + T("el." + st.favorEl) + '</span>' +
            '<span class="el-chip"><i style="background:' + EL_COLOR[st.secondEl] + '"></i>' + T("el." + st.secondEl) + '</span>' +
          '</div>' +
          '<p>' + escapeHTML(favorText) + '</p>' +
        '</div>' +
        '<div class="res-block deep-block">' +
          '<h4>' + T("saju.deep.career") + '</h4>' +
          '<p>' + escapeHTML(dmDeep) + '</p>' +
        '</div>' +
        '<div class="res-block deep-block">' +
          '<h4>' + T("saju.deep.month") + ' · ' + monthPillarChars + ' (' + T("el." + monthEl) + ')</h4>' +
          '<p><b style="color:var(--gold-l);font-weight:500">' + escapeHTML(mRel.t) + '</b> — ' + escapeHTML(mRel.a) + '</p>' +
        '</div>';
    } else {
      deepHTML =
        '<div class="deep-lock">' +
          '<span class="eyebrow">' + T("saju.deep.eyebrow") + '</span>' +
          '<h3>' + T("saju.deep.title") + '</h3>' +
          '<p>' + T("saju.deep.desc") + '</p>' +
          '<button type="button" class="btn btn-primary" id="deepUnlockBtn"></button>' +
          '<p class="tiny-note" style="margin-top:0">' + T("saju.deep.locked") + '</p>' +
        '</div>';
    }

    box.innerHTML =
      '<div class="res-block">' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap">' +
          '<div><span class="eyebrow">' + T("saju.res.title") + '</span>' +
          (r.name ? '<h3 style="font-size:1.5rem;margin-top:8px;color:var(--gold-l)">' + escapeHTML(r.name) + '</h3>' : '') +
          '</div>' +
          '<span class="muted" style="font-size:.74rem">' + r.sajuYear + ' · ' + T("saju.res." + SAJU_CALC.yinYang(r.year.stem)) + '</span>' +
        '</div>' +
        '<div class="pillars">' + pillarsHTML + '</div>' +
        '<div class="dm">' +
          '<div class="dm-badge el-' + dmEl + '">' + SAJU_CALC.ganName(dmStem) + '</div>' +
          '<div class="dm-txt"><b>' + T("saju.res.daymaster") + ' · ' + (dmYY === "yang" ? T("saju.res.yang") : T("saju.res.yin")) + ' ' + T("el." + dmEl) + '</b>' +
          '<span>' + T("saju.res.dmHint") + '</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="res-block">' +
        '<span class="eyebrow">' + T("saju.res.elements") + '</span>' +
        '<div class="bars">' + barsHTML + '</div>' +
      '</div>' +
      '<div class="res-block"><div class="sum-grid">' +
        '<div class="sum"><h4>' + T("saju.res.personality") + '</h4><p>' + escapeHTML(stemText) + '</p></div>' +
        '<div class="sum"><h4>' + T("saju.res.wealth") + '</h4><p>' + escapeHTML(SAJU.wealth[dmEl][lang] || SAJU.wealth[dmEl].en) + '</p></div>' +
        '<div class="sum"><h4>' + T("saju.res.love") + '</h4><p>' + escapeHTML(SAJU.love[dmEl][lang] || SAJU.love[dmEl].en) + '</p></div>' +
      '</div></div>' +
      '<div class="res-block">' +
        '<span class="eyebrow">' + T("saju.res.balance") + '</span>' +
        '<p style="margin-top:10px;font-size:.9rem;color:#d9d3ea">' + escapeHTML(balance) + '</p>' +
        (r.hour ? '' : '<p class="tiny-note">' + T("saju.res.hourNote") + '</p>') +
        '<p class="tiny-note">' + T("saju.res.note") + '</p>' +
      '</div>' +
      todayHTML + deepHTML;

    var fills = box.querySelectorAll(".bar-fill");
    requestAnimationFrame(function () {
      for (var i = 0; i < fills.length; i++) fills[i].style.width = (fills[i].getAttribute("data-w") || 0) + "%";
    });

    var deepBtn = $("deepUnlockBtn");
    if (deepBtn) {
      deepBtn.textContent = T("saju.deep.cta");
      deepBtn.addEventListener("click", function () {
        requestReward("deep_saju", function () {
          if (lastSaju) renderSaju(lastSaju, false);
        });
      });
    }
    if (scroll) {
      try { box.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) {}
    }
  }

  /* ================= HISTORY ================= */
  var HIST_KEY = "cko.history", HIST_MAX = 40;
  var histCache = null;
  function loadHistory() {
    if (histCache) return histCache;
    var h = readJSON(HIST_KEY, []);
    if (!Array.isArray(h)) h = [];
    histCache = h;
    return histCache;
  }
  function saveHistory(h) {
    histCache = h.slice(0, HIST_MAX);
    writeJSON(HIST_KEY, histCache);
    renderHistory();
  }
  function histSummary(e) {
    if (e.type === "daily") {
      return cardName(TAROT[e.card]) + " · " + T(e.rev ? "daily.reversed" : "daily.upright");
    }
    if (e.type === "tarot") {
      return e.cards.map(function (rec, idx) {
        return T("tarot.pos." + POS[idx]) + ": " + cardName(TAROT[rec.i]) + (rec.rev ? " (" + T("tarot.rev") + ")" : "");
      }).join(" · ");
    }
    if (e.type === "saju") {
      var inp = e.input || {};
      var bits = [inp.date || ""];
      if (!inp.unknown && inp.time) bits.push(inp.time);
      if (e.name) bits.unshift(e.name);
      return bits.join(" · ");
    }
    return "";
  }
  function renderHistory() {
    var list = $("histList");
    if (!list) return;
    var hist = loadHistory();
    var clearBtn = $("histClear");
    if (!hist.length) {
      list.innerHTML = '<p class="hist-empty">' + T("hist.empty") + '</p>';
      clearBtn.classList.add("hidden");
      $("histCount").textContent = "";
      return;
    }
    clearBtn.classList.remove("hidden");
    list.innerHTML = "";
    hist.forEach(function (e, idx) {
      var item = elm("div", "hist-item");
      item.innerHTML =
        '<div class="hist-main">' +
          '<div class="hist-type">' + T("hist.type." + e.type) + '</div>' +
          '<div class="hist-sum">' + escapeHTML(histSummary(e)) + '</div>' +
          '<div class="hist-when">' + escapeHTML(fmtDateTime(e.ts)) + '</div>' +
        '</div>';
      var btn = elm("button", "btn btn-ghost");
      btn.type = "button";
      btn.textContent = T("hist.open");
      btn.addEventListener("click", function () { openHistoryEntry(e); });
      item.appendChild(btn);
      list.appendChild(item);
    });
    $("histCount").textContent = T("hist.count").replace("{n}", String(hist.length));
  }
  function openHistoryEntry(e) {
    if (e.type === "daily") {
      window.CKO.go("daily");
      return;
    }
    if (e.type === "tarot") {
      deckOrder = shuffle(TAROT.map(function (_, i) { return i; }));
      picked = e.cards.map(function (rec) { return { i: rec.i, rev: !!rec.rev }; });
      currentTarotEntryId = e.id;
      justPicked = null;
      renderDeck();
      renderReading(false);
      renderExtraSlot();
      try { $("tarot").scrollIntoView({ behavior: "smooth", block: "start" }); } catch (err) {}
      return;
    }
    if (e.type === "saju") {
      var inp = e.input || {};
      var parts = String(inp.date || "").split("-").map(Number);
      if (parts.length !== 3 || isNaN(parts[0])) return;
      var parsed = inp.time ? parseTime(inp.time) : null;
      var res = SAJU_CALC.pillars({
        y: parts[0], m: parts[1], d: parts[2],
        h: parsed ? parsed.h : 12, min: parsed ? parsed.m : 0,
        tz: inp.tz === undefined ? 9 : inp.tz, unknownTime: !!inp.unknown
      });
      res.name = e.name || "";
      lastSaju = res;
      renderSaju(res, false);
      try { $("sajuResults").scrollIntoView({ behavior: "smooth", block: "start" }); } catch (err2) {}
    }
  }
  $("histClear").addEventListener("click", function () {
    openModal(T("hist.clear"), T("hist.clearTitle"), T("hist.clearBody"), [
      { label: T("hist.cancel"), cls: "btn-ghost", action: closeModal },
      {
        label: T("hist.clearYes"), cls: "btn danger",
        action: function () {
          histCache = [];
          writeJSON(HIST_KEY, []);
          renderHistory();
          closeModal();
          toast(T("hist.cleared"));
        }
      }
    ]);
  });

  /* ================= LANGUAGE ================= */
  function setLang(next) {
    if (LANGS.indexOf(next) < 0 || next === lang) return;
    lang = next;
    try { localStorage.setItem("cko.lang", lang); } catch (e) {}
    applyStatic();
    renderDaily();
    renderDeck();
    renderReading();
    renderExtraSlot();
    if (lastSaju) renderSaju(lastSaju, false);
    renderHistory();
  }
  $("langs").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-lang]");
    if (b) setLang(b.getAttribute("data-lang"));
  });

  /* ================= bridge API ================= */
  window.CKO = {
    go: function (section) {
      var map = { tarot: "daily", daily: "daily", saju: "saju", history: "history", about: "about" };
      var id = map[section] || section;
      var el = document.getElementById(id);
      if (el) {
        try { el.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) { el.scrollIntoView(); }
      }
    },
    onReward: function (feature, earned, reason) { handleReward(feature, earned, reason); },
    version: APP_VERSION
  };

  /* ================= boot ================= */
  applyStatic();
  renderDaily();
  newDeck();
  renderHistory();
  $("bdate").max = dateKey(new Date());
})();
