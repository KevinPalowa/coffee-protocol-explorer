(function () {
  "use strict";

  var CHAPTER_ORDER = ["Pour Over", "Pressure", "Immersion"];
  var ORDER = ["v60", "moka-pot", "espresso", "cold-brew", "french-press", "aeropress"];
  var methods = window.BREW_METHODS || {};
  var ids = ORDER.filter(function (id) { return methods[id]; });
  Object.keys(methods).forEach(function (id) {
    if (ids.indexOf(id) === -1) ids.push(id);
  });

  var currentId = ids[0] || null;
  var activeStep = 0;
  var paused = false;

  function $(sel) { return document.querySelector(sel); }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function isDone(id) { return localStorage.getItem("brew:done:" + id) === "1"; }

  function chapters() {
    var map = {};
    ids.forEach(function (id) {
      var ch = (methods[id] && methods[id].chapter) || "Other";
      (map[ch] = map[ch] || []).push(id);
    });
    var names = CHAPTER_ORDER.filter(function (c) { return map[c]; });
    Object.keys(map).forEach(function (c) {
      if (names.indexOf(c) === -1) names.push(c);
    });
    return names.map(function (c) { return { name: c, ids: map[c] }; });
  }

  function renderProgress() {
    var done = ids.filter(isDone).length;
    var pct = ids.length ? Math.round((done / ids.length) * 100) : 0;
    $("#progress-fill").style.width = pct + "%";
    $("#progress-count").textContent = done + " / " + ids.length + " COMPLETE";
  }

  function renderList() {
    var nav = $("#method-list");
    nav.innerHTML = "";
    var chs = chapters();
    var chNum = 1;
    chs.forEach(function (ch) {
      var head = document.createElement("div");
      head.className = "chapter";
      var label = document.createElement("span");
      label.className = "chapter__label";
      var done = ch.ids.filter(isDone).length;
      label.textContent = pad2(chNum) + ". " + ch.name.toUpperCase();
      var count = document.createElement("span");
      count.className = "chapter__count";
      count.textContent = done + "/" + ch.ids.length;
      head.appendChild(label);
      head.appendChild(count);
      nav.appendChild(head);

      ch.ids.forEach(function (id) {
        var m = methods[id];
        var btn = document.createElement("button");
        btn.className = "method-item" + (id === currentId ? " is-active" : "");
        var name = document.createElement("span");
        name.className = "method-item__name";
        name.textContent = m.name;
        var meta = document.createElement("span");
        meta.className = "method-item__meta";
        meta.textContent = m.steps.length + " steps";
        btn.appendChild(name);
        btn.appendChild(meta);
        btn.addEventListener("click", function () {
          currentId = id;
          activeStep = 0;
          render();
        });
        nav.appendChild(btn);
      });
      chNum++;
    });
  }

  function renderFacts() {
    var m = methods[currentId];
    var grid = $("#facts");
    grid.innerHTML = "";
    m.overview.forEach(function (row) {
      var item = document.createElement("div");
      item.className = "fact";
      var label = document.createElement("span");
      label.className = "fact__label";
      label.textContent = row.label;
      var value = document.createElement("span");
      value.className = "fact__value";
      value.textContent = row.value;
      item.appendChild(label);
      item.appendChild(value);
      grid.appendChild(item);
    });
  }

  function renderSteps() {
    var m = methods[currentId];
    var list = $("#step-list");
    list.innerHTML = "";
    m.steps.forEach(function (step, i) {
      var li = document.createElement("li");
      li.className = "step" + (i === activeStep ? " is-active" : "") + (i < activeStep ? " is-done" : "");
      var btn = document.createElement("button");
      btn.className = "step__btn";
      var num = document.createElement("span");
      num.className = "step__num";
      num.textContent = String(i + 1);
      var body = document.createElement("span");
      body.className = "step__body";
      var title = document.createElement("span");
      title.className = "step__title";
      title.textContent = step.title;
      var sub = document.createElement("span");
      sub.className = "step__sub";
      sub.textContent = step.detail;
      body.appendChild(title);
      body.appendChild(sub);
      btn.appendChild(num);
      btn.appendChild(body);
      btn.addEventListener("click", function () {
        activeStep = i;
        renderSteps();
        renderStepDetail();
        renderFlow();
      });
      li.appendChild(btn);
      list.appendChild(li);
    });
  }

  function renderStepDetail() {
    var m = methods[currentId];
    var step = m.steps[activeStep];
    var box = $("#step-detail");
    box.innerHTML = "";

    var head = document.createElement("div");
    head.className = "step-detail__head";
    var num = document.createElement("span");
    num.className = "step-detail__num";
    num.textContent = "STEP " + (activeStep + 1) + " OF " + m.steps.length;
    var title = document.createElement("h3");
    title.className = "step-detail__title";
    title.textContent = step.title;
    head.appendChild(num);
    head.appendChild(title);
    box.appendChild(head);

    var desc = document.createElement("p");
    desc.className = "step-detail__desc";
    desc.textContent = step.detail;
    box.appendChild(desc);

    if (step.note) {
      var note = document.createElement("div");
      note.className = "step-detail__note";
      var nl = document.createElement("span");
      nl.className = "step-detail__note-label";
      nl.textContent = step.note.label;
      var nv = document.createElement("span");
      nv.className = "step-detail__note-value";
      nv.textContent = step.note.value;
      note.appendChild(nl);
      note.appendChild(nv);
      box.appendChild(note);
    }

    var nav = document.createElement("div");
    nav.className = "step-detail__nav";
    var prev = document.createElement("button");
    prev.className = "btn";
    prev.textContent = "Back";
    prev.disabled = activeStep === 0;
    prev.addEventListener("click", function () {
      if (activeStep > 0) { activeStep--; render(); }
    });
    var next = document.createElement("button");
    next.className = "btn btn--primary";
    next.textContent = activeStep === m.steps.length - 1 ? "Finish method" : "Next";
    next.addEventListener("click", function () {
      if (activeStep < m.steps.length - 1) {
        activeStep++;
        render();
      } else {
        localStorage.setItem("brew:done:" + currentId, "1");
        var idx = ids.indexOf(currentId);
        if (idx < ids.length - 1) { currentId = ids[idx + 1]; activeStep = 0; }
        render();
      }
    });
    nav.appendChild(prev);
    nav.appendChild(next);
    box.appendChild(nav);
  }

  function renderFlow() {
    var m = methods[currentId];
    if (window.BrewFlow) window.BrewFlow.render($("#flow-container"), m, activeStep);
    if (window.BrewLog) window.BrewLog.render($("#log-container"), m, activeStep);
    paused = false;
    $("#flow-pause").textContent = "Pause";
  }

  function render() {
    if (!currentId) return;
    var m = methods[currentId];
    document.title = m.name + " · Brew Protocol";

    var chs = chapters();
    var chIdx = 0;
    var methodIdxInChapter = 1;
    var methodTotalInChapter = 0;
    for (var ci = 0; ci < chs.length; ci++) {
      var pos = chs[ci].ids.indexOf(currentId);
      if (pos !== -1) {
        chIdx = ci;
        methodIdxInChapter = pos + 1;
        methodTotalInChapter = chs[ci].ids.length;
      }
    }
    $("#method-breadcrumb").textContent =
      pad2(chIdx + 1) + ". " + m.chapter + " / Method " + methodIdxInChapter + " of " + methodTotalInChapter;
    $("#method-name").textContent = m.name;

    var meta = $("#method-meta");
    meta.innerHTML = "";
    [m.duration, m.level, m.steps.length + " steps"].forEach(function (t) {
      var s = document.createElement("span");
      s.className = "meta-item";
      s.textContent = t;
      meta.appendChild(s);
    });

    $("#method-desc").textContent = m.description;
    $("#method-problem").textContent = m.problem || "";
    $("#method-keyidea").textContent = m.keyIdea || "";
    $("#now-brewing").textContent = "NOW BREWING  " + m.name.toUpperCase();

    var learn = $("#method-learn");
    learn.innerHTML = "";
    (m.youWillLearn || []).forEach(function (t) {
      var li = document.createElement("li");
      li.textContent = t;
      learn.appendChild(li);
    });

    renderList();
    renderFacts();
    renderSteps();
    renderStepDetail();
    renderFlow();
    renderProgress();
  }

  function advance() {
    var m = methods[currentId];
    if (!m) return;
    if (activeStep < m.steps.length - 1) {
      activeStep++;
    } else {
      localStorage.setItem("brew:done:" + currentId, "1");
      var idx = ids.indexOf(currentId);
      if (idx < ids.length - 1) { currentId = ids[idx + 1]; activeStep = 0; }
    }
    render();
  }

  function rewind() {
    if (activeStep > 0) { activeStep--; render(); }
  }

  // Flow controls
  $("#flow-replay").addEventListener("click", function () { activeStep = 0; render(); });
  $("#flow-pause").addEventListener("click", function () {
    var svg = $("#flow-container svg");
    if (!svg) return;
    if (!paused) {
      if (svg.pauseAnimations) svg.pauseAnimations();
      paused = true;
      $("#flow-pause").textContent = "Play";
    } else {
      if (svg.unpauseAnimations) svg.unpauseAnimations();
      paused = false;
      $("#flow-pause").textContent = "Pause";
    }
  });

  // Keyboard shortcuts
  document.addEventListener("keydown", function (e) {
    var tag = e.target && e.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (e.key === "ArrowRight") { e.preventDefault(); advance(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); rewind(); }
    else if (e.key === " ") { e.preventDefault(); $("#flow-pause").click(); }
    else if (e.key === "r" || e.key === "R") {
      if (!e.metaKey && !e.ctrlKey) { activeStep = 0; render(); }
    }
  });

  // Search
  var overlay = $("#search-overlay");
  var input = $("#search-input");
  function openSearch() {
    overlay.hidden = false;
    input.value = "";
    renderSearch("");
    input.focus();
  }
  function closeSearch() { overlay.hidden = true; }
  function renderSearch(q) {
    var results = $("#search-results");
    results.innerHTML = "";
    var ql = q.trim().toLowerCase();
    var out = [];
    ids.forEach(function (id) {
      var m = methods[id];
      var stepTitles = (m.steps || []).map(function (s) { return s.title; }).join(" ");
      var hay = (m.name + " " + m.chapter + " " + m.badge + " " + m.description + " " + stepTitles).toLowerCase();
      if (!ql || hay.indexOf(ql) !== -1) out.push({ id: id, name: m.name, chapter: m.chapter });
    });
    if (!out.length) {
      var li = document.createElement("li");
      li.className = "search-empty";
      li.textContent = "No matches";
      results.appendChild(li);
      return;
    }
    out.forEach(function (r) {
      var li = document.createElement("li");
      li.className = "search-result";
      var name = document.createElement("span");
      name.className = "search-result__name";
      name.textContent = r.name;
      var ch = document.createElement("span");
      ch.className = "search-result__chapter";
      ch.textContent = r.chapter;
      li.appendChild(name);
      li.appendChild(ch);
      li.addEventListener("click", function () {
        currentId = r.id;
        activeStep = 0;
        closeSearch();
        render();
      });
      results.appendChild(li);
    });
  }
  input.addEventListener("input", function () { renderSearch(input.value); });
  $("#search-trigger").addEventListener("click", openSearch);
  document.addEventListener("keydown", function (e) {
    if ((e.metaKey || e.ctrlKey) && (e.key === "k" || e.key === "K")) { e.preventDefault(); openSearch(); }
    else if (e.key === "Escape") { closeSearch(); }
  });
  overlay.addEventListener("click", function (e) { if (e.target === overlay) closeSearch(); });

  render();
})();
