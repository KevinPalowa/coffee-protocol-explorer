(function () {
  "use strict";

  var CHAPTER_ORDER = ["Pour Over", "Pressure", "Immersion"];
  var CHAPTER_TONE = { "Pour Over": "sand", Pressure: "orange", Immersion: "violet" };
  var ORDER = ["v60", "moka-pot", "espresso", "cold-brew", "french-press", "aeropress"];
  var PLAY_MS = 4200;

  var methods = window.BREW_METHODS || {};
  var ids = ORDER.filter(function (id) { return methods[id]; });
  Object.keys(methods).forEach(function (id) {
    if (ids.indexOf(id) === -1) ids.push(id);
  });

  var currentId = ids[0] || null;
  var activeStep = 0;
  var playing = false;
  var playTimer = null;
  var toastTimer = null;
  var closedChapters = {};
  var searchSel = 0;
  var searchItems = [];

  // ---- tiny helpers --------------------------------------------------------
  function $(sel) { return document.querySelector(sel); }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function isDone(id) {
    try { return localStorage.getItem("brew:done:" + id) === "1"; } catch (e) { return false; }
  }
  function markDone(id) {
    try { localStorage.setItem("brew:done:" + id, "1"); } catch (e) { /* private mode */ }
  }
  function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }

  // ---- icons ---------------------------------------------------------------
  var ICON = {
    chevron: '<path d="m9 5 7 7-7 7"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    bars: '<path d="M5 19v-4M10 19v-8M15 19V8M20 19V4"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    alert: '<path d="M12 3.5 22 20H2z"/><path d="M12 10v4.5M12 17.2v.1"/>',
    bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5.9 1.2.9 2V16h5.2v-.1c0-.8.3-1.5.9-2A6 6 0 0 0 12 3z"/>',
    note: '<path d="M6 4h12v16l-6-4-6 4z"/>',
    right: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
    left: '<path d="M19 12H5m6-6-6 6 6 6"/>'
  };
  function icon(name, extra) {
    return '<svg class="i ' + (extra || "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON[name] || "") + "</svg>";
  }
  var FOLDER_SVG =
    '<svg class="folder folder--{tone}" viewBox="0 0 24 24" aria-hidden="true">' +
    '<path d="M3 7.2A2.2 2.2 0 0 1 5.2 5h3.6l2 2.4h8A2.2 2.2 0 0 1 21 9.6v7.2a2.2 2.2 0 0 1-2.2 2.2H5.2A2.2 2.2 0 0 1 3 16.8z"/>' +
    '<path class="folder__lip" d="M3 9.4h18"/></svg>';

  // ---- data helpers --------------------------------------------------------
  function chapters() {
    var map = {};
    ids.forEach(function (id) {
      var ch = (methods[id] && methods[id].chapter) || "Other";
      (map[ch] = map[ch] || []).push(id);
    });
    var names = CHAPTER_ORDER.filter(function (c) { return map[c]; });
    Object.keys(map).forEach(function (c) { if (names.indexOf(c) === -1) names.push(c); });
    return names.map(function (c) { return { name: c, ids: map[c] }; });
  }

  function logVisibleCount(m) {
    if (!m.log || !m.log.length) return 0;
    if (!m.steps || !m.steps.length) return m.log.length;
    return Math.max(1, Math.round(((activeStep + 1) / m.steps.length) * m.log.length));
  }

  // ---- topbar --------------------------------------------------------------
  function renderNow(m) {
    $("#now-name").textContent = m.name;
    var dots = "";
    for (var i = 0; i < m.steps.length; i++) {
      var cls = i < activeStep ? "is-done" : i === activeStep ? "is-active" : "";
      dots += '<i class="' + cls + '"></i>';
    }
    $("#now-dots").innerHTML = dots;
  }

  // ---- sidebar -------------------------------------------------------------
  function renderSidebar() {
    var nav = $("#method-list");
    var prevScroll = nav.scrollTop;
    var chs = chapters();
    var html = "";
    var chNum = 1;

    chs.forEach(function (ch) {
      var tone = CHAPTER_TONE[ch.name] || "green";
      var done = ch.ids.filter(isDone).length;
      var open = !closedChapters[ch.name];
      html += '<div class="chapter-group' + (open ? " is-open" : "") + '">';
      html += '<button class="chapter-head" type="button" data-chapter="' + esc(ch.name) + '" aria-expanded="' + (open ? "true" : "false") + '">';
      html += '<span class="chapter__chev">' + icon("chevron") + "</span>";
      html += FOLDER_SVG.replace("{tone}", tone);
      html += '<span class="chapter__name">' + pad2(chNum) + ". " + esc(ch.name) + "</span>";
      html += '<span class="chapter__count">' + done + "/" + ch.ids.length + "</span>";
      html += "</button>";
      html += '<div class="chapter-body"><div class="chapter-clip"><div class="chapter-list">';

      ch.ids.forEach(function (id) {
        var m = methods[id];
        var doneM = isDone(id);
        var isCur = id === currentId;
        var dotCls = doneM ? "done" : isCur ? "progress" : "new";
        html += '<div class="method-block' + (isCur ? " is-open is-current" : "") + (doneM ? " is-done" : "") + '">';
        html += '<button class="method-row" type="button" data-method="' + esc(id) + '" aria-expanded="' + (isCur ? "true" : "false") + '">';
        html += '<span class="status-dot ' + dotCls + '"></span>';
        html += '<span class="method-row__text"><span class="method-row__name">' + esc(m.name) + "</span>";
        html += '<span class="method-row__meta">' + m.steps.length + " steps · " + esc(m.duration) + " · " + esc(m.level) + "</span></span>";
        html += '<span class="method-row__chev">' + icon("chevron") + "</span>";
        html += "</button>";

        html += '<div class="steps-wrap"><div class="steps-clip"><ol class="side-steps">';
        m.steps.forEach(function (step, i) {
          var sCls = i < activeStep ? "is-done" : i === activeStep ? "is-active" : "";
          var num = i < activeStep ? icon("check") : "<span>" + (i + 1) + "</span>";
          html += '<li class="side-step ' + sCls + '"><button class="side-step__btn" type="button" data-step="' + i + '"' + (isCur && i === activeStep ? ' aria-current="step"' : "") + '>';
          html += '<span class="step-num">' + num + "</span>";
          html += '<span class="step-text"><span class="step-title">' + esc(step.title) + "</span>";
          if (step.note) html += '<span class="step-sub">' + esc(step.note.value) + "</span>";
          html += "</span></button></li>";
        });
        html += "</ol></div></div>";
        html += "</div>";
      });

      html += "</div></div></div>";
      chNum++;
    });

    nav.innerHTML = html;
    $("#method-count").textContent = ids.length + " methods";
    nav.scrollTop = prevScroll;
  }

  function scrollSidebarToCurrent() {
    var tree = $("#method-list");
    if (!tree) return;
    var cur = tree.querySelector(".method-block.is-current");
    if (!cur) return;
    var top = cur.offsetTop;
    if (top < tree.scrollTop || top + cur.offsetHeight > tree.scrollTop + tree.clientHeight) {
      tree.scrollTop = Math.max(0, top - 14);
    }
  }

  function renderProgress() {
    var total = ids.length;
    var done = 0;
    var units = 0;
    var bars = "";

    ids.forEach(function (id) {
      var m = methods[id];
      var doneM = isDone(id);
      if (doneM) { done++; units += 1; }
      else if (id === currentId) { units += (activeStep + 1) / m.steps.length; }

      var cls = doneM ? "is-full" : id === currentId ? "is-current" : "";
      var p = id === currentId && !doneM ? ((activeStep + 1) / m.steps.length).toFixed(3) : "0";
      bars += '<i class="' + cls + '" style="--p:' + p + '"></i>';
    });

    var pct = total ? Math.round((units / total) * 100) : 0;
    $("#progress-pct").textContent = pct + "%";
    $("#progress-bars").innerHTML = bars;
    var remaining = total - done;
    $("#progress-sub").innerHTML =
      "<b>" + done + "</b> of " + total + " methods complete" +
      (remaining > 0 ? '<span class="dot">·</span>' + remaining + " to go" : '<span class="dot">·</span>all brewed');
  }

  // ---- sheet header --------------------------------------------------------
  function renderHead(m) {
    var chs = chapters();
    var chIdx = 0;
    var pos = 0;
    var totalInCh = 0;
    for (var ci = 0; ci < chs.length; ci++) {
      var at = chs[ci].ids.indexOf(currentId);
      if (at !== -1) { chIdx = ci; pos = at + 1; totalInCh = chs[ci].ids.length; }
    }
    $("#method-breadcrumb").innerHTML =
      pad2(chIdx + 1) + ". " + esc(m.chapter) + ' <span>/</span> Method ' + pos + " of " + totalInCh;
    $("#method-name").textContent = m.name;
    $("#method-tagline").textContent = m.tagline || m.description || "";

    var tags = [
      { tone: "sand", icon: "clock", text: m.duration },
      { tone: "mint", icon: "bars", text: m.level },
      { tone: "violet", icon: "list", text: m.steps.length + " steps" }
    ];
    $("#method-tags").innerHTML = tags.map(function (t) {
      return '<span class="tag tag--' + t.tone + '">' + icon(t.icon) + esc(t.text) + "</span>";
    }).join("");
  }

  // ---- stage ---------------------------------------------------------------
  function renderStage(m) {
    var step = m.steps[activeStep];
    var ai = window.BrewFlow ? window.BrewFlow.activeIndex(m, activeStep) : -1;
    var nodeName = "";
    if (ai >= 0 && m.flow && m.flow.nodes && m.flow.nodes[ai]) {
      var node = m.flow.nodes[ai];
      nodeName = typeof node === "string" ? node : node.name || "";
    }

    var chips = [];
    chips.push(chip("step", "Step", pad2(activeStep + 1) + " / " + pad2(m.steps.length)));
    if (nodeName) chips.push(chip("stage", "Stage", nodeName));
    if (step && step.note) chips.push(chip("note", step.note.label, step.note.value));
    $("#stage-hud").innerHTML = chips.join("");

    if (window.BrewFlow) window.BrewFlow.render($("#flow-container"), m, activeStep);
    if (window.BrewLog) window.BrewLog.render($("#log-container"), m, activeStep);

    var visible = logVisibleCount(m);
    $("#log-count").textContent = visible + " / " + m.log.length + " events";
  }

  function chip(tone, label, value) {
    return (
      '<div class="chip chip--' + tone + '">' +
        '<span class="chip__label">' + esc(label) + "</span>" +
        '<span class="chip__value">' + esc(value) + "</span>" +
      "</div>"
    );
  }

  // ---- timeline ------------------------------------------------------------
  function renderTimeline(m) {
    var ol = $("#step-timeline");
    var n = m.steps.length;
    var frac = n > 1 ? activeStep / (n - 1) : 0;
    ol.style.setProperty("--n", n);
    ol.style.setProperty("--half", (100 / n / 2).toFixed(3) + "%");
    ol.style.setProperty("--track", (100 - 100 / n).toFixed(3) + "%");
    ol.style.setProperty("--f", frac.toFixed(4));
    ol.innerHTML = m.steps.map(function (s, i) {
      var cls = i < activeStep ? "is-done" : i === activeStep ? "is-active" : "";
      var dot = i < activeStep ? icon("check") : "<span>" + (i + 1) + "</span>";
      return (
        '<li class="tl-step ' + cls + '">' +
          '<button class="tl-btn" type="button" data-step="' + i + '"' + (i === activeStep ? ' aria-current="step"' : "") + ">" +
            '<span class="tl-dot">' + dot + "</span>" +
            '<span class="tl-label">' + esc(s.title) + "</span>" +
          "</button></li>"
      );
    }).join("");
    $("#timeline-count").textContent = "Step " + (activeStep + 1) + " of " + n;
  }

  // ---- guide rail ----------------------------------------------------------
  function renderGuide(m) {
    var step = m.steps[activeStep];
    var tone = CHAPTER_TONE[m.chapter] || "green";
    var pill = $("#guide-chapter");
    pill.className = "chapter-pill chapter-pill--" + tone;
    pill.textContent = m.chapter;

    $("#guide-step").textContent = "Step " + pad2(activeStep + 1) + " of " + pad2(m.steps.length) + " · " + m.badge;
    $("#guide-title").textContent = step.title;
    $("#guide-body").textContent = step.detail;

    var notes = "";
    if (step.note) {
      notes +=
        '<div class="callout callout--tip">' +
          '<div class="callout__icon">' + icon("note") + "</div>" +
          "<div>" +
            '<div class="callout__title">' + esc(step.note.label) + "</div>" +
            '<p class="callout__value">' + esc(step.note.value) + "</p>" +
          "</div>" +
        "</div>";
    }
    if (m.keyIdea) {
      notes +=
        '<div class="callout callout--insight">' +
          '<div class="callout__icon">' + icon("bulb") + "</div>" +
          "<div>" +
            '<div class="callout__title">Key idea</div>' +
            "<p>" + esc(m.keyIdea) + "</p>" +
          "</div>" +
        "</div>";
    }
    $("#guide-notes").innerHTML = notes;

    var back = $("#btn-back");
    back.disabled = activeStep === 0;
    back.setAttribute("aria-label", activeStep === 0 ? "Back (at first step)" : "Back to " + m.steps[activeStep - 1].title);

    var isLast = activeStep === m.steps.length - 1;
    var nextLabel = isLast
      ? (ids.indexOf(currentId) < ids.length - 1 ? "Finish method" : "Finish course")
      : "Next: " + m.steps[activeStep + 1].title;
    $("#btn-next-label").textContent = nextLabel;
  }

  function renderAbout(m) {
    $("#method-desc").textContent = m.description || "";
    $("#method-problem").textContent = m.problem || "";
    var hit = isDone(m.id) || activeStep >= m.steps.length - 1;
    $("#method-learn").innerHTML = (m.youWillLearn || []).map(function (t) {
      return (
        '<li class="' + (hit ? "is-hit" : "") + '">' +
          '<span class="check">' + icon("check") + "</span>" +
          "<span>" + esc(t) + "</span>" +
        "</li>"
      );
    }).join("");
  }

  function renderFacts(m) {
    $("#facts").innerHTML = (m.overview || []).map(function (row) {
      return '<div class="fact"><dt>' + esc(row.label) + "</dt><dd>" + esc(row.value) + "</dd></div>";
    }).join("");
  }

  // ---- master render -------------------------------------------------------
  function render(opts) {
    opts = opts || {};
    if (!currentId) return;
    var m = methods[currentId];
    activeStep = clamp(activeStep, 0, m.steps.length - 1);
    document.title = m.name + " · Brew Protocol";
    syncHash();

    var sheet = $("#main-sheet");
    var prevSheetScroll = sheet ? sheet.scrollTop : 0;

    renderHead(m);
    renderNow(m);
    renderSidebar();
    renderStage(m);
    renderTimeline(m);
    renderGuide(m);
    renderAbout(m);
    renderFacts(m);
    renderProgress();

    if (sheet) sheet.scrollTop = opts.resetScroll ? 0 : prevSheetScroll;
    if (opts.resetScroll) {
      scrollSidebarToCurrent();
      if (window.innerWidth <= 1180 && window.scrollTo) window.scrollTo(0, 0);
    }
    updatePlayUI();
  }

  // ---- hash routing (#/v60/3) ---------------------------------------------
  function syncHash() {
    var h = "#/" + currentId + "/" + (activeStep + 1);
    if (location.hash !== h) {
      try { history.replaceState(null, "", h); } catch (e) { location.hash = h; }
    }
  }
  function readHash() {
    var match = /^#\/([^\/]+)(?:\/(\d+))?/.exec(location.hash || "");
    if (!match) return false;
    var id = decodeURIComponent(match[1]);
    if (!methods[id]) return false;
    currentId = id;
    var n = methods[id].steps.length;
    var s = match[2] ? parseInt(match[2], 10) - 1 : 0;
    activeStep = clamp(isNaN(s) ? 0 : s, 0, n - 1);
    return true;
  }

  // ---- play / step navigation ---------------------------------------------
  function updatePlayUI() {
    var btn = $("#flow-play");
    if (!btn) return;
    btn.classList.toggle("is-playing", playing);
    btn.setAttribute("aria-pressed", playing ? "true" : "false");
    $("#flow-play-label").textContent = playing ? "Pause" : "Play";
  }

  function stopPlay() {
    if (playTimer) { clearTimeout(playTimer); playTimer = null; }
    playing = false;
    updatePlayUI();
  }

  function schedulePlay() {
    playTimer = setTimeout(function () {
      if (!playing) return;
      var m = methods[currentId];
      if (!m) { stopPlay(); return; }
      if (activeStep < m.steps.length - 1) {
        activeStep++;
        render();
        if (playing) schedulePlay();
      } else {
        markDone(currentId);
        stopPlay();
        showToast(m.name + " complete");
        render();
      }
    }, PLAY_MS);
  }

  function startPlay() {
    var m = methods[currentId];
    if (!m) return;
    if (activeStep >= m.steps.length - 1) {
      activeStep = 0;
      render();
    }
    playing = true;
    updatePlayUI();
    schedulePlay();
  }

  function togglePlay() {
    if (playing) stopPlay();
    else startPlay();
  }

  function replay() {
    stopPlay();
    activeStep = 0;
    render();
  }

  function goStep(i) {
    stopPlay();
    var m = methods[currentId];
    activeStep = clamp(i, 0, m.steps.length - 1);
    render();
  }

  function finishMethod() {
    stopPlay();
    var m = methods[currentId];
    markDone(currentId);
    var idx = ids.indexOf(currentId);
    if (idx < ids.length - 1) {
      showToast(m.name + " complete");
      currentId = ids[idx + 1];
      activeStep = 0;
      render({ resetScroll: true });
    } else {
      showToast("All " + ids.length + " methods complete");
      render();
    }
  }

  function advance() {
    stopPlay();
    var m = methods[currentId];
    if (!m) return;
    if (activeStep < m.steps.length - 1) {
      activeStep++;
      render();
    } else {
      finishMethod();
    }
  }

  function rewind() {
    stopPlay();
    if (activeStep > 0) {
      activeStep--;
      render();
    }
  }

  // ---- toast ---------------------------------------------------------------
  function showToast(text) {
    var t = $("#toast");
    if (!t) return;
    $("#toast-text").textContent = text;
    t.classList.add("is-on");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("is-on"); }, 2600);
  }

  // ---- search --------------------------------------------------------------
  var overlay = $("#search-overlay");
  var input = $("#search-input");

  function hl(text, q) {
    var s = String(text == null ? "" : text);
    var qq = q.trim();
    if (!qq) return esc(s);
    var at = s.toLowerCase().indexOf(qq.toLowerCase());
    if (at === -1) return esc(s);
    return esc(s.slice(0, at)) + "<mark>" + esc(s.slice(at, at + qq.length)) + "</mark>" + esc(s.slice(at + qq.length));
  }

  function openSearch() {
    overlay.hidden = false;
    input.value = "";
    renderSearch("");
    input.focus();
  }
  function closeSearch() {
    overlay.hidden = true;
  }

  function renderSearch(q) {
    var ql = q.trim().toLowerCase();
    var results = $("#search-results");
    var groups = [];
    searchItems = [];

    ids.forEach(function (id) {
      var m = methods[id];
      var overviewText = (m.overview || []).map(function (r) { return r.label + " " + r.value; }).join(" ");
      var hay = (m.name + " " + m.chapter + " " + m.badge + " " + m.tagline + " " + m.description + " " + overviewText).toLowerCase();
      var methodHit = !ql || hay.indexOf(ql) !== -1;
      var stepHits = [];
      (m.steps || []).forEach(function (s, i) {
        var sh = (s.title + " " + s.detail + " " + (s.note ? s.note.label + " " + s.note.value : "")).toLowerCase();
        if (ql && sh.indexOf(ql) !== -1) stepHits.push({ step: s, index: i });
      });
      if (methodHit || stepHits.length) groups.push({ m: m, methodHit: methodHit, stepHits: stepHits });
    });

    if (!groups.length) {
      results.innerHTML = '<li class="search-empty"><b>No matches</b><span>Try “bloom”, “grind”, “pressure” or “ice”.</span></li>';
      $("#search-count").textContent = "0 results";
      return;
    }

    var html = "";
    groups.forEach(function (g) {
      var side = g.methodHit ? g.m.badge : g.stepHits.length + (g.stepHits.length > 1 ? " steps" : " step");
      html += '<li class="search-group" role="presentation"><span>' + esc(g.m.chapter) + "</span><span>" + esc(side) + "</span></li>";

      if (g.methodHit) {
        var mi = searchItems.length;
        searchItems.push({ id: g.m.id, step: 0 });
        var dotCls = isDone(g.m.id) ? "done" : g.m.id === currentId ? "progress" : "new";
        html +=
          '<li class="search-item" role="option" data-idx="' + mi + '" aria-selected="false">' +
            '<span class="search-item__icon"><span class="status-dot ' + dotCls + '"></span></span>' +
            '<span class="search-item__main">' +
              '<span class="search-item__title">' + hl(g.m.name, q) + '<span class="search-item__meta">' + esc(g.m.tagline || "") + "</span></span>" +
              '<span class="search-item__desc">' + esc(g.m.description || "") + "</span>" +
            "</span>" +
            '<span class="search-item__side">' + esc(g.m.duration) + " · " + esc(g.m.level) + "</span>" +
          "</li>";
      }

      g.stepHits.forEach(function (h) {
        var si = searchItems.length;
        searchItems.push({ id: g.m.id, step: h.index });
        html +=
          '<li class="search-item" role="option" data-idx="' + si + '" aria-selected="false">' +
            '<span class="search-item__icon search-item__icon--step">' + (h.index + 1) + "</span>" +
            '<span class="search-item__main">' +
              '<span class="search-item__title">' + hl(h.step.title, q) + '<span class="search-item__meta">' + esc(g.m.name) + " · step " + (h.index + 1) + "</span></span>" +
              '<span class="search-item__desc">' + hl(h.step.detail, q) + "</span>" +
            "</span>" +
            '<span class="search-item__side">' + esc(h.step.note ? h.step.note.value : "") + "</span>" +
          "</li>";
      });
    });

    results.innerHTML = html;
    searchSel = 0;
    paintSearchSel();
    $("#search-count").textContent = searchItems.length + (searchItems.length === 1 ? " result" : " results");
  }

  function paintSearchSel() {
    var els = overlay.querySelectorAll(".search-item");
    for (var i = 0; i < els.length; i++) {
      var on = i === searchSel;
      els[i].classList.toggle("is-sel", on);
      els[i].setAttribute("aria-selected", on ? "true" : "false");
    }
    var sel = els[searchSel];
    if (sel && sel.scrollIntoView) sel.scrollIntoView({ block: "nearest" });
  }

  function pickSearch(idx) {
    var it = searchItems[idx];
    if (!it) return;
    stopPlay();
    closeSearch();
    var changed = it.id !== currentId;
    currentId = it.id;
    activeStep = it.step || 0;
    render({ resetScroll: changed || activeStep === 0 });
  }

  // ---- drawer (narrow layouts) --------------------------------------------
  var appEl = $("#app");
  var backdrop = $("#drawer-backdrop");
  function openDrawer() {
    appEl.classList.add("is-drawer");
    backdrop.hidden = false;
    $("#menu-btn").setAttribute("aria-expanded", "true");
  }
  function closeDrawer() {
    if (!appEl.classList.contains("is-drawer")) return;
    appEl.classList.remove("is-drawer");
    backdrop.hidden = true;
    $("#menu-btn").setAttribute("aria-expanded", "false");
  }

  // ---- theme ---------------------------------------------------------------
  function updateThemeBtn() {
    var dark = document.documentElement.dataset.theme === "dark";
    var b = $("#theme-toggle");
    b.setAttribute("aria-pressed", dark ? "true" : "false");
    b.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
    b.title = dark ? "Light theme" : "Dark theme";
  }
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem("brew:theme", theme); } catch (e) { /* ignore */ }
    updateThemeBtn();
  }

  // ---- events --------------------------------------------------------------
  $("#method-list").addEventListener("click", function (e) {
    var target = e.target;
    if (!target || !target.closest) return;

    var chBtn = target.closest(".chapter-head");
    if (chBtn) {
      var c = chBtn.getAttribute("data-chapter");
      closedChapters[c] = !closedChapters[c];
      renderSidebar();
      return;
    }

    var stepBtn = target.closest(".side-step__btn");
    if (stepBtn) {
      var sid = parseInt(stepBtn.getAttribute("data-step"), 10);
      if (!isNaN(sid)) {
        stopPlay();
        activeStep = sid;
        render();
        closeDrawer();
      }
      return;
    }

    var mBtn = target.closest(".method-row");
    if (mBtn) {
      var mid = mBtn.getAttribute("data-method");
      if (mid && methods[mid]) {
        stopPlay();
        if (mid !== currentId) {
          currentId = mid;
          activeStep = 0;
          render({ resetScroll: true });
        }
        closeDrawer();
      }
    }
  });

  $("#step-timeline").addEventListener("click", function (e) {
    var btn = e.target.closest ? e.target.closest(".tl-btn") : null;
    if (!btn) return;
    var sid = parseInt(btn.getAttribute("data-step"), 10);
    if (!isNaN(sid)) goStep(sid);
  });

  $("#btn-back").addEventListener("click", rewind);
  $("#btn-next").addEventListener("click", advance);
  $("#flow-replay").addEventListener("click", replay);
  $("#flow-play").addEventListener("click", togglePlay);

  $("#search-trigger").addEventListener("click", openSearch);
  $("#search-close").addEventListener("click", closeSearch);
  overlay.addEventListener("click", function (e) { if (e.target === overlay) closeSearch(); });

  input.addEventListener("input", function () { renderSearch(input.value); });
  input.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (searchItems.length) { searchSel = (searchSel + 1) % searchItems.length; paintSearchSel(); }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (searchItems.length) { searchSel = (searchSel - 1 + searchItems.length) % searchItems.length; paintSearchSel(); }
    } else if (e.key === "Enter") {
      e.preventDefault();
      pickSearch(searchSel);
    }
  });

  $("#search-results").addEventListener("click", function (e) {
    var item = e.target.closest ? e.target.closest(".search-item") : null;
    if (item) pickSearch(parseInt(item.getAttribute("data-idx"), 10));
  });
  $("#search-results").addEventListener("mousemove", function (e) {
    var item = e.target.closest ? e.target.closest(".search-item") : null;
    if (!item) return;
    var idx = parseInt(item.getAttribute("data-idx"), 10);
    if (!isNaN(idx) && idx !== searchSel) { searchSel = idx; paintSearchSel(); }
  });

  $("#menu-btn").addEventListener("click", function () {
    if (appEl.classList.contains("is-drawer")) closeDrawer();
    else openDrawer();
  });
  $("#drawer-close").addEventListener("click", closeDrawer);
  backdrop.addEventListener("click", closeDrawer);
  $("#theme-toggle").addEventListener("click", function () {
    applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  });

  document.addEventListener("keydown", function (e) {
    if ((e.metaKey || e.ctrlKey) && (e.key === "k" || e.key === "K")) {
      e.preventDefault();
      if (overlay.hidden) openSearch();
      else { input.focus(); input.select(); }
      return;
    }
    if (!overlay.hidden) {
      if (e.key === "Escape") closeSearch();
      return;
    }
    if (e.key === "Escape") { closeDrawer(); return; }
    var tag = e.target && e.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.key === "ArrowRight") { e.preventDefault(); advance(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); rewind(); }
    else if (e.key === " ") { e.preventDefault(); togglePlay(); }
    else if (e.key === "r" || e.key === "R") { e.preventDefault(); replay(); }
  });

  window.addEventListener("hashchange", function () {
    if (readHash()) {
      stopPlay();
      render({ resetScroll: true });
    }
  });

  // ---- boot ----------------------------------------------------------------
  readHash();
  updateThemeBtn();
  render({ resetScroll: true });
})();
